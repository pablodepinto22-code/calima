// Pestaña Historia: el hilo de meta con sus seis trozos, lo próximo que hacer, la escuela y las escenas ya vistas.
import { BANDAS } from './conquista.js';
import { LECCIONES } from './escuela.js';
import { capitulo, ESCENAS, siguiente } from './historia.js';
import { NOCHE, vineta } from './vinetas.js';
import { retrato } from './retratos.js';

const nodo = (et, txt, clase) => { const n = document.createElement(et); if (txt !== undefined) n.textContent = txt; if (clase) n.className = clase; return n; };
const boton = (txt, clase, f) => { const b = nodo('button', txt, clase); b.type = 'button'; b.onclick = f; return b; };
// El hilo cuelga entre dos postes. Los trozos que faltan se ven a puntos; cada nudo lleva la cinta de su banda
function hilo(e) {
  const y = x => 34 + 34 * (1 - ((x - 300) / 270) ** 2), B = Object.keys(BANDAS), an = 540 / B.length; let s = '';
  B.forEach((b, i) => { const a = 30 + i * an, z = a + an, m = (a + z) / 2, tuyo = e.rendidas.includes(b), d = `M${a} ${y(a).toFixed(1)}Q${m} ${(2 * y(m) - (y(a) + y(z)) / 2).toFixed(1)} ${z} ${y(z).toFixed(1)}`; s += tuyo ? `<path d="${d}" stroke="#17131f" stroke-width="13"/><path d="${d}" stroke="#ff4a4f" stroke-width="7"/><path d="M${m} ${y(m)}l-9 30 9-7 9 7z" fill="${BANDAS[b].color}" stroke="#17131f" stroke-width="3"/>` : `<path d="${d}" stroke="#a3978f" stroke-width="4" stroke-dasharray="2 11"/><circle cx="${m}" cy="${y(m)}" r="6" fill="${BANDAS[b].color}" stroke="#17131f" stroke-width="3"/>`; });
  return `<svg viewBox="0 0 600 116" role="img" aria-label="Tienes ${e.rendidas.length} de 6 trozos del hilo"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M28 112V22M572 112V22" stroke="#17131f" stroke-width="10"/>${s}</g></svg>`;
}
export function crearPanelHistoria(raiz, { estado, alCorrer, alEscuela, alVer }) {
  return { mostrar() {
    const { h, e } = estado(), Q = siguiente(h, e), izq = nodo('div', undefined, 'capitulo'), der = nodo('div', undefined, 'album'), n = e.rendidas.length, cuerda = nodo('div', undefined, 'cuerda'); cuerda.innerHTML = hilo(e);
    const ir = boton(Q.accion, 'correr', () => alCorrer(Q.id));
    const es = nodo('div', undefined, 'aula'), cara = nodo('i'), tx = nodo('p'); cara.innerHTML = retrato('candelaria', 'risa'); tx.append(nodo('b', 'La escuela de Candelaria'), nodo('span', h.escuela ? 'Hecha. Puedes repetirla cuando quieras.' : `${LECCIONES.length} lecciones cortas. Paga 400 la primera vez.`)); es.append(cara, tx, boton(h.escuela ? 'Repetir' : 'Empezar', '', alEscuela));
    const K = capitulo(e); izq.append(cuerda, nodo('p', `Capítulo ${K.n} de ${K.de}`, 'kapi'), nodo('h2', K.titulo), nodo('p', Q.txt, 'toca'), ir, es);
    const vistas = Object.keys(ESCENAS).filter(k => h.vistas.includes(k) && !k.startsWith('modo:')); 
    // La noche de la Vuelta: una viñeta por trozo de hilo. Al tocarla se vuelve a contar
    const noche = nodo('div', undefined, 'noche'); for (const [b, txt] of NOCHE) { const tiene = e.rendidas.includes(b), c = boton(undefined, tiene ? 'recuerdo' : 'recuerdo falta', () => alVer('hilo:' + b)); c.style.setProperty('--c', BANDAS[b].color); c.disabled = !tiene; if (tiene) { c.innerHTML = vineta(b); c.setAttribute('aria-label', txt); } else c.append(nodo('b', '?'), nodo('span', BANDAS[b].nombre)); noche.append(c); }
    der.append(nodo('h3', 'Qué pasó aquella noche'), noche, nodo('h3', 'Escenas vistas'));
    if (!vistas.length) der.append(nodo('p', 'Aquí se guardan los diálogos para volver a verlos.', 'nota ver'));
    for (const k of vistas) { const S = ESCENAS[k], b = boton(undefined, 'escena', () => alVer(k)), i = nodo('i'); i.innerHTML = retrato(S.lineas[0][0], S.lineas[0][1]); b.append(i, nodo('span', S.titulo)); der.append(b); }
    raiz.replaceChildren(izq, der);
  } };
}
