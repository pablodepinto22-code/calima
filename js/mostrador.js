// Elegir con los mandos del coche, sin menús: el volante pasa opciones, el gas acepta, el turbo cambia de apartado y el freno sale.
// También se puede tocar. Lo usan las tiendas, la radio, el ferri y la pausa.
const nodo = (et, clase, txt) => { const n = document.createElement(et); if (clase) n.className = clase; if (txt !== undefined) n.textContent = txt; return n; };
const fotos = new Map();
/** La foto de una pieza del taller. En el archivo suelto sale de dentro del propio HTML */
export function fotoPieza(id) { const n = nodo('img', 'foto-pieza'), r = `componentes/${id}.webp`; n.alt = ''; n.decoding = 'async'; if (!globalThis.calimaRecurso) n.src = 'recursos/' + r; else { if (!fotos.has(id)) fotos.set(id, Promise.resolve(globalThis.calimaRecurso(r)).then(q => q.blob()).then(b => URL.createObjectURL(b))); fotos.get(id).then(u => { n.src = u; }); } return n; }
const AGUANTA = .42, REPITE = .30, PRIMERA = .46; // segundos con el gas o el freno para que cuente, y entre un paso y otro con el volante girado

/** Lee los mandos y dice qué quiere quien conduce: 'antes', 'despues', 'apartado', 'acepta' o 'sale'. Sin pantalla */
export function crearVolante() {
  let gira = 0, espera = 0, gas = -1, freno = -1, turbo = true; // hay que soltar lo que ya venía pulsado
  return {
    get carga() { return Math.max(0, gas) / AGUANTA; }, get salida() { return Math.max(0, freno) / AGUANTA; },
    olvidar() { gira = 0; gas = freno = -1; turbo = true; },
    paso(dt, m) {
      const g = Math.abs(m.giro || 0) > .45 ? Math.sign(m.giro) : 0; let q = '';
      if (g !== gira) { gira = g; espera = PRIMERA; if (g) q = g < 0 ? 'antes' : 'despues'; } else if (g && (espera -= dt) <= 0) { espera = REPITE; q = g < 0 ? 'antes' : 'despues'; }
      const t = !!m.nitro; if (t && !turbo) q = 'apartado'; turbo = t;
      if (m.freno > .5) { if (freno >= 0 && (freno += dt) >= AGUANTA) { freno = -1; return 'sale'; } } else freno = 0;
      if (m.gas > .5 && !t && !(m.freno > .5)) { if (gas >= 0 && (gas += dt) >= AGUANTA) { gas = -1; return 'acepta'; } } else if (!(m.gas > .5)) gas = 0;
      return q;
    },
  };
}

export function crearMostrador(caja, { alSonar = () => {}, alCerrar = () => {}, alPintar = () => {} } = {}) {
  const V = crearVolante(), cab = nodo('p', 'donde'), partes = nodo('div', 'apartados'), fila = nodo('div', 'rueda'), antes = nodo('button', 'paso', '‹'), mas = nodo('button', 'paso', '›'), otra1 = nodo('button', 'vecina'), otra2 = nodo('button', 'vecina'), hoy = nodo('button', 'actual'), nota = nodo('p', 'dicho'), sale = nodo('button', 'sale', 'Salir'), extra = nodo('div', 'extra');
  for (const b of [antes, mas, otra1, otra2, hoy, sale]) b.type = 'button'; antes.setAttribute('aria-label', 'Opción anterior'); mas.setAttribute('aria-label', 'Opción siguiente'); fila.append(antes, otra1, hoy, otra2, mas); caja.replaceChildren(cab, partes, fila, extra, nota, sale); nota.setAttribute('role', 'status');
  let D = null, k = 0, i = 0, puesto = '';
  // Apartado: { nombre, opciones: [{ id, nombre, color, precio, nota, hecho }], actual, alMirar(o), alAceptar(o), extra }
  const A = () => D.partes[k], O = () => A().opciones[i];
  const mirar = () => { A().alMirar?.(O()); pintar(); };
  function mover(d) { const n = A().opciones.length; if (n < 2) return; i = (i + d + n) % n; alSonar('pasa'); mirar(); }
  function apartado(n) { if (n === k && D.partes.length < 2) return; A().alDejar?.(); k = (n + D.partes.length) % D.partes.length; i = Math.max(0, A().opciones.findIndex(o => o.id === A().actual)); alSonar('pasa'); mirar(); }
  function aceptar() { if (!D) return; /* dos toques seguidos */ const o = O(); if (!o || o.no) { alSonar('no'); return; } const q = A().alAceptar?.(o); alSonar(q === false ? 'no' : 'si'); if (D && q !== 'fuera') { rehacer(); } }
  function rehacer() { const id = O()?.id, parte = A().nombre; D.partes = D.hacer(); const n = D.partes.findIndex(p => p.nombre === parte); /* si ese apartado ya no está, se ha entrado o salido de una parte del taller */ k = n >= 0 ? n : Math.max(0, D.partes.findIndex(p => p.primero)); i = Math.max(0, A().opciones.findIndex(o => o.id === (n >= 0 ? id : A().actual))); n >= 0 ? pintar() : mirar(); }
  function salir() { if (!D) return; A().alDejar?.(); const d = D; D = null; caja.hidden = true; document.body.classList.remove('eligiendo'); alSonar('sale'); d.alSalir?.(); alCerrar(); }
  const cara = (n, o, corta) => { n.replaceChildren(); n.disabled = !o; n.style.visibility = o ? '' : 'hidden'; if (!o) return; if (o.color !== undefined) { const c = nodo('i', o.color ? 'tono' : 'tono nada'); if (o.color) c.style.background = o.color; n.append(c); } if (o.dibujo) { const c = nodo('i', 'dibujo'); c.innerHTML = o.dibujo; n.append(c); } n.append(nodo('b', '', o.nombre)); if (!corta && o.clase) { const c = nodo('small', 'clase-coche', o.clase.nombre); c.style.setProperty('--c', o.clase.color); n.append(c); } if (!corta && o.precio !== undefined && o.precio !== '') n.append(nodo('em', o.no ? 'falta' : '', o.precio)); };
  function pintar() {
    const P = A(), n = P.opciones.length; cab.textContent = D.titulo; cab.style.setProperty('--c', D.color || '#ffc92e'); if (partes.childElementCount !== D.partes.length || puesto !== D.titulo) { puesto = D.titulo; partes.replaceChildren(...D.partes.map((p, j) => { const b = nodo('button', '', p.nombre); b.type = 'button'; b.onclick = () => apartado(j); return b; })); } partes.hidden = D.partes.length < 2; caja.classList.toggle('con-partes', !partes.hidden); [...partes.children].forEach((b, j) => { b.textContent = D.partes[j].nombre; b.setAttribute('aria-pressed', j === k); if (j === k) b.scrollIntoView?.({ block: 'nearest', inline: 'center' }); });
    cara(hoy, O()); cara(otra1, n > 2 || (n === 2 && i === 1) ? P.opciones[(i - 1 + n) % n] : null, true); cara(otra2, n > 2 || (n === 2 && i === 0) ? P.opciones[(i + 1) % n] : null, true); antes.disabled = mas.disabled = n < 2; hoy.classList.toggle('hecho', !!O()?.hecho); extra.replaceChildren(...(O()?.extra ? [O().extra] : P.extra ? [P.extra] : [])); nota.textContent = O()?.nota || P.nota || ''; alPintar({ acepta: O()?.no ? '' : O()?.verbo || P.verbo || 'Poner', partes: D.partes.length > 1 });
  }
  antes.onclick = otra1.onclick = () => mover(-1); mas.onclick = otra2.onclick = () => mover(1); hoy.onclick = aceptar; sale.onclick = salir;
  return {
    /** A qué altura cae el centro de lo que deja libre: 0, el medio de la pantalla; 1, arriba */
    hueco() { return Math.min(.52, Math.max(.12, 1 - (cab.offsetHeight ? cab : partes).getBoundingClientRect().top / innerHeight - .06)); },
    /** hacer(): los apartados, tal y como están ahora */
    abrir({ titulo, color, hacer, alSalir, parte = null, salida = 'Salir' }) { D = { titulo, color, hacer, alSalir, partes: hacer() }; puesto = ''; sale.textContent = salida; k = Math.max(0, D.partes.findIndex(p => p.nombre === parte)); i = Math.max(0, A().opciones.findIndex(o => o.id === A().actual)); V.olvidar(); caja.hidden = false; document.body.classList.add('eligiendo'); mirar(); },
    get abierto() { return !!D; }, salir,
    /** Se cierra sin avisar a nadie: lo usa quien cambia de escenario */
    cerrar() { if (!D) return; A().alDejar?.(); D = null; caja.hidden = true; document.body.classList.remove('eligiendo'); }, rehacer: () => D && rehacer(),
    paso(dt, m) { if (!D) return; const q = V.paso(dt, m); if (q === 'antes') mover(-1); else if (q === 'despues') mover(1); else if (q === 'apartado') apartado(k + 1); else if (q === 'acepta') aceptar(); else if (q === 'sale') salir(); if (D) { hoy.style.setProperty('--f', V.carga.toFixed(2)); sale.style.setProperty('--f', V.salida.toFixed(2)); } },
  };
}
