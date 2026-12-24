// Pantalla de los diálogos: dos figuras, un bocadillo y nada más. Algunas escenas empiezan con una página de viñetas. Se avanza tocando en cualquier sitio.
import { ESCENAS, GENTE } from './historia.js';
import { retrato } from './retratos.js';
import { vineta } from './vinetas.js';

const nodo = (et, txt, clase) => { const n = document.createElement(et); if (txt !== undefined) n.textContent = txt; if (clase) n.className = clase; return n; };
export function crearRelato(caja, { alPasar = () => {} } = {}) {
  const q = s => caja.querySelector(s), figuras = { casa: q('.casa'), rival: q('.rival') }, dicho = q('.dicho'), quien = q('.quien'), salidas = q('.salidas'); let L = null, S = null, k = 0, acabar = null, puesta = {}, desde = 0;
  // Quien habla sale en su lado: a la izquierda la gente del taller, a la derecha la de las bandas. Entre dos de la misma casa, cada cual a un lado
  const lados = lineas => { const v = [...new Set(lineas.map(l => l[0]))], m = {}; for (const p of v) { const s = GENTE[p].casa ? 'casa' : 'rival'; m[p] = Object.values(m).includes(s) && v.length === 2 ? (s === 'casa' ? 'rival' : 'casa') : s; } if (v.length > 2 && !v.some(p => !GENTE[p].casa)) m[v[1]] = 'rival'; return m; };
  let M = {}, hoja = 0; const pagina = q('.pagina');
  // Página de viñetas: aparecen de una en una y, tras la última, empieza el diálogo
  function pasarHoja() {
    const V = S.vinetas || [], total = V.length + (S.capitulo ? 1 : 0), i = hoja - (S.capitulo ? 1 : 0); if (hoja >= total) { pagina.hidden = true; caja.classList.remove('leyendo'); pagina.replaceChildren(); hoja = -1; return pintar(); }
    if (i < 0) { const c = nodo('div', undefined, 'portada'); c.append(nodo('span', `Capítulo ${S.capitulo}`), nodo('b', S.titulo)); pagina.className = 'pagina'; pagina.replaceChildren(c); } else {
      if (i === 0) { pagina.className = `pagina hojas${V.length}`; pagina.replaceChildren(); }
      const f = nodo('figure', undefined, ['primero', 'calima', 'roto', 'lona', 'picon', 'cero', 'alisios', 'polvo'].includes(V[i][0]) ? 'alta' : ''); f.innerHTML = vineta(V[i][0]); f.append(nodo('figcaption', V[i][1])); pagina.append(f); }
    hoja++; const b = nodo('button', 'Seguir', 'primero sigue'); b.type = 'button'; b.onclick = e => { e.stopPropagation(); avanzar(); }; pagina.querySelector('.sigue')?.remove(); pagina.append(b); b.focus({ preventScroll: true });
  }
  function pintar() {
    const [p, gesto, txt] = L[k], P = GENTE[p], lado = M[p], clave = p + gesto; if (puesta[lado] !== clave) { const cambia = !puesta[lado]?.startsWith(p); puesta[lado] = clave; figuras[lado].innerHTML = retrato(p, gesto); if (cambia) { figuras[lado].classList.remove('entra'); void figuras[lado].offsetWidth; figuras[lado].classList.add('entra'); } }
    for (const s in figuras) { figuras[s].hidden = !puesta[s]; figuras[s].classList.toggle('calla', s !== lado); }
    caja.style.setProperty('--c', P.color); caja.dataset.lado = lado; quien.replaceChildren(nodo('b', P.nombre), nodo('span', P.oficio)); dicho.textContent = txt; q('.pasos').textContent = `${k + 1} de ${L.length}`;
    const fin = k === L.length - 1, op = fin && S.opciones; salidas.replaceChildren(...(op || [{ txt: fin ? 'Vale' : 'Seguir' }]).map((o, i) => { const b = nodo('button', o.txt, i ? '' : 'primero'); b.type = 'button'; b.onclick = e => { e.stopPropagation(); if (op) cerrar(o.va || 'nada'); else avanzar(); }; return b; })); salidas.firstChild.focus({ preventScroll: true });
  }
  function avanzar() { if (performance.now() - desde < 180) return; desde = performance.now(); alPasar(); if (hoja >= 0) return pasarHoja(); if (k < L.length - 1) { k++; pintar(); } else if (!S.opciones) cerrar('nada'); }
  function cerrar(va) { if (!acabar) return; const f = acabar; acabar = null; caja.close(); document.body.classList.remove('contando'); f(va); }
  // Saltar lleva al final: si allí hay que elegir, se elige
  function saltar() { if (!acabar) return; if (hoja >= 0 && (S.vinetas || S.capitulo)) { hoja = 99; pasarHoja(); if (!S.opciones) return; } if (S.opciones && k < L.length - 1) { k = L.length - 1; pintar(); } else cerrar('nada'); }
  caja.addEventListener('click', e => { if (!e.target.closest('button')) avanzar(); }); q('.saltar').onclick = e => { e.stopPropagation(); saltar(); };
  caja.addEventListener('cancel', e => { e.preventDefault(); saltar(); }); caja.addEventListener('keydown', e => { if (e.code === 'ArrowRight') { e.preventDefault(); avanzar(); } e.stopPropagation(); });
  return {
    /** Cuenta una escena y devuelve lo que se ha elegido al final */
    contar(id, repetida = false) { S = repetida ? { ...ESCENAS[id], opciones: null } : ESCENAS[id]; L = S.lineas; k = 0; puesta = {}; M = lados(L); for (const s in figuras) figuras[s].innerHTML = ''; q('.titulo').textContent = S.titulo; document.body.classList.add('contando'); if (!caja.open) caja.showModal(); desde = performance.now(); hoja = 0; const hay = S.vinetas || S.capitulo; caja.classList.toggle('leyendo', !!hay); pagina.hidden = !hay; pasarHoja(); return new Promise(f => { acabar = f; }); },
    saltar, get abierto() { return !!acabar; },
  };
}
