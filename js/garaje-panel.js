// Panel del garaje: elige coche y cambia chapa, vinilo, llantas, luces, piezas y puesta a punto. Todo se ve al momento.
import { COCHES } from './fisica.js';
import { ACABADOS, ALAS, alAzar, ALTURAS, BAJOS, CAIDAS, CAPOS, COLORES, CON_ALA, deSerie, esDeSerie, limpiarPlaca, LLANTAS, LUNAS, MANDOS, NEONES, PINZAS, PLACA, revisarEstilo, TALLAS, TINTES, TOPE, VINILOS } from './garaje.js';

// Desde dónde se mira el coche en cada apartado. a: ángulo desde el morro; h: altura; d: distancia
const VISTAS = { tres: { a: .62, h: 1.15, d: 6.4 }, lado: { a: 1.3, h: 1.0, d: 6.9 }, rueda: { a: .95, h: .75, d: 6 }, cola: { a: 2.45, h: 1.25, d: 6.2 }, capo: { a: .42, h: 2.0, d: 5.4 }, ala: { a: 2.6, h: 1.75, d: 5.6 }, bajo: { a: .95, h: .62, d: 6 }, placa: { a: 2.95, h: .95, d: 5 } };
const nombres = o => Object.fromEntries(Object.entries(o).map(([k, d]) => [k, d.nombre])), chapas = o => Object.fromEntries(Object.entries(o).map(([k, d]) => [k, typeof d === 'string' || d === null ? d : d.base || d.color]));
const LUZ = { no: 'Sin luz', fuego: 'Fuego', ascua: 'Ascua', sol: 'Sol', ambar: 'Ámbar', lima: 'Lima', menta: 'Menta', agua: 'Agua', cielo: 'Cielo', indigo: 'Índigo', violeta: 'Violeta', rosa: 'Rosa', luna: 'Luna' };
// [clave, título, tipo, datos, vista, cuándo se enseña]
const APARTADOS = {
  Chapa: ['tres', ['color', 'Color', 'muestra', COLORES], ['acabado', 'Acabado', 'texto', ACABADOS]],
  Vinilo: ['lado', ['vinilo', 'Dibujo', 'texto', VINILOS], ['va', 'Color principal', 'muestra', COLORES, null, e => e.vinilo !== 'liso'], ['vb', 'Segundo color', 'muestra', COLORES, null, e => e.vinilo !== 'liso']],
  Ruedas: ['rueda', ['llanta', 'Llanta', 'texto', LLANTAS], ['tinte', 'Color de la llanta', 'muestra', TINTES], ['talla', 'Tamaño', 'texto', TALLAS], ['pinza', 'Pinza de freno', 'muestra', PINZAS]],
  Luces: ['cola', ['neon', 'Luz bajo el chasis', 'muestra', NEONES], ['lunas', 'Lunas', 'texto', LUNAS]],
  Piezas: ['capo', ['capo', 'Capó', 'texto', CAPOS, 'capo'], ['ala', 'Alerón', 'texto', ALAS, 'ala'], ['bajos', 'Bajos', 'texto', BAJOS, 'bajo'], ['placa', 'Matrícula', 'placa', null, 'placa']],
  Ajuste: ['rueda', ['altura', 'Altura', 'texto', ALTURAS], ['caida', 'Caída de las ruedas', 'texto', CAIDAS], ['puesta', 'Puesta a punto', 'mandos', MANDOS]],
};
const el = (et, clase, txt) => { const n = document.createElement(et); if (clase) n.className = clase; if (txt !== undefined) n.textContent = txt; return n; };

/** estado(): { id, garaje }. alElegir(id): otro coche. alCambiar(): el estilo ha cambiado. alMirar(vista): mueve la cámara */
export function crearPanelGaraje(caja, { estado, alElegir, alCambiar, alMirar }) {
  let parte = 'Chapa'; const ids = Object.keys(COCHES);
  const cab = el('div', 'coche'), menos = el('button', 'flecha', '‹'), mas = el('button', 'flecha', '›'), rotulo = el('div', 'rotulo'), nombre = el('h2'), tipo = el('p', 'nota ver'), partes = el('div', 'fila partes'), cuerpo = el('div', 'cuerpo'), pie = el('div', 'fila pie'), azar = el('button', '', 'Al azar'), serie = el('button', '', 'Como de serie');
  for (const b of [menos, mas, azar, serie]) b.type = 'button'; menos.setAttribute('aria-label', 'Coche anterior'); mas.setAttribute('aria-label', 'Coche siguiente'); rotulo.append(nombre, tipo); cab.append(menos, rotulo, mas); pie.append(azar, serie); caja.replaceChildren(cab, partes, cuerpo, pie);
  for (const k of Object.keys(APARTADOS)) { const b = el('button', '', k); b.type = 'button'; b.onclick = () => { parte = k; pintar(); alMirar(VISTAS[APARTADOS[k][0]], k); }; partes.append(b); }
  const mover = d => { const { id } = estado(); alElegir(ids[(ids.indexOf(id) + d + ids.length) % ids.length]); pintar(); }; menos.onclick = () => mover(-1); mas.onclick = () => mover(1);
  const estilo = () => { const { id, garaje } = estado(); return garaje[id]; }, poner = e => { const { id, garaje } = estado(); const antes = garaje[id], q = garaje[id] = revisarEstilo(id, e); alCambiar(Object.keys(q).some(k => k !== 'puesta' && q[k] !== antes[k])); };
  azar.onclick = () => { poner(alAzar(estado().id, estilo())); pintar(); };
  serie.onclick = () => { const e = estilo(); poner({ ...deSerie(estado().id), placa: e.placa, puesta: e.puesta }); pintar(); };
  const alDia = () => { serie.disabled = esDeSerie(estado().id, { ...estilo(), placa: '', puesta: null }); };

  function grupo([clave, titulo, clase, datos, vista, cuando]) {
    const e = estilo(), f = el('fieldset'), le = el('legend', '', titulo); f.append(le); f.hidden = !!cuando && !cuando(e); f.dataset.clave = clave;
    if (clase === 'mandos') {
      for (const [k, d] of Object.entries(datos)) {
        const l = el('label', 'mando'), i = el('input'), t = el('span', 'extremos'); Object.assign(i, { type: 'range', min: -TOPE, max: TOPE, step: 1, value: e.puesta[k] }); i.setAttribute('aria-label', `${d.nombre}: de «${d.menos}» a «${d.mas}»`); t.append(el('span', '', d.menos), el('b', '', d.nombre), el('span', '', d.mas)); l.append(t, i);
        i.oninput = () => { const q = estilo(); poner({ ...q, puesta: { ...q.puesta, [k]: +i.value } }); }; f.append(l);
      }
      return f;
    }
    if (clase === 'placa') {
      const i = el('input', 'placa'); Object.assign(i, { type: 'text', value: e.placa, maxLength: PLACA, placeholder: 'De serie', autocomplete: 'off', spellcheck: false, enterKeyHint: 'done' }); i.setAttribute('aria-label', 'Matrícula'); i.onfocus = () => alMirar(VISTAS[vista], parte);
      i.oninput = () => { const v = limpiarPlaca(i.value); if (v !== i.value) i.value = v; poner({ ...estilo(), placa: v }); alDia(); }; i.onkeydown = q => { q.stopPropagation(); if (q.key === 'Enter') i.blur(); }; f.append(i); return f;
    }
    const caj = el('div', clase === 'muestra' ? 'muestras' : 'fila'), dicho = el('span', 'elegido'), textos = clase === 'muestra' ? chapas(datos) : nombres(datos), como = k => datos[k]?.nombre || (datos === NEONES ? LUZ[k] : k[0].toUpperCase() + k.slice(1)); if (clase === 'muestra') le.append(dicho); const decir = k => { dicho.textContent = como(k); }; decir(e[clave]);
    for (const [k, v] of Object.entries(textos)) {
      if (clave === 'ala' && k === 'sin' && !CON_ALA.includes(estado().id)) continue;
      const l = el('label'), i = el('input'), s = el('span', '', clase === 'muestra' ? undefined : v); Object.assign(i, { type: 'radio', name: 'g-' + clave, value: k, checked: e[clave] === k }); if (clase === 'muestra') { i.setAttribute('aria-label', como(k)); if (v) s.style.setProperty('--c', v); else s.className = 'nada'; } l.append(i, s); caj.append(l);
    }
    caj.onchange = q => { poner({ ...estilo(), [clave]: q.target.value }); decir(q.target.value); if (vista) alMirar(VISTAS[vista], parte); for (const o of cuerpo.children) { const g = APARTADOS[parte].find(x => x[0] === o.dataset.clave); if (g?.[5]) o.hidden = !g[5](estilo()); } alDia(); };
    f.append(caj); return f;
  }
  function pintar() {
    const { id } = estado(), C = COCHES[id]; nombre.textContent = C.nombre; tipo.textContent = C.tipo; for (const b of partes.children) b.setAttribute('aria-pressed', b.textContent === parte);
    const y = cuerpo.dataset.de === parte ? caja.parentElement.scrollTop : 0; cuerpo.dataset.de = parte; cuerpo.replaceChildren(...APARTADOS[parte].slice(1).map(grupo)); caja.parentElement.scrollTop = y; alDia();
  }
  return { mostrar() { pintar(); alMirar(VISTAS[APARTADOS[parte][0]], parte); } };
}
