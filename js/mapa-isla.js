// Pantalla de la conquista: el plano de la ciudad con sus zonas, la ficha de cada prueba, el compañero y el coche.
import { crearCallejero } from './callejero.js';
import { bosquejo } from './trazado.js';
import { DUREZAS } from './carrera.js';
import { premio } from './economia.js';
import { RUTAS } from './rutas.js';
import { ALIADOS, aliadosDe, BANDAS, cochesDe, dueloListo, dueno, medalla, prueba, ROLES, terminada, ZONAS_MAPA, zonasDe } from './conquista.js';
import { COCHES } from './fisica.js';
import { MODOS } from './carrera.js';
import { miles, tiempo } from './marcador.js';

const TUYO = '#3fe6d2', nodo = (et, txt, clase) => { const n = document.createElement(et); if (txt !== undefined) n.textContent = txt; if (clase) n.className = clase; return n; };
// Planos dibujados del propio callejero. Ciudad: manzanas del color de quien manda. Isla: costa, carreteras y nombres de las zonas
const trazo = P => P.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(0)} ${q[1].toFixed(0)}`).join('');
let hecho = null; const pistas = {};
const pista = id => pistas[id] ||= (() => { const t = bosquejo(id), k = Math.round(60 / t.paso); let d = ''; for (let i = 0; i < t.n; i += 5) d += `${i ? 'L' : 'M'}${t.x[i].toFixed(0)} ${t.z[i].toFixed(0)}`; return { d: d + 'Z', x: t.x[k], z: t.z[k], largo: t.largo }; })();
const ROTULOS = [['La Cumbre', -1000, -1650], ['Pago Alto', -1560, -1000], ['El Pinar', -40, -1330], ['Las Coladas', 1270, -1560], ['Aeródromo', 2010, -420], ['Costa del Viento', -1760, -330], ['Acantilados del Norte', -900, -2260], ['Playa Larga', 1300, 580]];
function planos() {
  if (hecho) return hecho; const C = crearCallejero(), L = C.limites, W = C.mundo, A = C.afueras, m = 45, marco = (x0, z0, x1, z1) => ({ x0, z0, w: x1 - x0, h: z1 - z0, caja: `${x0.toFixed(0)} ${z0.toFixed(0)} ${(x1 - x0).toFixed(0)} ${(z1 - z0).toFixed(0)}` });
  const barrios = {}; for (const b of C.manzanas) (barrios[b.barrio] ||= []).push(trazo(b.P) + 'Z');
  // La costa, buscada desde el mar hacia dentro
  const costa = []; for (let k = 0; k < 260; k++) { const a = k / 260 * 6.2832, dx = Math.cos(a) * 1.45, dz = Math.sin(a); let r = 2300; while (r > 100 && C.en(dx * r, -900 + dz * r) === 0) r -= 14; costa.push([dx * r, -900 + dz * r]); }
  const calles = (l, k) => l.filter(c => (c.tierra || c.callejon ? 'c' : c.w > 17 ? 'a' : 'n') === k).map(c => trazo(c.P)).join(''), dentro = C.calles.filter(c => !c.fuera), via = ['a', 'n', 'c'].map(k => calles(A.calles, k));
  return hecho = { barrios, ciudad: { ...marco(L.X0 - m, L.Z0 - m, L.X1 + m, L.Z1 + m), calles: ['a', 'n', 'c'].map(k => calles(dentro, k)) }, isla: { ...marco(W.X0 + 200, W.Z0 + 120, W.X1 - 200, W.Z1 - 60), costa: trazo(costa) + 'Z', calles: via } };
}
const MANDA = { torres: 'alisios', darsena: 'bajamar', riscos: 'risco', picon: 'picon' };
const ICONO = { circuito: 'M4 12a8 5 0 1 0 16 0a8 5 0 1 0-16 0', eliminacion: 'M6 6l12 12M18 6L6 18', crono: 'M12 7v5l4 3M12 3a9 9 0 1 0 .01 0', derrape: 'M4 17c5 0 5-10 10-10M14 17c3 0 3-6 6-6', duelo: 'M7 3l5 7 5-7M7 21l5-7 5 7' };
const icono = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONO[k]}"/></svg>`;
const colorDe = d => d === 'tu' ? TUYO : BANDAS[d].color;
const PREMIO_TXT = { circuito: 'Influencia: +50 al primero, +30 al segundo y +15 al tercero.', eliminacion: 'Influencia: +50 si aguantas hasta el final. Cuenta a cuántos rivales ves caer.' };

export function crearMapaIsla(raiz, { alCorrer, alIr, alCambiar, dureza }) {
  let e = null, sel = null, vista = null, pintado = null; const rutaDe = z => z === 'vuelta' ? 'anillo' : z.startsWith('duelo:') ? BANDAS[z.slice(6)].duelo : ZONAS_MAPA[z].circuito, fuera = z => !!RUTAS[rutaDe(z)].isla, mapa = nodo('div', undefined, 'isla'), lado = nodo('div', undefined, 'ficha'); raiz.append(mapa, lado);
  function pintarMapa() {
    const C = planos(), V = C[vista], isla = vista === 'isla', de = b => b ? e.rendidas.includes(b) ? TUYO : BANDAS[b].color : '#8a9a9e', manzanas = Object.entries(C.barrios).map(([k, d]) => { const b = MANDA[k]; return `<path d="${d.join('')}" fill="${de(b)}" fill-opacity="${b ? e.rendidas.includes(b) ? .46 : .34 : .20}"/>`; }).join('');
    const ruta = pista(rutaDe(sel)), g = isla ? 2.6 : 1;
    mapa.innerHTML = `<div class="vistas"></div><div class="lamina"><svg viewBox="${V.caja}" aria-hidden="true" style="--g:${g}">${isla ? `<path d="${V.costa}" class="costa"/><circle cx="1270" cy="-1330" r="330" class="cono"/><circle cx="1270" cy="-1330" r="70" class="boca"/>` : ''}${manzanas}<path d="${V.calles[2]}" class="calle fina"/><path d="${V.calles[1]}" class="calle"/><path d="${V.calles[0]}" class="calle ancha"/><path d="${ruta.d}" class="pista sombra"/><path d="${ruta.d}" class="pista"/>${isla ? ROTULOS.map(([n, x, z]) => `<text x="${x}" y="${z}">${n}</text>`).join('') : ''}</svg></div>`;
    for (const [k, n] of [['ciudad', 'Ciudad'], ['isla', 'Isla']]) { const b = nodo('button', n); b.type = 'button'; b.setAttribute('aria-pressed', vista === k); if (e.pulso && fuera(e.pulso.zona) === (k === 'isla') && vista !== k) b.className = 'avisa'; b.onclick = () => { vista = k; pintarMapa(); }; mapa.firstChild.append(b); } const lamina = mapa.lastChild;
    for (const [z, Z] of Object.entries(ZONAS_MAPA)) {
      if (fuera(z) !== isla) continue;
      const d = dueno(e, z), q = e.influencia[z] || 0, b = nodo('button', undefined, `zona${sel === z ? ' puesta' : ''}${e.pulso?.zona === z ? ' pulso' : ''}`); b.type = 'button'; const S = pista(Z.circuito); b.style.cssText = `left:${(S.x - V.x0) / V.w * 100}%;top:${(S.z - V.z0) / V.h * 100}%;--c:${colorDe(d)};--q:${q}`; b.innerHTML = icono(Z.modo); b.setAttribute('aria-label', `${Z.nombre}, ${d === 'tu' ? 'tuya' : 'de ' + BANDAS[d].nombre}, influencia ${q} de 100`); b.setAttribute('aria-pressed', sel === z); b.onclick = () => { sel = z; pintar(); }; lamina.append(b);
    }
  }
  function pintarFicha() {
    const final = sel === 'vuelta', duelo = final || sel.startsWith('duelo:'), P = prueba(e, sel), B = BANDAS[P.banda], mia = !duelo && dueno(e, sel) === 'tu', q = e.influencia[sel] || 0; lado.replaceChildren(); lado.style.setProperty('--c', final ? '#ff6a5a' : mia ? TUYO : B.color);
    const cab = nodo('div', undefined, 'cab'); cab.append(nodo('p', final ? 'El hilo está tendido' : duelo ? `${B.nombre} se ${B.plural ? 'juegan' : 'juega'} ${B.barrio}` : mia ? P.defensa ? `${B.nombre} ${B.plural ? 'quieren' : 'quiere'} recuperarla` : `Tuya. Antes, de ${B.nombre}` : `${B.nombre}, en ${B.barrio}`, 'sobre'), nodo('h2', P.nombre)); lado.append(cab);
    lado.append(nodo('p', P.modo === 'duelo' ? 'Bajáis los dos solos. Quien va delante tira del hilo: llévatelo entero o llega abajo con más de tu lado.' : `${MODOS[P.modo].nombre} de ${(pista(P.circuito).largo / 1000).toFixed(1).replace('.', ',')} km. ${final ? 'Una vuelta a la isla contra los jefes de cuatro bandas.' : P.modo === 'circuito' ? `${P.vueltas === 1 ? 'Una vuelta' : P.vueltas + ' vueltas'} contra ${P.elenco.length} rivales.` : MODOS[P.modo].texto + '.'}`));
    if (!duelo && !mia) { const ba = nodo('div', undefined, 'influencia'); ba.append(nodo('span', 'Influencia'), nodo('b', `${q} de 100`)); const i = nodo('i'); i.append(nodo('u')); i.firstChild.style.width = q + '%'; ba.append(i); lado.append(ba); }
    if (P.marcas) { const m = nodo('dl', undefined, 'marcas'); ['Oro, +50', 'Plata, +30', 'Bronce, +15'].forEach((n, i) => { const d = nodo('div'); d.append(nodo('dt', n), nodo('dd', P.modo === 'crono' ? tiempo(P.marcas[i]) : miles(P.marcas[i]))); m.append(d); }); lado.append(m); } else if (!duelo) lado.append(nodo('p', P.defensa ? 'Queda entre los dos primeros y la conservas.' : mia ? 'Puedes repetirla cuando quieras: ya no mueve la influencia.' : PREMIO_TXT[P.modo], 'nota ver'));
    const paga = premio(P, 1, { gana: true, dureza: DUREZAS[dureza()].pago, repetida: mia && !P.defensa }), pg = nodo('p', undefined, 'paga'); pg.append(nodo('span', 'Premio al ganar'), nodo('b', miles(paga))); lado.append(pg);
    const co = nodo('button', final ? 'Correr' : duelo ? 'Tirar del hilo' : P.defensa ? 'Defender' : 'Correr', 'correr'); co.type = 'button'; co.onclick = () => alCorrer(sel); const ir = nodo('button', 'Ir conduciendo', 'ir'); ir.type = 'button'; ir.onclick = () => alIr(sel); const sal = nodo('div', undefined, 'sal'); sal.append(co, ir); lado.append(sal);
    if (terminada(e) && !final) { const v = nodo('button', 'La Vuelta de Calima', 'ir vuelta'); v.type = 'button'; v.onclick = () => { sel = 'vuelta'; pintar(); }; lado.append(v); }
    // Bandas: cuántas zonas les has quitado y si su jefe ya acepta el duelo
    const bs = nodo('div', undefined, 'bandas'); for (const [b, D] of Object.entries(BANDAS)) { const n = zonasDe(b).filter(z => dueno(e, z) === 'tu').length, listo = dueloListo(e, b), x = nodo('button', undefined, `banda${listo ? ' lista' : ''}${sel === 'duelo:' + b ? ' puesta' : ''}`); x.type = 'button'; x.style.setProperty('--c', e.rendidas.includes(b) ? TUYO : D.color); x.append(nodo('b', D.nombre), nodo('span', e.rendidas.includes(b) ? 'Rendida' : listo ? `Retar a ${D.jefe}` : `${n} de 3 zonas`)); x.disabled = !listo; x.onclick = () => { sel = 'duelo:' + b; pintar(); }; bs.append(x); } lado.append(bs);
    const fila = (tit, ids, act, pon, nombre) => { const f = nodo('fieldset'), c = nodo('div', undefined, 'fila'); f.append(nodo('legend', tit), c); for (const k of ids) { const x = nodo('button', nombre(k)); x.type = 'button'; x.setAttribute('aria-pressed', k === act); x.onclick = () => { pon(k); alCambiar(); pintar(); }; c.append(x); } lado.append(f); };
    const R = ROLES[ALIADOS[e.aliado].rol]; fila(`Compañero: ${R.nombre}. ${R.texto}.`, aliadosDe(e), e.aliado, k => { e.aliado = k; }, k => ALIADOS[k].nombre); fila('Tu coche', cochesDe(e), e.coche, k => { e.coche = k; }, k => COCHES[k].nombre);
  }
  function pintar() { if (!sel || (sel.startsWith('duelo:') && !dueloListo(e, sel.slice(6))) || (sel === 'vuelta' && !terminada(e))) sel = e.pulso?.zona || (terminada(e) ? 'vuelta' : null) || Object.keys(BANDAS).filter(b => dueloListo(e, b)).map(b => 'duelo:' + b)[0] || ['flores', ...Object.keys(ZONAS_MAPA)].find(z => dueno(e, z) !== 'tu') || 'flores'; if (vista === null || pintado !== sel) vista = fuera(sel) ? 'isla' : 'ciudad'; pintado = sel; const y = lado.scrollTop; pintarMapa(); pintarFicha(); lado.scrollTop = y; }
  return { mostrar(estado, zona) { e = estado; if (zona !== undefined) sel = zona; pintar(); }, get elegida() { return sel; } };
}

// Lo ocurrido tras una prueba, contado en frases
export function contar(e, pasa) {
  const Z = z => ZONAS_MAPA[z].nombre, L = [];
  for (const q of pasa) {
    if (q.tipo === 'influencia') L.push({ barra: [q.antes, q.ahora], txt: `Influencia en ${Z(q.zona)}: ${q.ahora} de 100.` }); if (q.tipo === 'tomada') L.push({ bien: true, txt: `${Z(q.zona)} ya es tuya.` }); if (q.tipo === 'defendida') L.push({ bien: true, txt: `Has defendido ${Z(q.zona)}.` });
    if (q.tipo === 'perdida') L.push({ mal: true, txt: `${BANDAS[q.banda].nombre} ${BANDAS[q.banda].plural ? 'han' : 'ha'} recuperado ${Z(q.zona)}.` }); if (q.tipo === 'pulso') L.push({ mal: true, txt: `${BANDAS[q.banda].nombre} ${BANDAS[q.banda].plural ? 'quieren' : 'quiere'} recuperar ${Z(q.zona)}. Defiéndela antes de dos pruebas.` }); if (q.tipo === 'reto') L.push({ bien: true, txt: `${BANDAS[q.banda].jefe} acepta el duelo del hilo.` });
    if (q.tipo === 'rendida') L.push({ bien: true, txt: `${BANDAS[q.banda].nombre} se ${BANDAS[q.banda].plural ? 'rinden' : 'rinde'}. ${ALIADOS[q.aliado].nombre} corre contigo y ${q.dinero ? `te paga ${miles(q.dinero)}, porque ya tienes su coche` : `te deja su ${COCHES[q.coche].nombre}`}.` }); if (q.tipo === 'dueloPerdido') L.push({ mal: true, txt: `${BANDAS[q.banda].jefe} se queda con el hilo. Puedes volver a retarle.` }); if (q.tipo === 'vuelta') L.push(q.gana ? { bien: true, txt: 'Has ganado la Vuelta de Calima.' } : { mal: true, txt: 'El hilo sigue entero. Puedes correr la Vuelta otra vez.' }); if (q.tipo === 'isla') L.push({ bien: true, txt: 'La isla entera corre bajo tu nombre.' });
  }
  return L;
}
export { medalla, terminada };
