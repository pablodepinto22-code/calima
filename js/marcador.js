// Marcador provisional de la partida. La interfaz definitiva llegará en la siguiente fase.
const $ = s => document.querySelector(s);
export const tiempo = s => { const c = Math.max(0, Math.floor(s * 100)); return `${Math.floor(c / 6000)}:${String(Math.floor(c / 100) % 60).padStart(2, '0')}.${String(c % 100).padStart(2, '0')}`; };
export const miles = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

// Dibujo del circuito para el marcador y el menú: contorno de la carretera y recuadro que lo contiene
export function plano(t, margen = 90) {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, d = '';
  for (let i = 0; i < t.n; i++) { x0 = Math.min(x0, t.x[i]); x1 = Math.max(x1, t.x[i]); z0 = Math.min(z0, t.z[i]); z1 = Math.max(z1, t.z[i]); }
  for (let i = 0; i < t.n; i += 8) d += `${i ? 'L' : 'M'}${t.x[i].toFixed(0)} ${t.z[i].toFixed(0)}`;
  const atajos = t.atajos.map(a => { let v = ''; for (let i = 0; i < a.n; i += 6) v += `${i ? 'L' : 'M'}${a.x[i].toFixed(0)} ${a.z[i].toFixed(0)}`; return v; }).join('');
  return { atajos, caja: `${x0 - margen} ${z0 - margen} ${x1 - x0 + 2 * margen} ${z1 - z0 + 2 * margen}`, d: d + 'Z' };
}

export function crearMarcador() {
  const el = Object.fromEntries(['puesto', 'total', 'vuelta', 'crono', 'vel', 'marcha', 'rpm', 'nitro', 'puntos', 'cadena', 'aviso', 'plano', 'cajaPuesto', 'cajaVuelta', 'cajaPuntos', 'cuenta'].map(k => [k, $('#' + k)]));
  const turbo = $('#pedales .turbo'), previo = {}; const texto = (k, v) => { if (previo[k] !== v) { previo[k] = v; el[k].textContent = v; } };
  let puntos = [], fin = 0, g = null;
  return {
    preparar(e) {
      const P = plano(e.t); el.plano.setAttribute('viewBox', P.caja); el.plano.innerHTML = `<path class="borde" d="${P.d}"/><path class="atajo" d="${P.atajos}"/><path class="via" d="${P.d}"/><g></g>`; g = el.plano.querySelector('g');
      el.cajaPuesto.hidden = el.cajaVuelta.hidden = e.modo !== 'circuito'; el.cajaPuntos.hidden = e.modo === 'circuito'; el.total.textContent = e.coches.length; el.aviso.textContent = ''; el.cuenta.textContent = '';
      g.innerHTML = e.coches.map(c => `<circle r="${c.esJugador ? 42 : 27}" class="${c.esJugador ? 'yo' : ''}"/>`).join(''); puntos = [...g.children];
      e.coches.forEach((c, i) => c.esJugador && g.append(puntos[i]));
    },
    avisar(txt, clase = '', ms = 1700) { el.aviso.textContent = txt; el.aviso.className = 'aviso ver ' + clase; clearTimeout(fin); fin = setTimeout(() => el.aviso.classList.remove('ver'), ms); },
    cuenta(txt) { el.cuenta.textContent = txt; el.cuenta.classList.remove('late'); void el.cuenta.offsetWidth; if (txt) el.cuenta.classList.add('late'); },
    pintar(e) {
      const c = e.jugador, D = e.derrape;
      texto('vel', String(Math.round(c.vel * 3.6))); texto('marcha', e.estado === 'cuenta' ? 'N' : c.vF < -.5 ? 'R' : String(c.marcha)); texto('puesto', String(c.puesto)); texto('crono', tiempo(c.tiempoFin || e.tiempo));
      texto('vuelta', `${Math.min(Math.max(0, c.vuelta) + 1, e.vueltas)}/${e.vueltas}`); texto('puntos', miles(D.total));
      const cad = D.cadena > 40 ? `+${miles(D.cadena)}${D.mult > 1 ? '  ×' + D.mult : ''}` : ''; if (previo.cadena !== cad) { texto('cadena', cad); el.cadena.classList.toggle('ver', !!cad); }
      el.rpm.style.transform = `scaleX(${Math.min(1, c.rpm / 8200).toFixed(3)})`; el.rpm.classList.toggle('corte', c.rpm > 7500); el.nitro.style.transform = `scaleX(${c.nitro.toFixed(3)})`; turbo.style.setProperty('--n', c.nitro.toFixed(2));
      e.coches.forEach((o, i) => { puntos[i].setAttribute('cx', o.x.toFixed(0)); puntos[i].setAttribute('cy', o.z.toFixed(0)); });
    },
  };
}
