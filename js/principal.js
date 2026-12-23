// Arranque, menú provisional y bucle de la partida.
import { crearTrazada, crearTrazado } from './trazado.js';
import { COCHES } from './fisica.js';
import { crearCarrera, MODOS } from './carrera.js';
import { CALIDADES, crearEscena } from './escena.js';
import { crearEntrada } from './entrada.js';
import { crearSonido } from './sonido.js';
import { crearMarcador, miles, tiempo } from './marcador.js';
import { VISTAS } from './camara.js';

const $ = s => document.querySelector(s);
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches, dedo = matchMedia('(pointer: coarse)').matches;
const guardado = (() => { try { return JSON.parse(localStorage.getItem('calima') || '{}'); } catch { return {}; } })();
const guardar = () => { try { localStorage.setItem('calima', JSON.stringify(op)); } catch { /* sin almacenamiento */ } };
const valida = (v, o, d) => Object.hasOwn(o, v) ? v : d;
const op = { modo: valida(guardado.modo, MODOS, 'circuito'), coche: valida(guardado.coche, COCHES, 'guirre'), calidad: valida(guardado.calidad, CALIDADES, dedo ? 'media' : 'alta'), fijada: !!guardado.fijada };
const PINTURA = { guirre: 'brasa', perenquen: 'marea', malpais: 'basalto' }, PINTURA_RIVALES = ['tajinaste', 'jable', 'salitre', 'marea', 'basalto', 'brasa'];

const t = crearTrazado(), linea = crearTrazada(t), sonido = crearSonido(), marcador = crearMarcador(t);
let escena, carrera, estado = 'carga', previo = 0, lentos = 0, medidos = 0, finEn = 0;

const entrada = crearEntrada(a => {
  if (a === 'pausa') estado === 'juego' ? pausar() : estado === 'pausa' && seguir();
  if (a === 'desenfoque' && estado === 'juego' && carrera.estado !== 'fin') pausar();
  if (estado !== 'juego') return;
  if (a === 'camara') escena.camaraJuego.vista = (escena.camaraJuego.vista + 1) % VISTAS.length;
  if (a === 'reponer' && carrera.estado === 'carrera') { carrera.reponer(); escena.camaraJuego.saltar(carrera.jugador); escena.pos.olvidar(); }
  if (a === 'sonido') marcador.avisar(sonido.alternar() ? 'Sonido apagado' : 'Sonido encendido');
});
entrada.conectarTactil({ zona: $('#zonaPalanca'), palanca: $('#palanca'), pomo: $('#pomo'), pedales: $('#pedales') }); document.body.classList.toggle('dedo', dedo);

function montarCarrera(modo) {
  carrera = crearCarrera(t, { modo, modelo: op.coche, linea }); let r = 0; const otras = PINTURA_RIVALES.filter(p => p !== PINTURA[op.coche]);
  escena.ponerCoches(carrera, carrera.coches.map(c => c.esJugador ? PINTURA[op.coche] : otras[r++]));
  carrera.avanzar(1 / 120, {}); escena.camaraJuego.saltar(carrera.jugador);
}
function opciones(id, nombre, datos, texto) {
  const caja = $('#' + id);
  for (const [k, d] of Object.entries(datos)) {
    const l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span');
    Object.assign(i, { type: 'radio', name: nombre, value: k, id: `${nombre}-${k}`, checked: op[nombre] === k }); s.textContent = d.nombre || k[0].toUpperCase() + k.slice(1); l.append(i, s); caja.append(l);
  }
  const pon = () => { if (texto) $('#' + texto).textContent = datos[op[nombre]].texto || datos[op[nombre]].tipo; };
  caja.addEventListener('change', e => { op[nombre] = e.target.value; pon(); guardar(); if (nombre === 'coche') montarCarrera('libre'); if (nombre === 'calidad') { op.fijada = true; guardar(); escena.ponerCalidad(op.calidad); } });
  pon();
}

// En el navegador del móvil, a pantalla completa y tumbado. En la aplicación ya lo está.
async function pantallaCompleta() { try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch { /* el navegador no lo permite */ } }
const vibrar = v => { if (dedo) navigator.vibrate?.(v); };
async function correr() {
  $('#menu').hidden = true; $('#marcador').hidden = false; document.body.classList.toggle('tactil', dedo);
  montarCarrera(op.modo); marcador.preparar(carrera); estado = 'juego'; entrada.activa = true; finEn = 0; lentos = medidos = 0;
  document.activeElement?.blur(); if (dedo) pantallaCompleta(); await sonido.iniciar(carrera.coches, carrera.jugador);
}
function alMenu() { cerrar(); estado = 'menu'; entrada.activa = false; $('#marcador').hidden = true; $('#menu').hidden = false; montarCarrera('libre'); $('#correr').focus(); }
const panel = $('#panel'); const cerrar = () => { if (panel.open) panel.close(); };
function abrir(titulo, cuerpo, conSeguir) { $('#panelTitulo').textContent = titulo; $('#panelCuerpo').replaceChildren(...cuerpo); $('#panelSeguir').hidden = !conSeguir; if (!panel.open) panel.showModal(); }
function pausar() { estado = 'pausa'; entrada.activa = false; abrir('Pausa', [], true); }
function seguir() { cerrar(); estado = 'juego'; entrada.activa = true; escena.pos.olvidar(); }
const nodo = (et, txt, clase) => { const n = document.createElement(et); if (txt !== undefined) n.textContent = txt; if (clase) n.className = clase; return n; };
function resultado() {
  const c = carrera.jugador, D = carrera.derrape;
  if (carrera.modo === 'derrape') return abrir('Abajo', [nodo('b', miles(D.total), 'grande'), nodo('p', `puntos en ${tiempo(c.tiempoFin)}. Mejor derrape: ${miles(D.mejor)}.`)], false);
  const ol = nodo('ol');
  carrera.orden.forEach((o, i) => { const li = nodo('li', undefined, o.esJugador ? 'yo' : ''); li.append(nodo('b', i + 1), nodo('span', o.nombre), nodo('span', o.tiempoFin ? tiempo(o.tiempoFin) : 'en pista')); ol.append(li); });
  abrir(c.puesto === 1 ? 'Primero' : `Puesto ${c.puesto}`, [ol, nodo('p', `Mejor vuelta: ${tiempo(c.mejorVuelta)}`)], false);
}
panel.addEventListener('cancel', e => { e.preventDefault(); if (estado === 'pausa') seguir(); });
$('#panelSeguir').onclick = seguir; $('#panelRepetir').onclick = () => { cerrar(); correr(); }; $('#panelMenu').onclick = alMenu; $('#botonPausa').onclick = () => estado === 'juego' && pausar();
$('#opciones').addEventListener('submit', e => { e.preventDefault(); correr(); });

function atender(x) {
  escena.suceso(x);
  if (x.tipo === 'cuenta') { marcador.cuenta(String(x.seg)); sonido.pitido(440, .28); }
  if (x.tipo === 'salida') { marcador.cuenta('Ya'); sonido.pitido(880, .6, .28); }
  if (x.tipo === 'vuelta') marcador.avisar(`${x.vuelta === carrera.vueltas ? 'Última vuelta' : 'Vuelta ' + x.vuelta}  ${tiempo(x.tiempo)}`, '', 2600);
  if (x.tipo === 'derrape') marcador.avisar(`+${miles(x.puntos)}`, '', 1200);
  if (x.tipo === 'cadenaRota') marcador.avisar('Derrape perdido', 'mal', 1200);
  if (x.tipo === 'muro' && x.coche.esJugador && x.fuerza > 2) { sonido.golpe(x.fuerza / 14); vibrar(Math.min(90, 14 + x.fuerza * 6)); }
  if (x.tipo === 'choque' && (x.a.esJugador || x.b.esJugador)) { sonido.golpe(x.fuerza / 12, 130); vibrar(30); }
  if (x.tipo === 'aterriza' && x.coche.esJugador) sonido.golpe(x.fuerza / 12, 70);
  if (x.tipo === 'fin') { finEn = 2.4; sonido.pitido(660, .9, .25); }
}

// Si el equipo no llega, baja primero la resolución y después el nivel de detalle.
function vigilar(ms) {
  if (ms > 250) return; medidos++; lentos += ms;
  if (medidos < 90) return;
  const media = lentos / medidos; medidos = lentos = 0;
  if (media > 23 && escena.escala > .62) escena.reescalar(escena.escala * .84);
  else if (media > 27 && !op.fijada && escena.calidad !== 'baja') escena.ponerCalidad(escena.calidad === 'alta' ? 'media' : 'baja');
}

function bucle(ahora) {
  requestAnimationFrame(bucle);
  const ms = ahora - previo, dt = Math.min(.05, Math.max(0, ms / 1000)); previo = ahora;
  if (document.hidden) return;
  if (estado === 'juego') {
    const m = entrada.leer(); escena.camaraJuego.atras = m.atras;
    carrera.avanzar(dt, m); for (const x of carrera.sucesos) atender(x); carrera.sucesos.length = 0;
    marcador.pintar(carrera);
    if (carrera.contramano > 1.2) marcador.avisar('Sentido contrario', 'mal', 500);
    if (finEn > 0 && (finEn -= dt) <= 0) { estado = 'final'; entrada.activa = false; resultado(); }
    vigilar(ms);
  } else if (estado === 'final') {
    const antes = carrera.coches.filter(c => c.tiempoFin).length; carrera.avanzar(dt, {}); carrera.sucesos.length = 0;
    if (carrera.modo === 'circuito' && carrera.coches.filter(c => c.tiempoFin).length !== antes) resultado();
  }
  escena.dibujar(carrera, estado === 'pausa' ? 0 : dt, { presentacion: estado === 'menu' || estado === 'final', movimiento: estado === 'juego' || estado === 'final' });
  sonido.actualizar(estado === 'juego' || estado === 'final', carrera.zona(), escena.camaraJuego);
}

// Botón Atrás de Android: devuelve true si el juego lo ha usado
globalThis.calimaAtras = () => { if (estado === 'juego') pausar(); else if (estado === 'pausa' || estado === 'final') alMenu(); else return false; return true; };

try {
  escena = await crearEscena($('#lienzo'), t, { calidad: op.calidad, calma, reducidas: op.calidad === 'baja' || (navigator.deviceMemory || 8) <= 3, progreso: (f, txt) => { $('#cargaBarra').style.width = f * 100 + '%'; $('#cargaTexto').textContent = txt; } });
  opciones('modos', 'modo', MODOS, 'modoTexto'); opciones('coches', 'coche', COCHES, 'cocheTexto'); opciones('calidades', 'calidad', CALIDADES);
  montarCarrera('libre'); addEventListener('resize', () => { escena.tamano(); escena.pos.olvidar(); });
  $('#carga').hidden = true; $('#opciones').hidden = false; estado = 'menu';
  requestAnimationFrame(a => { previo = a; bucle(a); });
  globalThis.calima = { escena, entrada, t, linea, get carrera() { return carrera; }, get estado() { return estado; }, correr };
} catch (e) {
  console.error(e); $('#cargaTexto').textContent = 'No se ha podido iniciar el juego. Hace falta conexión la primera vez y un navegador con WebGL 2 y aceleración gráfica.'; $('#cargaBarra').parentElement.hidden = true;
}
if ('serviceWorker' in navigator && location.protocol === 'https:' && !location.hostname.endsWith('androidplatform.net')) navigator.serviceWorker.register('trabajador.js').catch(() => { /* sin instalación */ });
