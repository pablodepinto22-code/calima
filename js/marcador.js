// Marcador de la partida: limpio, legible y sin bombardeo de avisos en pantalla.
import { crearMinimapa } from './minimapa.js';
import { VENTAJA } from './carrera.js';
import { GESTOS } from './lugares.js';
const $ = s => document.querySelector(s);
export const tiempo = s => { const c = Math.max(0, Math.floor(s * 100)); return `${Math.floor(c / 6000)}:${String(Math.floor(c / 100) % 60).padStart(2, '0')}.${String(c % 100).padStart(2, '0')}`; };
export const miles = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export function plano(t, margen = 90) {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, d = '';
  for (let i = 0; i < t.n; i++) { x0 = Math.min(x0, t.x[i]); x1 = Math.max(x1, t.x[i]); z0 = Math.min(z0, t.z[i]); z1 = Math.max(z1, t.z[i]); }
  for (let i = 0; i < t.n; i += 8) d += `${i ? 'L' : 'M'}${t.x[i].toFixed(0)} ${t.z[i].toFixed(0)}`;
  return { caja: `${x0 - margen} ${z0 - margen} ${x1 - x0 + 2 * margen} ${z1 - z0 + 2 * margen}`, d: d + 'Z' };
}

const CORTE = 7500, giroDe = v => -150 + 30.4 * Math.min(8.2, v / 1000);
function dibujarEsfera(svg) {
  const P = (a, r) => `${(60 + Math.sin(a / 57.2958) * r).toFixed(1)} ${(60 - Math.cos(a / 57.2958) * r).toFixed(1)}`, arco = (u, v, r) => `M${P(giroDe(u), r)}A${r} ${r} 0 ${v - u > 5900 ? 1 : 0} 1 ${P(giroDe(v), r)}`, W = 'http://www.w3.org/2000/svg';
  const pon = (que, dato, txt) => { const n = document.createElementNS(W, que); for (const k in dato) n.setAttribute(k, dato[k]); if (txt) n.textContent = txt; svg.append(n); }; let rayas = ''; for (let i = 0; i <= 32; i++) rayas += `M${P(giroDe(i * 250), 57)}L${P(giroDe(i * 250), i % 4 ? 54 : 50)}`;
  svg.replaceChildren(); pon('path', { class: 'aro', d: arco(0, CORTE, 57) }); pon('path', { class: 'rojo', d: arco(CORTE, 8200, 56) }); pon('path', { class: 'rayas', d: rayas }); for (let i = 0; i < 8; i++) { const [x, y] = P(giroDe(i * 1000), 43).split(' '); pon('text', { x, y }, String(i)); }
}

export function crearMarcador() {
  dibujarEsfera($('#esfera'));
  const el = Object.fromEntries(['puesto', 'total', 'vuelta', 'crono', 'vel', 'marcha', 'rpm', 'nitro', 'puntos', 'cadena', 'aviso', 'plano', 'cajaPuesto', 'cajaVuelta', 'cajaPuntos', 'cajaCorte', 'corte', 'hilo', 'hiloNudo', 'hiloRival', 'socio', 'cuenta', 'cajaBarrio', 'barrio', 'cajaRank', 'rankHud', 'cajaBolsa', 'bolsa', 'cajaFalta', 'falta', 'trato', 'guia', 'dano', 'cajaTramo', 'tramo', 'tramoQue', 'lance', 'retrovisor', 'sensorAtras', 'sensorTxt'].map(k => [k, $('#' + k)]));
  const espejo = el.retrovisor.querySelector('.espejo'), arcos = [...el.sensorAtras.querySelectorAll('.arcos i')];
  const rodaje = $('#rodaje');
  const turbo = $('#pedales .turbo'), previo = {}; const texto = (k, v) => { if (el[k] && previo[k] !== v) { previo[k] = v; el[k].textContent = v; } };
  const zonas = [...el.dano.querySelectorAll('[data-zona]')], TONO = z => z < .04 ? 'rgba(255,244,226,.55)' : z < .3 ? '#ffd166' : z < .65 ? '#ff8a3c' : '#ff4a5f';
  const mini = crearMinimapa(el.plano), socio = $('#pedales .equipo');
  let fin = 0, ultAviso = 0, ultTxt = '', cada = 0, junto = null, tMini = 0, tCifras = 1, hace = '';
  const tramoSensor = v => v >= .75 ? '3' : v >= .42 ? '2' : v >= .12 ? '1' : '0';

  const tono = bien => { if (previo.tono !== bien) { previo.tono = bien; el.cajaTramo.classList.toggle('bien', bien); el.cajaTramo.classList.toggle('mal', !bien); } };

  return {
    preparar(e) {
      rodaje.hidden = true; el.retrovisor.hidden = true; espejo.hidden = true; el.sensorAtras.hidden = true; document.body.classList.remove('con-retro');
      mini.preparar(e); const M = e.modo, libre = M === 'paseo';
      $('#botonGps').hidden = !libre;
      el.cajaBarrio.hidden = true;
      el.cajaBolsa.hidden = !libre;
      if (el.cajaRank) el.cajaRank.hidden = !libre;
      el.cajaFalta.hidden = true; el.trato.hidden = true; el.lance.hidden = true;
      $('#crono').parentElement.hidden = libre;
      el.cajaPuesto.hidden = !['circuito', 'eliminacion', 'travesia', 'radares', 'tropel'].includes(M);
      el.cajaVuelta.hidden = M !== 'circuito' && !(e.objetivo && e.vueltas > 1);
      el.cajaTramo.hidden = !['travesia', 'radares', 'puertas', 'tropel', 'caza'].includes(M) && !e.objetivo;
      texto('tramoQue', e.objetivo ? 'Diferencia' : { travesia: 'Faltan', tropel: 'Faltan', caza: e.papel === 'defiende' ? 'Le sacas' : 'Te lleva', radares: 'Radares', puertas: 'Te quedan' }[M] || '');
      el.cajaTramo.classList.toggle('corte', M === 'puertas'); el.cajaTramo.classList.remove('bien', 'mal');
      el.cajaPuntos.hidden = M !== 'libre';
      el.cajaCorte.hidden = M !== 'eliminacion';
      el.hilo.hidden = M !== 'duelo';
      el.socio.hidden = socio.hidden = !e.apoyo;
      if (e.apoyo) { el.socio.querySelector('b').textContent = e.apoyo.nombre; socio.querySelector('span').textContent = e.apoyo.nombre; }
      if (M === 'duelo') el.hiloRival.textContent = e.coches.find(c => !c.esJugador).nombre;
      for (const k of Object.keys(previo)) delete previo[k];
      junto = null; cada = 19; ultAviso = 0; ultTxt = '';
      previo.tramoQue = el.tramoQue.textContent; if (e.papel) texto('tramo', `${VENTAJA} m`); else if (e.objetivo) texto('tramo', '0,0 s');
      el.total.textContent = e.coches.length; el.aviso.textContent = ''; el.aviso.classList.remove('ver');
      el.cuenta.textContent = ''; el.dano.hidden = true;
    },
    /** Aviso limpio y limitado en frecuencia para que el HUD no se llene de mensajes */
    avisar(txt, clase = '', ms = 1400, urgente = false) {
      const ahora = performance.now();
      const esUrgente = urgente || clase === 'mal';
      if (!esUrgente && (ahora - ultAviso < 3500 || (txt === ultTxt && ahora - ultAviso < 7000))) return;
      ultAviso = ahora; ultTxt = txt;
      const dura = esUrgente ? Math.min(ms, 2200) : Math.min(ms, 1700);
      el.aviso.textContent = txt; el.aviso.className = 'aviso ver ' + clase;
      clearTimeout(fin); fin = setTimeout(() => el.aviso.classList.remove('ver'), dura);
    },
    dinero(n) { texto('bolsa', miles(n)); },
    ranking(puesto) { texto('rankHud', `#${puesto}`); },
    retrovisor(verEspejo, s) {
      const verSensor = !!s && (s.atrasando || s.nivel >= .12);
      const ver = !!(verEspejo || verSensor);
      if (previo.retroVer !== ver) { previo.retroVer = ver; el.retrovisor.hidden = !ver; }
      if (previo.retroEsp !== !!verEspejo) { previo.retroEsp = !!verEspejo; espejo.hidden = !verEspejo; document.body.classList.toggle('con-retro', !!verEspejo); }
      if (previo.retroSen !== verSensor) { previo.retroSen = verSensor; el.sensorAtras.hidden = !verSensor; }
      if (!verSensor) return;
      const n0 = tramoSensor(s.izq), n1 = tramoSensor(s.centro), n2 = tramoSensor(s.der);
      const clave = n0 + n1 + n2;
      if (previo.retroArc !== clave) {
        previo.retroArc = clave;
        arcos[0].dataset.nivel = n0; arcos[1].dataset.nivel = n1; arcos[2].dataset.nivel = n2;
        el.sensorAtras.classList.toggle('alerta', s.nivel >= .75);
      }
      const m = Number.isFinite(s.dist) ? Math.max(1, Math.round(s.dist)) : 0;
      const txt = s.nivel >= .12 && m ? (s.coche ? `Coche detrás · ${m} m` : `Obstáculo · ${m} m`) : 'Libre detrás';
      texto('sensorTxt', txt);
    },
    lance(L) { const n = el.lance, k = L ? L.titulo + '|' + L.txt + '|' + !!L.mal + !!L.bien : ''; if (previo.lance !== k) { previo.lance = k; n.hidden = !L; if (L) { n.className = `lance${L.mal ? ' mal' : ''}${L.bien ? ' bien' : ''}`; n.querySelector('b').textContent = L.titulo; n.querySelector('span').textContent = L.txt; } } if (L) { const f = Math.max(0, Math.min(1, L.f || 0)).toFixed(2); if (previo.lanceF !== f) { previo.lanceF = f; n.style.setProperty('--f', f); } } },
    guia(G) {
      const n = el.guia, k = G ? [G.id, G.titulo, G.txt, G.llevas, G.cerca, G.cual].join('|') : ''; if (previo.guia === k) return; previo.guia = k; previo.distGuia = ''; n.hidden = !G; if (!G) return;
      n.classList.toggle('cerca', !!G.cerca); n.classList.toggle('fin', !!G.fin); n.classList.toggle('abajo', !!G.abajo); n.classList.toggle('corta', !!G.corta); n.querySelector('.cual').textContent = G.cual ?? ''; n.querySelector('b').textContent = G.titulo; n.querySelector('p').textContent = G.txt || '';
      n.querySelector('.puntos').replaceChildren(...Array.from({ length: G.pide || 0 }, (_, i) => { const u = document.createElement('u'); if (i < G.llevas) u.className = 'si'; return u; }));
    },
    flecha(a) { if (el.guia.hidden || a === null) return; const q = Math.round(a * 57.3 / 4) * 4; if (previo.flecha !== q) { previo.flecha = q; el.guia.firstElementChild.style.transform = `rotate(${q}deg)`; } },
    cuenta(txt) { el.cuenta.textContent = txt; el.cuenta.classList.remove('late'); void el.cuenta.offsetWidth; if (txt) el.cuenta.classList.add('late'); },
    pintar(e, dt = .02) {
      const c = e.jugador, D = e.derrape;
      if ((tCifras += dt) > .064 || !dt) { tCifras = 0; texto('vel', String(Math.round(c.vel * 3.6))); texto('marcha', e.estado === 'cuenta' ? 'N' : c.vF < -.5 ? 'R' : String(c.marcha)); texto('puesto', String(c.puesto)); texto('crono', tiempo(c.tiempoFin || e.tiempo)); }
      texto('vuelta', `${Math.min(Math.max(0, c.vuelta) + 1, e.vueltas)}/${e.vueltas}`); texto('puntos', miles(D.total));
      if (!rodaje.hidden) rodaje.hidden = true;
      const cad = D.cadena > 120 ? `+${miles(D.cadena)}${D.mult > 1 ? '  ×' + D.mult : ''}` : ''; if (previo.cadena !== cad) { texto('cadena', cad); el.cadena.classList.toggle('ver', !!cad); }
      { const q = Math.round(giroDe(c.rpm)); if (previo.gira !== q) { previo.gira = q; el.rpm.style.transform = `rotate(${q}deg)`; } } { const q = c.rpm > CORTE; if (previo.corta !== q) { previo.corta = q; el.rpm.classList.toggle('corte', q); } } { const q = c.nitro.toFixed(2); if (previo.carga !== q) { previo.carga = q; el.nitro.style.transform = `scaleX(${q})`; turbo.style.setProperty('--n', q); } } if (previo.seco !== c.nitroSeco) { previo.seco = c.nitroSeco; turbo.classList.toggle('seco', c.nitroSeco); el.nitro.classList.toggle('seco', c.nitroSeco); }
      const Da = c.dano; if (previo.dano !== Da.version + '|' + (Da.roto > 0)) { previo.dano = Da.version + '|' + (Da.roto > 0); el.dano.hidden = Da.total < .03 && !(Da.roto > 0); zonas.forEach((n, i) => { n.style.fill = TONO(Da.zonas[i]); }); el.dano.style.setProperty('--d', Da.total.toFixed(2)); el.dano.classList.toggle('grave', Da.total > .7 && !c.soloChapa); el.dano.setAttribute('aria-label', `Daños: ${Math.round(Da.total * 100)} %`); }
      if (e.modo === 'paseo') {
        if (!((cada = (cada + 1) % 20))) texto('barrio', e.barrio());
        el.cajaFalta.hidden = true;
        if (e.destino && !el.guia.hidden && el.guia.classList.contains('corta')) {
          const distTxt = e.falta > 950 ? `${(e.falta / 1000).toFixed(1).replace('.', ',')} km` : `${Math.round(e.falta / 10) * 10} m`;
          if (previo.distGuia !== distTxt) { previo.distGuia = distTxt; const cual = el.guia.querySelector('.cual'); if (cual) cual.textContent = distTxt; }
        } else if (previo.distGuia) {
          previo.distGuia = '';
        }
        const s = e.abierto ? e.trato.sitio : null; if (s !== junto) { junto = s; el.trato.hidden = !s; if (s) { el.trato.querySelector('b').textContent = s.clase === 'tienda' ? s.nombre : s.copa ? `${s.nombre} · ${s.que.split(' · ').slice(1).join(' · ')}` : `${s.nombre} · ${s.donde || s.que}`; el.trato.querySelector('span').textContent = GESTOS[s.gesto].pide; el.trato.style.setProperty('--c', s.color); } } const h = s ? e.trato.avance.toFixed(2) : ''; if (h !== hace) { hace = h; el.trato.style.setProperty('--f', h || 0); if (s?.gesto === 'semaforo') el.trato.querySelector('span').textContent = h >= .6 ? '¡Verde! Sal a fondo' : GESTOS.semaforo.pide; }
      }
      if (e.modo === 'eliminacion') { texto('corte', String(Math.max(0, Math.ceil(e.corte)))); el.cajaCorte.classList.toggle('urge', e.corte < 6 && c.puesto === e.coches.filter(o => !o.fuera).length); texto('total', String(e.coches.filter(o => !o.fuera).length)); }
      if (e.modo === 'caza' && e.presa !== undefined) { const f = Math.round(Math.abs(e.presa)); texto('tramoQue', e.presa < 0 ? 'Le sacas' : 'Te lleva'); texto('tramo', `${f} m`); if (e.papel) tono(e.papel === 'defiende' ? e.presa < 0 : e.presa <= e.pide); }
      if (e.objetivo && e.dif !== undefined) { texto('tramo', `${e.dif > 0 ? '+' : '−'}${Math.abs(e.dif).toFixed(1).replace('.', ',')} s`); tono(e.dif <= 0); }
      if (e.modo === 'travesia' || e.modo === 'tropel') { const f = Math.max(0, e.meta - c.recorrido); texto('tramo', f > 950 ? `${(f / 1000).toFixed(1).replace('.', ',')} km` : `${Math.round(f / 10) * 10} m`); }
      if (e.modo === 'radares') texto('tramo', `${Math.min(c.radar + (e.estado === 'fin' ? 0 : 1), e.radares.length)}/${e.radares.length}  ${miles(c.suma)}`);
      if (e.modo === 'puertas') { texto('tramo', Math.max(0, e.queda).toFixed(1).replace('.', ',')); el.cajaTramo.classList.toggle('urge', e.queda < 5 && e.estado === 'carrera'); }
      if (e.modo === 'duelo') el.hiloNudo.style.left = 50 + e.hilo * 50 + '%';
      if (e.apoyo) { const A = e.apoyo, f = A.activo > 0 ? A.activo / 8 : A.carga; el.socio.style.setProperty('--n', f.toFixed(2)); socio.style.setProperty('--n', f.toFixed(2)); for (const n of [el.socio, socio]) { n.classList.toggle('lista', !A.activo && A.carga >= 1); n.classList.toggle('trabaja', A.activo > 0); } }
      if ((tMini += dt) > .045) { tMini = 0; mini.pintar(e, e.alfa || 0); }
    },
  };
}
