// Menú de pausa claro y organizado por pestañas: acciones directas, controles, pantalla/sonido y partida/ayuda.
import { svg as icono } from './iconos.js';
const nodo = (et, clase, txt) => {
  const n = document.createElement(et);
  if (clase) n.className = clase;
  if (txt !== undefined) n.textContent = txt;
  return n;
};

export function crearPausa(caja, { alSonar = () => {} } = {}) {
  const tarjeta = nodo('div', 'pausa-caja');
  const cab = nodo('header', 'pausa-cab');
  const titulos = nodo('div', 'pausa-titulos');
  const h2 = nodo('h2');
  const sub = nodo('p', 'pausa-sub');
  const cerrarBtn = nodo('button', 'pausa-reanudar', 'Reanudar');
  cerrarBtn.type = 'button';
  titulos.append(h2, sub);
  cab.append(titulos, cerrarBtn);

  const barra = nodo('div', 'pausa-tabs');
  barra.setAttribute('role', 'tablist');
  const cuerpo = nodo('div', 'pausa-cuerpo');
  tarjeta.append(cab, barra, cuerpo);
  caja.replaceChildren(tarjeta);

  let D = null, activa = 0;

  function pintarTabs(tabs) {
    barra.replaceChildren(...tabs.map((t, i) => {
      const b = nodo('button', 'pausa-tab', t.nombre);
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(i === activa));
      b.onclick = () => {
        if (activa === i) return;
        activa = i;
        alSonar('pasa');
        pintar();
      };
      return b;
    }));
  }

  function bloqueAcciones(bloque) {
    const sec = nodo('section', 'pausa-sec');
    if (bloque.titulo) sec.append(nodo('h3', 'pausa-h3', bloque.titulo));
    const rej = nodo('div', 'pausa-grid');
    for (const a of bloque.items) {
      const b = nodo('button', 'pausa-accion');
      b.type = 'button';
      if (a.primario) b.classList.add('primario');
      if (a.peligro) b.classList.add('peligro');
      if (a.hecho) b.classList.add('hecho');
      const fila = nodo('span', 'pausa-linea');
      fila.append(nodo('b', '', a.nombre));
      if (a.estado) fila.append(nodo('em', '', a.estado));
      b.append(fila);
      if (a.nota) b.append(nodo('small', '', a.nota));
      b.onclick = () => {
        const res = a.alElegir?.();
        alSonar(res === false ? 'no' : 'si');
        if (D && res !== 'fuera') rehacer();
      };
      rej.append(b);
    }
    sec.append(rej);
    return sec;
  }

  function bloqueAjustes(bloque) {
    const sec = nodo('section', 'pausa-sec');
    if (bloque.titulo) sec.append(nodo('h3', 'pausa-h3', bloque.titulo));
    const lista = nodo('div', 'pausa-ajustes');
    for (const s of bloque.items) {
      const fila = nodo('div', 'pausa-fila');
      if (s.atenuado) fila.classList.add('atenuado');
      const info = nodo('div', 'pausa-info');
      info.append(nodo('b', '', s.nombre));
      const elegida = s.opciones.find(o => o.id === s.actual);
      const desc = elegida?.texto || s.nota || '';
      if (desc) info.append(nodo('small', '', desc));
      const grupo = nodo('div', 'pausa-pills');
      for (const o of s.opciones) {
        const b = nodo('button', 'pausa-pill', o.nombre);
        b.type = 'button';
        b.setAttribute('aria-pressed', String(o.id === s.actual));
        b.onclick = () => {
          if (o.id === s.actual) return;
          const res = s.alElegir?.(o.id);
          alSonar(res === false ? 'no' : 'si');
          if (D && res !== 'fuera') rehacer();
        };
        grupo.append(b);
      }
      fila.append(info, grupo);
      lista.append(fila);
    }
    sec.append(lista);
    return sec;
  }

  function bloqueGuia(bloque) {
    const sec = nodo('section', 'pausa-sec');
    if (bloque.titulo) sec.append(nodo('h3', 'pausa-h3', bloque.titulo));
    const lista = nodo('div', 'pausa-guia');
    for (const g of bloque.items) {
      const card = nodo('article', 'pausa-tip');
      card.append(nodo('b', '', g.nombre), nodo('p', '', g.nota));
      lista.append(card);
    }
    sec.append(lista);
    return sec;
  }

  function bloqueIconos(bloque) {
    const sec = nodo('section', 'pausa-sec');
    if (bloque.titulo) sec.append(nodo('h3', 'pausa-h3', bloque.titulo));
    const lista = nodo('div', 'guia-lista');
    for (const it of bloque.items) {
      const row = nodo('div', 'guia-item');
      const ic = nodo('i', 'guia-ico');
      ic.style.setProperty('--c', it.color);
      ic.innerHTML = icono(it.icono);
      const tx = nodo('div');
      tx.append(nodo('b', '', it.nombre), nodo('small', '', it.texto)); if (it.como) tx.append(nodo('small', 'como-se', it.como));
      row.append(ic, tx);
      lista.append(row);
    }
    sec.append(lista);
    return sec;
  }

  function pintar() {
    if (!D) return;
    const tabs = D.hacer();
    if (activa >= tabs.length) activa = 0;
    h2.textContent = D.titulo;
    sub.textContent = D.sub || '';
    sub.hidden = !D.sub;
    pintarTabs(tabs);
    const tab = tabs[activa];
    const scroll = cuerpo.scrollTop;
    cuerpo.replaceChildren(...tab.bloques.map(b =>
      b.tipo === 'acciones' ? bloqueAcciones(b)
      : b.tipo === 'ajustes' ? bloqueAjustes(b)
      : b.tipo === 'iconos' ? bloqueIconos(b)
      : bloqueGuia(b)
    ));
    cuerpo.scrollTop = scroll;
  }

  function rehacer() {
    if (!D) return;
    pintar();
  }

  function cerrar() {
    if (!D) return;
    D = null;
    caja.hidden = true;
    document.body.classList.remove('pausado');
  }

  function salir() {
    if (!D) return;
    const fin = D.alSalir;
    cerrar();
    alSonar('sale');
    fin?.();
  }

  cerrarBtn.onclick = salir;
  caja.addEventListener('pointerdown', e => { if (e.target === caja) salir(); });

  return {
    get abierto() { return !!D; },
    abrir({ titulo, sub: s = '', hacer, alSalir }) {
      D = { titulo, sub: s, hacer, alSalir };
      activa = 0;
      caja.hidden = false;
      document.body.classList.add('pausado');
      pintar();
      cuerpo.scrollTop = 0;
      alSonar('pasa');
    },
    rehacer,
    cerrar,
    salir,
  };
}
