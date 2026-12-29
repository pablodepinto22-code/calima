// La hoja de inscripción: aquí dices cómo te llamas y qué pinta tienes. A un lado, tu personaje en 3D; al otro, la hoja.
// El personaje se pinta en el lienzo del juego, debajo de la página, en el hueco que le deja la hoja.
import { alAzar, APARTADOS, limpio, revisarAspecto } from './aspecto.js';
import { vestirYo } from './personas.js';

const nodo = (et, clase, txt) => { const n = document.createElement(et); if (clase) n.className = clase; if (txt !== undefined) n.textContent = txt; return n; };
const PLANO = { cuerpo: 'cuerpo', cara: 'cara', pelo: 'cara', ropa: 'cuerpo', encima: 'cara' }, FONDO = '#2f6f7a';

/** bustos: quien pinta el personaje. alCerrar(aspecto o null si se deja como estaba) */
export function crearEditor(caja, { bustos, alSonar = () => {} }) {
  const ver = nodo('div', 'ver'), hoja = nodo('form', 'inscripcion'), sitio = nodo('i', 'yo'), pista = nodo('p', 'pista', 'Arrastra para girarlo'), titulo = nodo('h2', '', 'Hoja de inscripción'), nombres = nodo('div', 'nombres'), partes = nodo('div', 'partes'), lista = nodo('div', 'lista'), falta = nodo('p', 'falta'), pie = nodo('div', 'pie');
  const campo = (et, n, ayuda) => { const l = nodo('label'), i = nodo('input'); Object.assign(i, { type: 'text', maxLength: n, autocomplete: 'off', spellcheck: false, autocapitalize: 'words', enterKeyHint: 'done' }); l.append(nodo('span', '', et), i); i.placeholder = ayuda; i.addEventListener('input', () => { const v = limpio(i.value, n); if (v !== i.value) i.value = v; }); nombres.append(l); return i; };
  const nom = campo('Nombre', 16, 'Cómo te llaman'), ape = campo('Apellidos', 24, 'Si quieres'), azar = nodo('button', 'azar', 'Al azar'), dejar = nodo('button', 'dejar', 'Dejarlo como estaba'), listo = nodo('button', 'listo', 'Firmar');
  for (const b of [azar, dejar]) b.type = 'button'; listo.type = 'submit'; falta.setAttribute('role', 'alert'); partes.setAttribute('role', 'tablist'); pie.append(azar, dejar, listo); ver.append(sitio, pista); hoja.append(titulo, nombres, partes, lista, falta, pie); caja.replaceChildren(ver, hoja); hoja.noValidate = true;
  let a = null, antes = null, parte = 0, actor = null, fin = null, giro = 0, quiere = 0, cambia = 0, reloj = 0, dice = '';
  const leer = () => { a.nombre = limpio(nom.value).trim(); a.apellidos = limpio(ape.value, 24).trim(); };
  const vestir = () => { cambia = cambia || requestAnimationFrame(() => { cambia = 0; if (a) vestirYo(a); }); }; // varios cambios seguidos, una sola malla
  function encuadrar() { actor = bustos.poner(sitio, 'tu', 'normal', FONDO, false, PLANO[APARTADOS[parte].id], true); }
  function saluda(gesto) { actor.actua(gesto, PLANO[APARTADOS[parte].id] === 'cuerpo' && gesto === 'normal' ? 'caderas' : null); reloj = 1.5; }
  function pintar() {
    [...partes.children].forEach((b, k) => b.setAttribute('aria-selected', k === parte));
    lista.replaceChildren(...Object.entries(APARTADOS[parte].campos).map(([id, C]) => {
      const f = nodo('fieldset', C.tono ? 'tonos' : ''), t = nodo('legend', '', C.nombre), fila = nodo('div'); fila.append(...Object.entries(C.de).map(([k, d]) => {
        const b = nodo('button', '', C.tono ? undefined : d.nombre); b.type = 'button'; b.setAttribute('aria-pressed', a[id] === k); if (C.tono) { b.setAttribute('aria-label', d.nombre); b.title = d.nombre; if (d.c) b.style.background = d.c; else b.className = 'nada'; }
        b.onclick = () => { if (a[id] === k) return; a[id] = k; for (const o of fila.children) o.setAttribute('aria-pressed', o === b); alSonar('pasa'); vestir(); if (id === 'altura' || id === 'figura' || C.tono) return; saluda({ labios: 'burla', mirada: 'risa', cejas: 'furia', marca: 'serio' }[id] || 'normal'); }; return b;
      })); f.append(t, fila); return f;
    })); lista.scrollTop = 0;
  }
  partes.append(...APARTADOS.map((p, k) => { const b = nodo('button', '', p.nombre); b.type = 'button'; b.setAttribute('role', 'tab'); b.onclick = () => { parte = k; alSonar('pasa'); encuadrar(); pintar(); b.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); }; return b; }));
  azar.onclick = () => { leer(); a = alAzar(a); alSonar('si'); vestir(); pintar(); saluda('risa'); };
  const cerrar = q => { bustos.poner(sitio, null); caja.hidden = true; document.activeElement?.blur(); document.body.classList.remove('editando'); const f = fin; fin = null; a = null; f?.(q); };
  dejar.onclick = () => { vestirYo(antes); alSonar('sale'); cerrar(null); };
  hoja.addEventListener('submit', e => { e.preventDefault(); if (!a) return; leer(); if (!a.nombre) { falta.textContent = 'Escribe tu nombre para firmar la hoja.'; alSonar('no'); nom.focus(); return; } vestirYo(a); alSonar('si'); cerrar(revisarAspecto(a)); });
  for (const t of ['keydown', 'keyup']) caja.addEventListener(t, e => { e.stopPropagation(); if (t === 'keydown' && e.key === 'Escape' && !dejar.hidden) dejar.click(); });
  let x0 = null; ver.addEventListener('pointerdown', e => { x0 = e.clientX; ver.setPointerCapture(e.pointerId); }); ver.addEventListener('pointermove', e => { if (x0 === null) return; quiere += (e.clientX - x0) * .012; x0 = e.clientX; pista.hidden = true; }); for (const t of ['pointerup', 'pointercancel']) ver.addEventListener(t, () => { x0 = null; });
  return {
    get abierto() { return !!a; },
    /** Abre la hoja con el aspecto que se le dé. primera: hay que firmarla sí o sí. Devuelve una promesa con el aspecto nuevo, o null */
    abrir(aspecto, primera = false) { antes = revisarAspecto(aspecto); a = { ...antes }; nom.value = a.nombre; ape.value = a.apellidos; falta.textContent = ''; dejar.hidden = primera; parte = 0; quiere = giro = 0; vestirYo(a); caja.hidden = false; document.body.classList.add('editando'); encuadrar(); actor.raiz.rotation.y = 0; saluda('risa'); pintar(); return new Promise(si => { fin = si; }); },
    dejar() { if (!dejar.hidden) dejar.click(); },
    paso(dt) { if (!actor) return; const q = actor.lista === false ? 'Vistiendo a tu personaje…' : 'Arrastra para girarlo'; if (dice !== q) pista.textContent = dice = q; giro += (quiere - giro) * (1 - Math.exp(-dt * 12)); actor.raiz.rotation.y = giro; if (reloj > 0 && (reloj -= dt) <= 0) actor.actua('normal', PLANO[APARTADOS[parte].id] === 'cuerpo' ? 'caderas' : null); },
  };
}
