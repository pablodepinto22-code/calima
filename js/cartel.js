// El cartel: lo que merece parar el juego un momento y verse a toda pantalla. Cómo funciona cada cosa, la clasificación de las copas y cada premio de colección.
// Solo mueve transform y opacity, y tapa el juego entero: mientras está puesto, la escena no se dibuja.
import { ALMA, LEGENDARIAS, SISTEMAS_COCHE } from './componentes.js';
import { fotoPieza } from './mostrador.js';
import { papelillos } from './fiesta.js';
import { emblema, trofeo } from './logos.js';
import { svg } from './iconos.js';
import { PASAN, TIPOS } from './torneos.js';

const nodo = (et, clase, txt) => { const n = document.createElement(et); if (clase) n.className = clase; if (txt !== undefined) n.textContent = txt; return n; };
const espera = ms => new Promise(r => setTimeout(r, ms));
const LISTO = 420; // antes de este tiempo un toque no pasa de escena: suele venir de estar conduciendo

/** J: { caja, cara(id) -> foto, sonar(frecuencia, dura, volumen), fanfarria(), vibrar(ms) } */
export function crearCartel({ caja, cara, sonar = () => {}, fanfarria = () => {}, vibrar = () => {} }) {
  let abierto = false, pasar = null, desde = 0; const pie = nodo('div', 'cartel-pie'), puntos = nodo('div', 'cartel-puntos'), sigue = nodo('button', 'cartel-sigue'), salta = nodo('button', 'cartel-salta', 'Saltar'), lona = nodo('div', 'cartel-lona'); sigue.type = salta.type = 'button'; pie.append(puntos, sigue); caja.replaceChildren(lona, pie, salta);
  const toca = que => { if (pasar && performance.now() - desde > LISTO) pasar(que); };
  let soloBoton = false; caja.addEventListener('click', q => { if (soloBoton && q.target !== salta && q.target !== sigue) return; toca(q.target === salta ? 'salta' : 'sigue'); }); addEventListener('keydown', q => { if (!abierto || q.repeat) return; if (['Enter', ' ', 'ArrowRight', 'ArrowUp'].includes(q.key)) { q.preventDefault(); toca('sigue'); } else if (q.key === 'Escape') toca('salta'); });
  /** Una escena tras otra. Cada una: { color, pinta(lona, vive), boton }. vive(): sigue siendo la que está puesta */
  async function contar(L) {
    abierto = true; caja.hidden = false; let dicho = 'sigue'; salta.hidden = L.length < 2 && !L[0].no; salta.textContent = L[0].no || 'Saltar'; puntos.replaceChildren(...(L.length > 1 ? L.map(() => nodo('i')) : []));
    for (let k = 0; k < L.length; k++) {
      const E = L[k]; soloBoton = !!E.soloBoton; const hoja = nodo('section', 'cartel-hoja ' + (E.clase || '')); caja.style.setProperty('--c', E.color); caja.classList.toggle('doble', !!E.no && /tabla-copa|gala/.test(E.clase)); [...puntos.children].forEach((p, j) => p.classList.toggle('va', j <= k)); sigue.textContent = E.boton || 'Siguiente'; lona.replaceChildren(hoja); E.pinta(hoja, () => abierto && hoja.isConnected); sonar(k === L.length - 1 ? 220 : 330 + k * 60, .5, .2); vibrar(18);
      desde = performance.now(); const q = await new Promise(r => { pasar = r; }); pasar = null; sonar(880, .08, .12); dicho = q; if (q === 'salta') break;
    }
    caja.classList.add('se-va'); abierto = false; await espera(220); caja.hidden = true; caja.classList.remove('se-va'); lona.replaceChildren(); return dicho === 'sigue';
  }
  const titular = (h, sobre, titulo, txt) => { const t = nodo('div', 'cartel-txt'); t.append(nodo('p', 'cartel-sobre', sobre), nodo('h2', '', titulo), nodo('p', 'cartel-que', txt)); h.append(t); return t; };

  // --- Cómo funciona la temporada. Cada hoja cuenta una sola cosa, con su dibujo a la derecha ---
  const derecha = (h, clase) => { const d = nodo('div', 'lamina ' + clase); h.append(d); return d; }, con = (n, k, v) => { n.style.setProperty(k, v); return n; };
  const dibujo = (html, clase) => { const i = nodo('i', clase); i.innerHTML = html; return i; };
  /** D: { puesto, semana, temporada, grandes: [{ semana, nombre, banda }], cats: [{ nombre, desde, puntos, color }], bandas: [{ id, nombre, color, jefe, cara, lema, distrito }] } */
  const porPuntos = (id, txt) => ({ color: '#ffc92e', pinta(h) {
    const d = derecha(h, 'pilares'); for (const [k, [p, n]] of [['2.º', 2], ['1.º', 3], ['3.º', 1]].entries()) { const f = con(nodo('div', `cajon c${n}`), '--k', k); f.append(nodo('b', '', `+${n}`), nodo('span', '', p)); d.append(f); } titular(h, 'Cómo se gana', TIPOS[id].nombre, txt);
  } });
  const HOJAS = {
    calendario: D => ({ color: '#ff6a2b', pinta(h) {
      const d = derecha(h, 'calendario'); for (let k = 0; k < 10; k++) { const G = D.grandes.find(q => q.semana === k), f = con(nodo('div', `semana${G ? ' grande' : ''}${k === D.semana ? ' hoy' : ''}`), '--k', k); f.append(nodo('b', '', String(k + 1)), nodo('span', '', G ? 'Grande' : 'Copas')); d.append(f); } const f = con(nodo('div', 'semana final'), '--k', 10); f.append(nodo('b', '', '★'), nodo('span', '', 'Campeonato')); d.append(f);
      titular(h, 'Cómo funciona', 'La temporada', 'Son diez semanas. Cada semana corres una copa: la eliges tú, conduciendo hasta ella. Al acabar empieza otra temporada y conservas tu puesto.');
    } }),
    clases: () => ({ color: '#ffc92e', pinta(h) {
      const d = derecha(h, 'fichas cinco'); for (const [k, id] of ['vueltas', 'vuelta', 'mixta', 'crono', 'caza'].entries()) { const T = TIPOS[id], f = con(nodo('div', 'ficha-gorda'), '--k', k); f.append(dibujo(svg(T.icono), ''), nodo('b', '', T.nombre), nodo('span', '', `${T.gente} participantes`)); d.append(f); }
      titular(h, 'Qué se corre', 'Cinco clases de copa', 'Cada copa es de una clase y se corre en un distrito, siempre en circuitos distintos. Antes de correr cada una se explica cómo se gana.');
    } }),
    vueltas: () => porPuntos('vueltas', 'Diez coches y cuatro carreras a varias vueltas. En cada una puntúan los tres primeros: 3, 2 y 1. La copa es de quien más sume.'),
    vuelta: () => porPuntos('vuelta', 'Diez coches y cuatro carreras, cada una a una sola vuelta. Puntúan los tres primeros: 3, 2 y 1. No hay segunda vuelta para arreglar un fallo, así que remonta pronto.'),
    mixta: () => porPuntos('mixta', 'Diez coches y cuatro carreras: tres a vueltas y una con reglas propias, que se explican antes de salir. Puntúan los tres primeros: 3, 2 y 1.'),
    crono: () => ({ color: '#ffc92e', pinta(h) {
      const d = derecha(h, 'clasifica corta'); for (let k = 0; k < 10; k++) { const r = con(con(nodo('div', `${k < PASAN ? 'podio' : 'fuera'}${k === PASAN - 1 ? ' corte' : ''}`), '--k', k), '--b', k < PASAN ? '#62e86b' : '#8d8797'); r.append(nodo('b', '', String(k + 1)), nodo('i'), nodo('span', '', k < PASAN ? 'Pasa a la final' : 'Fuera')); d.append(r); }
      titular(h, 'Cómo se gana', 'Contrarreloj', 'Corres a solas contra el tiempo de los demás. En la semifinal pasan los cinco mejores. La final es en otro circuito, y gana el mejor tiempo. Arriba ves si vas por delante o por detrás.');
    } }),
    caza: () => ({ color: '#ff4a5f', pinta(h) {
      const d = derecha(h, 'fichas'); for (const [k, [ic, n, t]] of [['defensa', '1. Defiendes', 'Sales por delante. Que no te pase.'], ['caza', '2. Atacas', 'Sales por detrás. Pásalo y déjalo atrás.'], ['podio', '¿Uno a uno?', 'Gana quien se acercó más a su rival.']].entries()) { const f = con(nodo('div', 'ficha-gorda'), '--k', k); f.append(dibujo(svg(ic), ''), nodo('b', '', n), nodo('span', '', t)); d.append(f); }
      titular(h, 'Cómo se gana', 'Caza', 'Ocho participantes, uno contra uno: cuartos, semifinal y final. Cada cruce son dos carreras en el mismo circuito, la segunda al revés.');
    } }),
    ranking: D => ({ color: '#3fe6d2', pinta(h) {
      const d = derecha(h, 'tramos'), mio = D.cats.reduce((n, C, i) => D.puesto <= C.desde ? i : n, 0); for (const [k, C] of [...D.cats].reverse().entries()) { const i = D.cats.length - 1 - k, f = con(con(nodo('div', `tramo${i === mio ? ' mio' : ''}${i > mio ? ' lejos' : ''}`), '--k', k), '--b', C.color); f.append(nodo('b', '', C.nombre), nodo('span', '', i ? `Del 1 al ${C.desde}` : 'Todo el mundo'), nodo('em', '', `+${C.puntos}`)); d.append(f); }
      titular(h, `Estás en el puesto ${D.puesto} de 200`, 'El Ranking', 'Solo suma el podio de cada copa. Cuanto más subes, mejores copas te invitan. Los puntos valen una temporada: después hay que volver a ganarlos.');
    } }),
    grandes: D => ({ color: '#ff3548', clase: 'uno', pinta(h) {
      const i = nodo('img', 'rival'); i.src = cara('vargas'); i.alt = ''; h.append(nodo('b', 'numero', '1'), i); const t = titular(h, 'Lo más difícil', 'Los Grandes', 'Cuatro al año, para los 100 primeros: dan 2.000 puntos y siempre corre quien va número uno. Si acabas el año entre los diez primeros, juegas el campeonato de Ciudad Circuito.'), l = nodo('p', 'fila-emblemas'); for (const G of D.grandes) { const s = nodo('span'); s.innerHTML = emblema(G.banda); s.append(nodo('b', '', G.nombre)); l.append(s); } t.append(l); vibrar(60);
    } }),
    bandas: D => ({ color: '#b592ff', clase: 'seis', pinta(h) {
      const l = nodo('div', 'bandas'); for (const [k, B] of D.bandas.entries()) { const f = con(con(nodo('div', 'banda-carta'), '--k', k), '--b', B.color), i = nodo('img'); i.src = cara(B.cara); i.alt = ''; f.append(i, dibujo(emblema(B.id), 'carta-emblema'), nodo('b', '', B.nombre), nodo('span', '', B.distrito)); l.append(f); } h.append(l);
      titular(h, 'Quién es quién', 'Seis bandas', 'Cada banda tiene su distrito, su emblema y su forma de correr. Organiza las copas de su zona y allí aprieta más.');
    } }),
    apuestas: () => ({ color: '#ffe14a', pinta(h) {
      const d = derecha(h, 'fichas'); for (const [k, [ic, n, t]] of [['apuesta', 'Dinero', 'Poco o mucho'], ['taller', 'Un componente', 'El tuyo contra el suyo'], ['coches', 'El coche', 'Solo si valen parecido']].entries()) { const f = con(nodo('div', 'ficha-gorda'), '--k', k); f.append(dibujo(svg(ic), ''), nodo('b', '', n), nodo('span', '', t)); d.append(f); }
      titular(h, 'Cómo funcionan', 'Las apuestas', 'En cada distrito hay alguien que se juega algo contra ti, uno contra uno. Si pierdes el coche no es para siempre: gánale y te lo devuelve.');
    } }),
    secundarias: () => ({ color: '#62e86b', pinta(h) {
      const d = derecha(h, 'fichas'); for (const [k, [ic, n, t]] of [['gomas', 'Cinco piezas', 'Con ellas ganas el Alisio'], ['corazon', 'Cinco legendarias', 'Valen para todos tus coches']].entries()) { const f = con(nodo('div', 'ficha-gorda'), '--k', k); f.append(ic === 'gomas' ? dibujo(svg('ruedas'), '') : fotoPieza(ic), nodo('b', '', n), nodo('span', '', t)); d.append(f); }
      titular(h, 'Cómo funcionan', 'Las secundarias', 'Son misiones aparte de la temporada. Solo hay una cada vez, en verde en el mapa, y no tienen prisa. Cada una da una pieza para correr más.');
    } }),
    desafios: () => ({ color: '#3fe6d2', pinta(h) {
      const d = derecha(h, 'fichas cinco'); for (const [k, [ic, n]] of [['radares', 'Radar'], ['crono', 'Esprint'], ['lado', 'Derrape'], ['parada', 'Frenada'], ['aguante', 'Aguante']].entries()) { const f = con(nodo('div', 'ficha-gorda'), '--k', k); f.append(dibujo(svg(ic), ''), nodo('b', '', n), nodo('span', '', '★ ★ ★')); d.append(f); }
      titular(h, 'Cómo funcionan', 'Los desafíos', 'Se hacen de paso, mientras conduces por la isla. Cada uno da hasta tres estrellas. Con dos estrellas en toda una serie ganas una pieza legendaria.');
    } }),
  };
  /** Cómo funciona todo: las hojas que se pidan, en orden */
  const explicar = (ids, D, boton = 'Entendido') => contar(ids.map((id, k) => ({ ...HOJAS[id](D), ...(k === ids.length - 1 ? { boton } : {}) })));

  /** La entrada de una copa: su trofeo, de qué clase es, lo que da y los circuitos que se corren. T: { entrada, sobre, titulo, txt, color, banda, datos: [[icono, texto]], da: [puntos], circuitos: [{ nombre, svg }] } */
  const entraCopa = T => ({ color: T.color, clase: 'gala', boton: T.boton, no: T.no, pinta(h) {
    const c = nodo('div', 'gala-copa'); c.innerHTML = trofeo(T.color, T.banda); h.append(nodo('div', 'rayos'), c);
    const l = nodo('div', 'gala-pistas'); for (const [k, q] of T.circuitos.entries()) { const f = con(nodo('figure'), '--k', k); f.append(dibujo(q.svg, ''), nodo('figcaption', '', q.nombre)); l.append(f); } h.append(l);
    const t = titular(h, T.sobre, T.titulo, T.txt), d = nodo('p', 'gala-datos'); for (const [ic, n] of T.datos) { const s = nodo('span'); s.append(dibujo(svg(ic), ''), nodo('b', '', n)); d.append(s); } t.insertBefore(d, t.lastChild);
    if (T.da) { const p = nodo('p', 'gala-da'); for (const [k, n] of T.da.entries()) { const s = con(nodo('span'), '--k', k); s.append(nodo('b', '', `${k + 1}.º`), nodo('em', '', `+${n}`)); p.append(s); } t.append(p); }
    sonar(146, .7, .28); setTimeout(() => sonar(220, .5, .22), 260); vibrar(60);
  } });
  /** El podio final. T: { podio: [{ puesto, nombre, cara, da, yo, color }], gana, banda, sobre, titulo, txt, pie } */
  const podio = T => ({ color: T.color, clase: 'tabla-copa', boton: T.boton, pinta(h, vive) {
    if (T.gana) h.append(nodo('div', 'rayos')); const d = derecha(h, 'pilares'); d.classList.add('gente'); for (const j of [1, 0, 2]) { const q = T.podio[j]; if (!q) continue; const f = con(con(nodo('div', `subido${q.yo ? ' yo' : ''}`), '--k', [2, 1, 0][j]), '--b', q.color), i = nodo('img'), b = nodo('div', `cajon c${3 - j}`); i.src = cara(q.cara); i.alt = ''; b.append(nodo('b', '', `${q.puesto}.º`), nodo('span', '', q.nombre), nodo('em', '', q.da ? `+${q.da}` : '')); f.append(i, b); d.append(f); }
    const t = titular(h, T.sobre, T.titulo, T.txt); if (T.gana) { const c = nodo('i', 'copa-ganada'); c.innerHTML = trofeo(T.color, T.banda); t.prepend(c); } if (T.pie) t.append(nodo('p', 'cartel-como', T.pie));
    setTimeout(() => { if (!vive()) return; if (T.gana) { const p = nodo('i', 'papelillos'); p.append(...papelillos(52, T.color)); h.append(p); fanfarria(); vibrar([60, 40, 60, 40, 160]); } else sonar(440, .4, .2); }, 900);
  } });
  /** Cada fila sale donde estaba antes de la carrera; entonces se suman los puntos y cada cual sube o baja a su sitio */
  function mover(d, filas, vive) {
    const R = [...d.children], antes = filas.map((f, k) => ({ k, p: f.pts - f.mas })).sort((a, b) => b.p - a.p || a.k - b.k).map(q => q.k), era = filas.map((_, k) => antes.indexOf(k)); if (!filas.some(f => f.mas) || !R[0].animate) return;
    const alto = R.map(r => r.offsetTop), cifra = k => R[k].lastChild; for (const [k, f] of filas.entries()) { cifra(k).textContent = String(f.pts - f.mas); R[k].firstChild.textContent = String(era[k] + 1); if (era[k] !== k) { const y = `translateY(${alto[era[k]] - alto[k]}px)`; R[k].animate([{ transform: y }, { transform: y, offset: .62, easing: 'cubic-bezier(.3, 1.2, .4, 1)' }, { transform: 'none' }], { duration: 1900 }); } }
    d.classList.add('puntua'); setTimeout(() => { if (!vive()) return; d.classList.add('suma'); for (const [k, f] of filas.entries()) { cifra(k).textContent = String(f.pts); } sonar(660, .2, .18); }, 820); setTimeout(() => { if (!vive()) return; for (const [k, f] of filas.entries()) R[k].firstChild.textContent = String(f.puesto); vibrar(30); sonar(880, .25, .2); }, 1350);
  }

  /** La clasificación de una copa, y lo que pasa al acabar. T: { sobre, titulo, txt, color, emblema, filas: [{ puesto, nombre, pts, mas, yo, color }], pie, boton } */
  const tabla = T => ({ color: T.color, clase: 'tabla-copa', boton: T.boton, no: T.no, pinta(h, vive) {
    const d = derecha(h, `clasifica${T.suben ? ' tiempos' : ''}`); for (const [k, f] of T.filas.entries()) { const r = con(con(nodo('div', `${f.yo ? 'yo' : ''}${f.puesto <= (T.suben || 3) ? ' podio' : ''}`), '--k', T.suben ? T.filas.length - 1 - k : k), '--b', f.color); if (f.corte) r.classList.add('corte'); if (f.fuera) r.classList.add('fuera'); r.append(nodo('b', '', String(f.puesto)), nodo('i'), nodo('span', '', f.nombre), nodo('small', '', f.mas ? `+${f.mas}` : ''), nodo('em', '', String(f.pts))); d.append(r); }
    const t = titular(h, T.sobre, T.titulo, T.txt); if (T.emblema) t.prepend(dibujo(emblema(T.emblema), 'gran-emblema')); if (T.pie) t.append(nodo('p', 'cartel-como', T.pie)); if (T.mueve) mover(d, T.filas, vive);
  } });
  /** Un cruce de caza: tu rival y qué ha pasado en cada mitad. T: { rival, sobre, titulo, txt, filas: [[qué, cuánto, bien | null]] } */
  const cruce = T => ({ color: T.color, clase: 'uno cruce', boton: T.boton, no: T.no, pinta(h) {
    const i = nodo('img', 'rival'); i.src = cara(T.rival); i.alt = ''; h.append(i); const t = titular(h, T.sobre, T.titulo, T.txt), l = nodo('div', 'mitades'); for (const [q, v, bien] of T.filas) { const f = nodo('div', bien === null ? '' : bien ? 'bien' : 'mal'); f.append(nodo('b', '', q), nodo('span', '', v)); l.append(f); } t.insertBefore(l, t.lastChild);
  } });
  /** El cuadro de una copa de caza. T: { cuadro: [{ titulo, filas: [{ nombre, yo, cae }] }], campeon } */
  const cuadro = T => ({ color: T.color, clase: 'tabla-copa', boton: T.boton, no: T.no, pinta(h) {
    const d = derecha(h, 'cuadro'); for (const [k, C] of T.cuadro.entries()) { const c = con(nodo('div', 'ronda'), '--k', k); c.append(nodo('small', '', C.titulo)); for (let j = 0; j < C.filas.length; j += 2) { const p = nodo('div', 'pareja'); for (const f of C.filas.slice(j, j + 2)) p.append(nodo('span', `${f.yo ? 'yo' : ''}${f.cae ? ' cae' : ''}${f.nombre ? '' : ' vacio'}`, f.nombre || '·')); c.append(p); } d.append(c); }
    const t = titular(h, T.sobre, T.titulo, T.txt); if (T.pie) t.append(nodo('p', 'cartel-como', T.pie));
  } });
  /** El movimiento en el Ranking: de dónde a dónde. R: { antes, ahora, filas: [[qué, cuánto]], txt, color, boton } */
  const cambio = R => ({ color: R.color, clase: 'cambio', boton: R.boton, pinta(h, vive) {
    const n = nodo('b', 'cifra-gorda', String(R.antes)), sube = R.antes - R.ahora; h.append(n); const t0 = performance.now(), cuenta = () => { if (!vive()) return; const f = Math.min(1, (performance.now() - t0) / 1000); n.textContent = Math.round(R.antes + (R.ahora - R.antes) * (1 - (1 - f) ** 3)); if (f < 1) requestAnimationFrame(cuenta); else if (sube) { h.append(nodo('em', `sello ${sube > 0 ? 'sube' : 'baja'}`, `${sube > 0 ? '▲' : '▼'} ${Math.abs(sube)}`)); sonar(sube > 0 ? 660 : 130, .3, .22); vibrar(40); } }; cuenta();
    const t = titular(h, R.sobre, R.titulo, R.txt), l = nodo('dl', 'cuentas'); for (const [q, v] of R.filas) { const f = nodo('div'); f.append(nodo('dt', '', q), nodo('dd', '', v)); l.append(f); } t.append(l);
  } });
  /** El coche que te da un líder, o la noticia de que entras en el campeonato. R: { cara, emblema, sobre, titulo, txt, como, color, boton } */
  const noticia = R => ({ color: R.color, clase: 'uno noticia', boton: R.boton, pinta(h) { const i = nodo('img', 'rival'); i.src = cara(R.cara); i.alt = ''; h.append(i); const t = titular(h, R.sobre, R.titulo, R.txt); if (R.emblema) t.prepend(dibujo(emblema(R.emblema), 'gran-emblema')); if (R.como) t.append(nodo('p', 'cartel-como', R.como)); fanfarria(); vibrar(60); } });
  const copa = L => contar(L.map(q => q.hoja ? { ...HOJAS[q.hoja](q.D), boton: q.boton, no: q.no } : q.entrada ? entraCopa(q) : q.podio ? podio(q) : q.cara ? noticia(q) : q.cruce ? cruce(q) : q.cuadro ? cuadro(q) : q.antes !== undefined ? cambio(q) : tabla(q)));

  /** Una lista de cosas numeradas, a toda pantalla. Cada hoja: { sobre, titulo, txt, filas: [[nombre, qué]], color } */
  const listas = L => contar(L.map((q, k) => ({ color: q.color, clase: 'mision lista', boton: k === L.length - 1 ? 'Entendido' : 'Siguiente', pinta(h) {
    const f = nodo('div', 'mision-foto'); f.append(nodo('b', 'cifra-lista', String(q.filas.length))); h.append(f);
    const t = titular(h, q.sobre, q.titulo, q.txt), l = nodo('ol', 'mision-pasos'); for (const [i, [n, x]] of q.filas.entries()) { const li = nodo('li'), s = nodo('span'); s.append(nodo('strong', '', n), nodo('small', '', x)); li.style.setProperty('--k', i); li.append(nodo('b', '', String(i + 1)), s); l.append(li); } t.append(l);
  } })));

  /** Hay versión nueva en la tienda. Aquí solo valen los botones: un toque suelto no debe sacar a nadie del juego. Cierto si se quiere poner */
  const version = () => contar([{ color: '#3fe6d2', clase: 'mision lista', boton: 'Actualizar', no: 'Ahora no', soloBoton: true, pinta(h) {
    const f = nodo('div', 'mision-foto'); f.innerHTML = svg('bajar'); h.append(f); titular(h, 'Actualización', 'Hay una versión nueva', 'Trae mejoras y arreglos. Se instala desde Google Play y tu partida se conserva.'); vibrar(40);
  } }]);

  /** La entrada de una secundaria: quién la pide, lo que está en juego en grande y su frase. q: { titulo, txt, frase, quien, cara, foto | icono, gana } */
  const entrada = q => ({ color: '#62e86b', clase: 'presenta', boton: 'Ver cómo se hace', pinta(h) {
    const r = nodo('div', 'rayos'), p = nodo('div', 'presenta-premio'); if (q.foto) p.append(fotoPieza(q.foto)); else p.innerHTML = q.icono; h.append(r, p);
    if (q.cara) { const c = nodo('figure', 'presenta-quien'), i = nodo('img'); i.src = cara(q.cara); i.alt = ''; c.append(i, nodo('figcaption', '', q.quien)); h.append(c); }
    const t = titular(h, 'Nueva misión secundaria', q.titulo, `«${q.frase}»`); t.append(nodo('p', 'cartel-como', q.gana)); sonar(146, .6, .3); vibrar(60);
  } });

  /** Cómo se hace una misión, antes de empezarla. q: { sobre, color, titulo, txt, pasos: [3], gana, pierde, foto | icono, no, entrada }. Cierto si se acepta */
  const mision = q => contar([...(q.entrada ? [{ ...entrada(q.entrada), no: q.no || null }] : []), { color: q.color, clase: 'mision', boton: q.boton || 'Empezar', no: q.no || null, pinta(h) {
    const f = nodo('div', 'mision-foto'); if (q.foto) f.append(fotoPieza(q.foto)); else if (q.cara) { const i = nodo('img'); i.src = cara(q.cara); i.alt = ''; f.append(i); } else f.innerHTML = q.icono; h.append(f);
    const t = titular(h, q.sobre, q.titulo, q.txt), l = nodo('ol', 'mision-pasos'); for (const [k, p] of q.pasos.entries()) { const li = nodo('li'); li.style.setProperty('--k', k); li.append(nodo('b', '', String(k + 1)), nodo('span', '', p)); l.append(li); } t.append(l);
    const d = nodo('div', 'mision-pie'); for (const [n, x, c] of [['Ganas', q.gana, 'si'], ['Si fallas', q.pierde, 'no']]) { const r = nodo('p', c); r.append(nodo('b', '', n), nodo('span', '', x)); d.append(r); } t.append(d);
  } }]).then(bien => bien || !q.no);

  /** Una pieza legendaria o un coche de colección. q: { tipo, id, nombre, clase, color, texto, como } */
  const premio = q => { fanfarria(); return contar([{ color: q.color, clase: 'premio', boton: 'Genial', pinta(h) {
    const r = nodo('div', 'rayos'), p = nodo('div', 'premio-foto'); p.classList.toggle('coche', q.tipo === 'coche'); p.append(fotoPieza(q.id)); h.append(r, p); titular(h, q.clase, q.nombre, q.texto).append(nodo('p', 'cartel-como', q.como)); vibrar(60);
  } }]); };
  return { get abierto() { return abierto; }, get tapa() { return abierto && performance.now() - desde > 500; }, explicar, copa, premio, mision, listas, version, saltar: () => toca('salta') };
}
/** Lo que se dice de una pieza al ganarla */
export function deLaPieza(id) { const L = id === ALMA.id ? ALMA : LEGENDARIAS[id]; return { tipo: 'pieza', id, nombre: L.nombre, clase: id === ALMA.id ? 'Componente invencible' : `Componente legendario · ${SISTEMAS_COCHE[L.sistema].nombre}`, color: id === ALMA.id ? '#ff4a5e' : '#ffc92e', texto: L.texto, como: id === ALMA.id ? 'La llevan todos tus coches, siempre.' : 'Vale para todos tus coches. En el taller, «Legendarias», eliges cuáles llevas.' }; }
