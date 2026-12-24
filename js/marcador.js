// Marcador provisional de la partida. La interfaz definitiva llegará en la siguiente fase.
import { crearMinimapa } from './minimapa.js';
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
  const el = Object.fromEntries(['puesto', 'total', 'vuelta', 'crono', 'vel', 'marcha', 'rpm', 'nitro', 'puntos', 'cadena', 'aviso', 'plano', 'cajaPuesto', 'cajaVuelta', 'cajaPuntos', 'cajaCorte', 'corte', 'hilo', 'hiloNudo', 'hiloRival', 'socio', 'cuenta', 'cajaBarrio', 'barrio', 'cajaBolsa', 'bolsa', 'cajaFalta', 'falta', 'invita', 'dano', 'cajaTramo', 'tramo', 'tramoQue'].map(k => [k, $('#' + k)]));
  const turbo = $('#pedales .turbo'), previo = {}; const texto = (k, v) => { if (previo[k] !== v) { previo[k] = v; el[k].textContent = v; } };
  const zonas = [...el.dano.querySelectorAll('[data-zona]')], TONO = z => z < .04 ? 'rgba(255,244,226,.55)' : z < .3 ? '#ffd166' : z < .65 ? '#ff8a3c' : '#ff4a5f';
  const mini = crearMinimapa(el.plano), socio = $('#pedales .equipo'); let fin = 0, cada = 0, junto = null;
  return {
    preparar(e) {
      mini.preparar(e); const M = e.modo, libre = M === 'paseo'; el.cajaBarrio.hidden = el.cajaBolsa.hidden = !libre; el.cajaFalta.hidden = true; el.invita.hidden = true; $('#crono').parentElement.hidden = libre; el.cajaPuesto.hidden = !['circuito', 'eliminacion', 'travesia', 'radares', 'tropel'].includes(M); el.cajaVuelta.hidden = M !== 'circuito'; el.cajaTramo.hidden = !['travesia', 'radares', 'puertas', 'tropel', 'caza'].includes(M); texto('tramoQue', { travesia: 'Faltan', tropel: 'Faltan', caza: 'Te lleva', radares: 'Radares', puertas: 'Te quedan' }[M] || ''); el.cajaTramo.classList.toggle('corte', M === 'puertas'); el.cajaPuntos.hidden = M !== 'libre'; el.cajaCorte.hidden = M !== 'eliminacion'; el.hilo.hidden = M !== 'duelo';
      el.socio.hidden = socio.hidden = !e.apoyo; if (e.apoyo) { el.socio.querySelector('b').textContent = e.apoyo.nombre; socio.querySelector('span').textContent = e.apoyo.nombre; } if (M === 'duelo') el.hiloRival.textContent = e.coches.find(c => !c.esJugador).nombre;
      for (const k of Object.keys(previo)) delete previo[k]; junto = null; cada = 19; previo.tramoQue = el.tramoQue.textContent; el.total.textContent = e.coches.length; el.aviso.textContent = ''; el.cuenta.textContent = '';
    },
    avisar(txt, clase = '', ms = 1700) { el.aviso.textContent = txt; el.aviso.className = 'aviso ver ' + clase; clearTimeout(fin); fin = setTimeout(() => el.aviso.classList.remove('ver'), ms); },
    dinero(n) { texto('bolsa', miles(n)); },
    cuenta(txt) { el.cuenta.textContent = txt; el.cuenta.classList.remove('late'); void el.cuenta.offsetWidth; if (txt) el.cuenta.classList.add('late'); },
    pintar(e) {
      const c = e.jugador, D = e.derrape;
      texto('vel', String(Math.round(c.vel * 3.6))); texto('marcha', e.estado === 'cuenta' ? 'N' : c.vF < -.5 ? 'R' : String(c.marcha)); texto('puesto', String(c.puesto)); texto('crono', tiempo(c.tiempoFin || e.tiempo));
      texto('vuelta', `${Math.min(Math.max(0, c.vuelta) + 1, e.vueltas)}/${e.vueltas}`); texto('puntos', miles(D.total));
      const cad = D.cadena > 40 ? `+${miles(D.cadena)}${D.mult > 1 ? '  ×' + D.mult : ''}` : ''; if (previo.cadena !== cad) { texto('cadena', cad); el.cadena.classList.toggle('ver', !!cad); }
      el.rpm.style.transform = `scaleX(${Math.min(1, c.rpm / 8200).toFixed(3)})`; el.rpm.classList.toggle('corte', c.rpm > 7500); el.nitro.style.transform = `scaleX(${c.nitro.toFixed(3)})`; turbo.style.setProperty('--n', c.nitro.toFixed(2)); if (previo.seco !== c.nitroSeco) { previo.seco = c.nitroSeco; turbo.classList.toggle('seco', c.nitroSeco); el.nitro.classList.toggle('seco', c.nitroSeco); }
      const Da = c.dano; if (previo.dano !== Da.version + '|' + (Da.roto > 0)) { previo.dano = Da.version + '|' + (Da.roto > 0); zonas.forEach((n, i) => { n.style.fill = TONO(Da.zonas[i]); }); el.dano.style.setProperty('--d', Da.total.toFixed(2)); el.dano.classList.toggle('grave', Da.total > .7 && !c.soloChapa); el.dano.setAttribute('aria-label', `Daños: ${Math.round(Da.total * 100)} %`); }
      if (e.modo === 'paseo') {
        if (!((cada = (cada + 1) % 20))) texto('barrio', e.barrio()); el.cajaFalta.hidden = !e.destino; if (e.destino) texto('falta', e.falta > 950 ? `${(e.falta / 1000).toFixed(1).replace('.', ',')} km` : `${Math.round(e.falta / 10) * 10} m`);
        const s = e.junto && c.vel < 45 ? e.junto : null; if (s !== junto) { junto = s; el.invita.hidden = !s; if (s) { el.invita.querySelector('b').textContent = s.nombre; el.invita.querySelector('span').textContent = s.accion; el.invita.style.setProperty('--c', s.color); } }
      }
      if (e.modo === 'eliminacion') { texto('corte', String(Math.max(0, Math.ceil(e.corte)))); el.cajaCorte.classList.toggle('urge', e.corte < 6 && c.puesto === e.coches.filter(o => !o.fuera).length); texto('total', String(e.coches.filter(o => !o.fuera).length)); }
      if (e.modo === 'caza' && e.presa !== undefined) { const f = Math.round(Math.abs(e.presa)); texto('tramoQue', e.presa < 0 ? 'Le sacas' : 'Te lleva'); texto('tramo', `${f} m`); }
      if (e.modo === 'travesia' || e.modo === 'tropel') { const f = Math.max(0, e.meta - c.recorrido); texto('tramo', f > 950 ? `${(f / 1000).toFixed(1).replace('.', ',')} km` : `${Math.round(f / 10) * 10} m`); }
      if (e.modo === 'radares') texto('tramo', `${Math.min(c.radar + (e.estado === 'fin' ? 0 : 1), e.radares.length)}/${e.radares.length}  ${miles(c.suma)}`);
      if (e.modo === 'puertas') { texto('tramo', Math.max(0, e.queda).toFixed(1).replace('.', ',')); el.cajaTramo.classList.toggle('urge', e.queda < 5 && e.estado === 'carrera'); }
      if (e.modo === 'duelo') el.hiloNudo.style.left = 50 + e.hilo * 50 + '%';
      if (e.apoyo) { const A = e.apoyo, f = A.activo > 0 ? A.activo / 8 : A.carga; el.socio.style.setProperty('--n', f.toFixed(2)); socio.style.setProperty('--n', f.toFixed(2)); for (const n of [el.socio, socio]) { n.classList.toggle('lista', !A.activo && A.carga >= 1); n.classList.toggle('trabaja', A.activo > 0); } }
      mini.pintar(e, e.alfa || 0);
    },
  };
}
