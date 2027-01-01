// El cartel: lo que merece parar el juego un momento y verse a toda pantalla. Cómo funciona el Ranking, tras la primera carrera, y cada premio de colección.
// Solo mueve transform y opacity, y tapa el juego entero: mientras está puesto, la escena no se dibuja.
import { ALMA, LEGENDARIAS, SISTEMAS_COCHE } from './componentes.js';
import { fotoPieza } from './mostrador.js';

const nodo = (et, clase, txt) => { const n = document.createElement(et); if (clase) n.className = clase; if (txt !== undefined) n.textContent = txt; return n; };
const espera = ms => new Promise(r => setTimeout(r, ms));
const LISTO = 420; // antes de este tiempo un toque no pasa de escena: suele venir de estar conduciendo

/** J: { caja, cara(id) -> foto, sonar(frecuencia, dura, volumen), fanfarria(), vibrar(ms) } */
export function crearCartel({ caja, cara, sonar = () => {}, fanfarria = () => {}, vibrar = () => {} }) {
  let abierto = false, pasar = null, desde = 0; const pie = nodo('div', 'cartel-pie'), puntos = nodo('div', 'cartel-puntos'), sigue = nodo('button', 'cartel-sigue'), salta = nodo('button', 'cartel-salta', 'Saltar'), lona = nodo('div', 'cartel-lona'); sigue.type = salta.type = 'button'; pie.append(puntos, sigue); caja.replaceChildren(lona, pie, salta);
  const toca = que => { if (pasar && performance.now() - desde > LISTO) pasar(que); };
  caja.addEventListener('click', q => toca(q.target === salta ? 'salta' : 'sigue')); addEventListener('keydown', q => { if (!abierto || q.repeat) return; if (['Enter', ' ', 'ArrowRight', 'ArrowUp'].includes(q.key)) { q.preventDefault(); toca('sigue'); } else if (q.key === 'Escape') toca('salta'); });
  /** Una escena tras otra. Cada una: { color, pinta(lona, vive), boton }. vive(): sigue siendo la que está puesta */
  async function contar(L) {
    abierto = true; caja.hidden = false; salta.hidden = L.length < 2; puntos.replaceChildren(...(L.length > 1 ? L.map(() => nodo('i')) : []));
    for (let k = 0; k < L.length; k++) {
      const E = L[k], hoja = nodo('section', 'cartel-hoja ' + (E.clase || '')); caja.style.setProperty('--c', E.color); [...puntos.children].forEach((p, j) => p.classList.toggle('va', j <= k)); sigue.textContent = E.boton || 'Siguiente'; lona.replaceChildren(hoja); E.pinta(hoja, () => abierto && hoja.isConnected); sonar(k === L.length - 1 ? 220 : 330 + k * 60, .5, .2); vibrar(18);
      desde = performance.now(); const q = await new Promise(r => { pasar = r; }); pasar = null; sonar(880, .08, .12); if (q === 'salta') break;
    }
    caja.classList.add('se-va'); abierto = false; await espera(220); caja.hidden = true; caja.classList.remove('se-va'); lona.replaceChildren();
  }
  const titular = (h, sobre, titulo, txt) => { const t = nodo('div', 'cartel-txt'); t.append(nodo('p', 'cartel-sobre', sobre), nodo('h2', '', titulo), nodo('p', 'cartel-que', txt)); h.append(t); return t; };

  /** Cómo funciona la competición. D: { nombres: los 100, del 1 al 100; bandas: [{ nombre, color, jefe, cara }]; puesto: el tuyo; yo; sigue: { nombre, puesto } } */
  const ranking = D => contar([
    { color: '#ff6a2b', clase: 'muro', pinta(h, vive) {
      const m = nodo('div', 'muro-nombres'); for (let c = 0; c < 5; c++) { const col = nodo('div', c % 2 ? 'sube' : 'baja'), L = D.nombres.filter((_, i) => i % 5 === c); for (const [i, n] of [...L, ...L].entries()) { const p = nodo('span', '', n); if (i % 7 === 3) p.className = 'brilla'; col.append(p); } m.append(col); } h.append(m);
      const g = nodo('b', 'cifra-gorda', '1'); h.append(g); titular(h, 'El Ranking de Calima', '100 corredores', D.puesto > 100 ? 'Son los mejores de la isla, del 100 al 1. Hace cinco años te borraron de la lista.' : D.puesto > 95 ? 'Son los mejores de la isla, del 100 al 1. Acabas de volver a la lista, por el último puesto.' : 'Son los mejores de la isla, del 100 al 1. Tú estás entre ellos.');
      const t0 = performance.now(), cuenta = () => { if (!vive()) return; const f = Math.min(1, (performance.now() - t0) / 1100); g.textContent = Math.round(1 + 99 * (1 - (1 - f) ** 3)); if (f < 1) requestAnimationFrame(cuenta); else { const s = nodo('em', 'sello', D.puesto > 100 ? 'Tú: fuera' : `Tú: el ${D.puesto}`); h.append(s); sonar(110, .35, .3); vibrar(45); } }; cuenta();
    } },
    { color: '#ffc92e', clase: 'escalera', pinta(h) {
      const l = nodo('div', 'peldanos'); for (const [k, [n, q]] of [[90, D.nombres[89]], [91, D.nombres[90]], [D.sigue.puesto, D.yo], [93, D.nombres[92]], [94, D.nombres[93]]].entries()) { const f = nodo('div', 'peldano' + (k === 2 ? ' tuyo' : '')); f.style.setProperty('--k', k); f.append(nodo('b', '', k === 2 ? n : n), nodo('span', '', q)); if (k === 2) f.append(nodo('em', '', '▲')); l.append(f); } h.append(l);
      titular(h, 'Así se sube', 'Gana y sube', 'Cada victoria te lleva más arriba en la lista. Perder no te quita nada: corre otra vez.');
    } },
    { color: '#3fe6d2', clase: 'seis', pinta(h) {
      const l = nodo('div', 'bandas'); for (const [k, B] of D.bandas.entries()) { const f = nodo('div', 'banda-carta'), i = nodo('img'); f.style.setProperty('--k', k); f.style.setProperty('--b', B.color); i.src = cara(B.cara); i.alt = ''; f.append(i, nodo('b', '', B.jefe), nodo('span', '', B.nombre)); l.append(f); } h.append(l);
      titular(h, 'Quién manda en la isla', 'Seis bandas', 'Gana a dos de los suyos y su líder tendrá que correr contra ti. Si le ganas, te llevas su coche.');
    } },
    { color: '#ff3548', clase: 'uno', boton: `A por ${D.sigue.nombre}`, pinta(h) {
      const i = nodo('img', 'rival'); i.src = cara('vargas'); i.alt = ''; h.append(nodo('b', 'numero', '1'), i); titular(h, 'El número 1', 'Vargas', `Cae con los seis líderes y se abre Ciudad Circuito. Allí te espera quien te echó contra el muro. Ahora, el siguiente: ${D.sigue.nombre}, puesto ${D.sigue.puesto}.`); vibrar(60);
    } },
  ]);

  /** Una pieza legendaria o un coche de colección. q: { tipo, id, nombre, clase, color, texto, como } */
  const premio = q => { fanfarria(); return contar([{ color: q.color, clase: 'premio', boton: 'Genial', pinta(h) {
    const r = nodo('div', 'rayos'), p = nodo('div', 'premio-foto'); p.classList.toggle('coche', q.tipo === 'coche'); p.append(fotoPieza(q.id)); h.append(r, p); titular(h, q.clase, q.nombre, q.texto).append(nodo('p', 'cartel-como', q.como)); vibrar(60);
  } }]); };
  return { get abierto() { return abierto; }, get tapa() { return abierto && performance.now() - desde > 500; }, ranking, premio, saltar: () => toca('salta') };
}
/** Lo que se dice de una pieza al ganarla */
export function deLaPieza(id) { const L = id === ALMA.id ? ALMA : LEGENDARIAS[id]; return { tipo: 'pieza', id, nombre: L.nombre, clase: id === ALMA.id ? 'Componente invencible' : `Componente legendario · ${SISTEMAS_COCHE[L.sistema].nombre}`, color: id === ALMA.id ? '#ff4a5e' : '#ffc92e', texto: L.texto, como: id === ALMA.id ? 'La llevan todos tus coches, siempre.' : 'Vale para todos tus coches. En el taller, «Legendarias», eliges cuáles llevas.' }; }
