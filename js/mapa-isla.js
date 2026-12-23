// Pantalla de la conquista: el mapa de la isla con sus zonas, la ficha de cada prueba, el compañero y el coche.
import { ALIADOS, aliadosDe, BANDAS, cochesDe, dueloListo, dueno, medalla, prueba, ROLES, terminada, ZONAS_MAPA, zonasDe } from './conquista.js';
import { CIRCUITOS } from './circuitos.js';
import { COCHES } from './fisica.js';
import { MODOS } from './carrera.js';
import { miles, tiempo } from './marcador.js';

const TUYO = '#3fe6d2', nodo = (et, txt, clase) => { const n = document.createElement(et); if (txt !== undefined) n.textContent = txt; if (clase) n.className = clase; return n; };
// Costa, montes y límites de los barrios, dibujados para esta isla
const ISLA = 'M14 47C10 38 14 27 23 23 29 20 33 13 42 14 50 15 53 20 61 17 70 13 81 15 86 24 90 32 85 39 88 47 92 56 89 68 82 76 75 83 66 79 58 82 48 86 40 79 33 74 25 71 23 64 19 59 16 55 16 52 14 47Z';
const PARTES = { picon: '0,0 47,0 41,38 35,50 32,100 0,100', alisios: '47,0 100,0 100,50 58,50 53,37 41,38', bajamar: '58,50 100,50 100,100 59,100', risco: '41,38 53,37 58,50 59,100 32,100 35,50' };
const ICONO = { circuito: 'M4 12a8 5 0 1 0 16 0a8 5 0 1 0-16 0', eliminacion: 'M6 6l12 12M18 6L6 18', crono: 'M12 7v5l4 3M12 3a9 9 0 1 0 .01 0', derrape: 'M4 17c5 0 5-10 10-10M14 17c3 0 3-6 6-6', duelo: 'M7 3l5 7 5-7M7 21l5-7 5 7' };
const icono = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONO[k]}"/></svg>`;
const colorDe = d => d === 'tu' ? TUYO : BANDAS[d].color;
const PREMIO_TXT = { circuito: 'Primero, +50. Segundo, +30. Tercero, +15.', eliminacion: 'Si aguantas hasta el final, +50. Cuenta a cuántos rivales ves caer.' };

export function crearMapaIsla(raiz, { alCorrer, alCambiar }) {
  let e = null, sel = null; const mapa = nodo('div', undefined, 'isla'), lado = nodo('div', undefined, 'ficha'); raiz.append(mapa, lado);
  function pintarMapa() {
    const partes = Object.entries(PARTES).map(([b, p]) => { const n = zonasDe(b).filter(z => dueno(e, z) === 'tu').length, c = e.rendidas.includes(b) ? TUYO : BANDAS[b].color; return `<polygon points="${p}" fill="${c}" fill-opacity="${e.rendidas.includes(b) ? .42 : .26}"/>${n && !e.rendidas.includes(b) ? `<polygon points="${p}" fill="url(#raya)" fill-opacity="${n * .3}"/>` : ''}<polygon points="${p}" fill="none" stroke="#10191d" stroke-width=".9"/>`; }).join('');
    mapa.innerHTML = `<svg viewBox="4 6 92 84" aria-hidden="true"><defs><clipPath id="costa"><path d="${ISLA}"/></clipPath><pattern id="raya" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V2.4" stroke="${TUYO}" stroke-width="1.6"/></pattern></defs>
      <path d="${ISLA}" class="agua a3"/><path d="${ISLA}" class="agua a2"/><path d="${ISLA}" class="agua a1"/><path d="${ISLA}" fill="#1b282d"/><g clip-path="url(#costa)">${partes}
      <g class="cotas"><path d="M22 47c0-9 6-14 11-14s9 5 7 12-6 11-11 11-7-4-7-9z"/><path d="M26 45c0-6 4-9 7-9s5 4 4 8-4 7-7 7-4-3-4-6z"/><path d="M30 43c0-3 2-4 3-4s2 2 2 4-2 3-3 3-2-1-2-3z"/><path d="M43 50c2-5 7-6 10-3s2 9-2 11-10-3-8-8z"/><path d="M46 51c1-3 4-3 5-1s1 4-1 5-5-1-4-4z"/></g></g><path d="${ISLA}" fill="none" stroke="#fff4e2" stroke-width=".55"/></svg>`;
    for (const [z, Z] of Object.entries(ZONAS_MAPA)) {
      const d = dueno(e, z), q = e.influencia[z] || 0, b = nodo('button', undefined, `zona${sel === z ? ' puesta' : ''}${e.pulso?.zona === z ? ' pulso' : ''}`); b.type = 'button'; b.style.cssText = `left:${(Z.x - 4) / .92}%;top:${(Z.y - 6) / .84}%;--c:${colorDe(d)};--q:${q}`; b.innerHTML = icono(Z.modo); b.setAttribute('aria-label', `${Z.nombre}, ${d === 'tu' ? 'tuya' : 'de ' + BANDAS[d].nombre}, influencia ${q} de 100`); b.setAttribute('aria-pressed', sel === z); b.onclick = () => { sel = z; pintar(); }; mapa.append(b);
    }
  }
  function pintarFicha() {
    const duelo = sel.startsWith('duelo:'), P = prueba(e, sel), B = BANDAS[P.banda], mia = !duelo && dueno(e, sel) === 'tu', q = e.influencia[sel] || 0; lado.replaceChildren(); lado.style.setProperty('--c', mia ? TUYO : B.color);
    const cab = nodo('div', undefined, 'cab'); cab.append(nodo('p', duelo ? `${B.nombre} se ${B.plural ? 'juegan' : 'juega'} ${B.barrio}` : mia ? P.defensa ? `${B.nombre} ${B.plural ? 'quieren' : 'quiere'} recuperarla` : `Tuya. Antes, de ${B.nombre}` : `${B.nombre}, en ${B.barrio}`, 'sobre'), nodo('h2', P.nombre)); lado.append(cab);
    lado.append(nodo('p', P.modo === 'duelo' ? 'Bajáis los dos solos. Quien va delante tira del hilo: llévatelo entero o llega abajo con más de tu lado.' : `${MODOS[P.modo].nombre} en ${CIRCUITOS[P.circuito].nombre}. ${P.modo === 'circuito' ? `${P.vueltas === 1 ? 'Una vuelta' : P.vueltas + ' vueltas'} contra ${P.elenco.length} rivales.` : MODOS[P.modo].texto + '.'}`));
    if (!duelo && !mia) { const ba = nodo('div', undefined, 'influencia'); ba.append(nodo('span', 'Influencia'), nodo('b', `${q} de 100`)); const i = nodo('i'); i.append(nodo('u')); i.firstChild.style.width = q + '%'; ba.append(i); lado.append(ba); }
    if (P.marcas) { const m = nodo('dl', undefined, 'marcas'); ['Oro, +50', 'Plata, +30', 'Bronce, +15'].forEach((n, i) => { const d = nodo('div'); d.append(nodo('dt', n), nodo('dd', P.modo === 'crono' ? tiempo(P.marcas[i]) : miles(P.marcas[i]))); m.append(d); }); lado.append(m); } else if (!duelo) lado.append(nodo('p', P.defensa ? 'Queda entre los dos primeros y la conservas.' : mia ? 'Puedes repetirla cuando quieras: ya no mueve la influencia.' : PREMIO_TXT[P.modo], 'nota ver'));
    const co = nodo('button', duelo ? 'Tirar del hilo' : P.defensa ? 'Defender' : 'Correr', 'correr'); co.type = 'button'; co.onclick = () => alCorrer(sel); lado.append(co);
    // Bandas: cuántas zonas les has quitado y si su jefe ya acepta el duelo
    const bs = nodo('div', undefined, 'bandas'); for (const [b, D] of Object.entries(BANDAS)) { const n = zonasDe(b).filter(z => dueno(e, z) === 'tu').length, listo = dueloListo(e, b), x = nodo('button', undefined, `banda${listo ? ' lista' : ''}${sel === 'duelo:' + b ? ' puesta' : ''}`); x.type = 'button'; x.style.setProperty('--c', e.rendidas.includes(b) ? TUYO : D.color); x.append(nodo('b', D.nombre), nodo('span', e.rendidas.includes(b) ? 'Rendida' : listo ? `Retar a ${D.jefe}` : `${n} de 3 zonas`)); x.disabled = !listo; x.onclick = () => { sel = 'duelo:' + b; pintar(); }; bs.append(x); } lado.append(bs);
    const fila = (tit, ids, act, pon, nombre) => { const f = nodo('fieldset'), c = nodo('div', undefined, 'fila'); f.append(nodo('legend', tit), c); for (const k of ids) { const x = nodo('button', nombre(k)); x.type = 'button'; x.setAttribute('aria-pressed', k === act); x.onclick = () => { pon(k); alCambiar(); pintar(); }; c.append(x); } lado.append(f); };
    const R = ROLES[ALIADOS[e.aliado].rol]; fila(`Compañero: ${R.nombre}. ${R.texto}.`, aliadosDe(e), e.aliado, k => { e.aliado = k; }, k => ALIADOS[k].nombre); fila('Tu coche', cochesDe(e), e.coche, k => { e.coche = k; }, k => COCHES[k].nombre);
  }
  function pintar() { if (!sel || (sel.startsWith('duelo:') && !dueloListo(e, sel.slice(6)))) sel = e.pulso?.zona || Object.keys(BANDAS).filter(b => dueloListo(e, b)).map(b => 'duelo:' + b)[0] || ['flores', ...Object.keys(ZONAS_MAPA)].find(z => dueno(e, z) !== 'tu') || 'flores'; const y = lado.scrollTop; pintarMapa(); pintarFicha(); lado.scrollTop = y; }
  return { mostrar(estado, zona) { e = estado; if (zona !== undefined) sel = zona; pintar(); }, get elegida() { return sel; } };
}

// Lo ocurrido tras una prueba, contado en frases
export function contar(e, pasa) {
  const Z = z => ZONAS_MAPA[z].nombre, L = [];
  for (const q of pasa) {
    if (q.tipo === 'influencia') L.push({ barra: [q.antes, q.ahora], txt: `Influencia en ${Z(q.zona)}: ${q.ahora} de 100.` }); if (q.tipo === 'tomada') L.push({ bien: true, txt: `${Z(q.zona)} ya es tuya.` }); if (q.tipo === 'defendida') L.push({ bien: true, txt: `Has defendido ${Z(q.zona)}.` });
    if (q.tipo === 'perdida') L.push({ mal: true, txt: `${BANDAS[q.banda].nombre} ${BANDAS[q.banda].plural ? 'han' : 'ha'} recuperado ${Z(q.zona)}.` }); if (q.tipo === 'pulso') L.push({ mal: true, txt: `${BANDAS[q.banda].nombre} ${BANDAS[q.banda].plural ? 'quieren' : 'quiere'} recuperar ${Z(q.zona)}. Defiéndela antes de dos pruebas.` }); if (q.tipo === 'reto') L.push({ bien: true, txt: `${BANDAS[q.banda].jefe} acepta el duelo del hilo.` });
    if (q.tipo === 'coche') L.push({ bien: true, txt: `Coche nuevo: ${COCHES[q.coche].nombre}.` }); if (q.tipo === 'rendida') L.push({ bien: true, txt: `${BANDAS[q.banda].nombre} se ${BANDAS[q.banda].plural ? 'rinden' : 'rinde'}. ${ALIADOS[q.aliado].nombre} corre contigo y te deja su ${COCHES[q.coche].nombre}.` }); if (q.tipo === 'dueloPerdido') L.push({ mal: true, txt: `${BANDAS[q.banda].jefe} se queda con el hilo. Puedes volver a retarle.` }); if (q.tipo === 'isla') L.push({ bien: true, txt: 'La isla entera corre bajo tu nombre.' });
  }
  return L;
}
export { medalla, terminada };
