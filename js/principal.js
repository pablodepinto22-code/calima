// Arranque, menú provisional y bucle de la partida.
import { crearTrazada, crearTrazado } from './trazado.js';
import { COCHES } from './fisica.js';
import { crearCarrera, cochesDe, MODOS } from './carrera.js';
import { CIRCUITOS } from './circuitos.js';
import { AMBIENTES } from './ambientes.js';
import { CALIDADES, crearEscena } from './escena.js';
import { crearEntrada } from './entrada.js';
import { crearSonido } from './sonido.js';
import { crearMarcador, miles, plano, tiempo } from './marcador.js';
import { VISTAS } from './camara.js';

const $ = s => document.querySelector(s);
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches, dedo = matchMedia('(pointer: coarse)').matches;
const guardado = (() => { try { return JSON.parse(localStorage.getItem('calima') || '{}'); } catch { return {}; } })();
const guardar = () => { try { localStorage.setItem('calima', JSON.stringify(op)); } catch { /* sin almacenamiento */ } };
const valida = (v, o, d) => Object.hasOwn(o, v) ? v : d;
const DIRECCION = { suave: { nombre: 'Suave', recorrido: 1.35 }, normal: { nombre: 'Normal', recorrido: 1 }, rapida: { nombre: 'Rápida', recorrido: .72 } }, AYUDA = { si: { nombre: 'Sí' }, no: { nombre: 'No' } };
const op = { circuito: valida(guardado.circuito, CIRCUITOS, 'isla'), direccion: valida(guardado.direccion, DIRECCION, 'normal'), ayuda: valida(guardado.ayuda, AYUDA, dedo ? 'si' : 'no'), modo: valida(guardado.modo, MODOS, 'circuito'), coche: valida(guardado.coche, COCHES, 'guirre'), calidad: valida(guardado.calidad, CALIDADES, dedo ? 'media' : 'alta'), fijada: !!guardado.fijada };
const PINTURA = { guirre: 'brasa', perenquen: 'marea', malpais: 'basalto', cernicalo: 'retama', tabaiba: 'tierra', alisio: 'salitre', jameo: 'tajinaste', mencey: 'laurel' };

const trazados = new Map(); // cada circuito se calcula una sola vez
const trazado = id => { if (!trazados.has(id)) trazados.set(id, { t: crearTrazado(id), linea: null }); return trazados.get(id); };
const sonido = crearSonido(), marcador = crearMarcador();
let t = null, linea = null, escena, carrera, estado = 'carga', previo = 0, lentos = 0, medidos = 0, finEn = 0;

const entrada = crearEntrada(a => {
  if (a === 'pausa') estado === 'juego' ? pausar() : estado === 'pausa' && seguir();
  if (a === 'desenfoque' && estado === 'juego' && carrera.estado !== 'fin') pausar();
  if (estado !== 'juego') return;
  if (a === 'camara') escena.camaraJuego.vista = (escena.camaraJuego.vista + 1) % VISTAS.length;
  if (a === 'reponer' && carrera.estado === 'carrera') { carrera.reponer(); escena.camaraJuego.saltar(carrera.jugador); escena.pos.olvidar(); }
  if (a === 'sonido') marcador.avisar(sonido.alternar() ? 'Sonido apagado' : 'Sonido encendido');
});
entrada.conectarTactil({ capa: $('#tactil'), palanca: $('#palanca'), pomo: $('#pomo'), botones: [...document.querySelectorAll('#pedales [data-mando]')] }); document.body.classList.toggle('dedo', dedo);

function montarCarrera(modo) {
  carrera = crearCarrera(t, { modo, modelo: op.coche, linea }); const usadas = new Set([PINTURA[op.coche]]), otras = [...new Set(Object.values(PINTURA)), 'jable', 'noche', 'plata'];
  escena.ponerCoches(carrera, carrera.coches.map(c => { if (c.esJugador) return PINTURA[op.coche]; const p = usadas.has(PINTURA[c.modelo.id]) ? otras.find(x => !usadas.has(x)) : PINTURA[c.modelo.id]; usadas.add(p); return p; }));
  carrera.avanzar(1 / 120, {}); escena.camaraJuego.saltar(carrera.jugador); escena.camaraJuego.mira = dedo && innerHeight < innerWidth ? .5 : .92; // con el móvil tumbado, el velocímetro va bajo el coche
}
// En el menú el coche posa de cara a la luz, sin que nada lo mueva
function posar() { montarCarrera('libre'); const c = carrera.jugador, [x, z] = AMBIENTES[t.ficha.ambiente].az; c.rumbo = c.ra = Math.atan2(x, z) - 1; }
const avance = (f, txt) => { $('#cargaBarra').style.width = f * 100 + '%'; if (txt) $('#cargaTexto').textContent = txt; };
const cargando = si => { $('#carga').hidden = !si; $('#opciones').hidden = si; $('#menu').classList.toggle('espera', si); };
// Levanta el circuito elegido si no es el que ya está en pantalla
async function prepararCircuito() {
  const c = trazado(op.circuito); if (c.t === t) return;
  avance(.02, c.t.ficha.nombre); await new Promise(r => setTimeout(r, 30)); c.linea ||= crearTrazada(c.t); await escena.montar(c.t, avance, c.linea); t = c.t; linea = c.linea;
}
let turno = 0;
async function verCoche() { const n = ++turno; await escena.traerCoches([op.coche]); if (n === turno && estado === 'menu') posar(); }
function opciones(id, nombre, datos, texto) {
  const caja = $('#' + id);
  for (const [k, d] of Object.entries(datos)) {
    const l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span'); if (nombre === 'circuito') { const P = plano(trazado(k).t, 110), v = document.createElement('i'); v.innerHTML = `<svg viewBox="${P.caja}" aria-hidden="true"><path d="${P.d}"/></svg>`; l.append(v); }
    Object.assign(i, { type: 'radio', name: nombre, value: k, id: `${nombre}-${k}`, checked: op[nombre] === k }); s.textContent = d.nombre || k[0].toUpperCase() + k.slice(1); l.prepend(i); (l.querySelector('i') || l).append(s); caja.append(l);
  }
  const pon = () => { const d = datos[op[nombre]]; if (texto) $('#' + texto).textContent = nombre === 'circuito' ? `${(trazado(op.circuito).t.largo / 1000).toFixed(1).replace('.', ',')} km. ${d.texto}` : d.texto || d.tipo; };
  caja.addEventListener('change', e => { op[nombre] = e.target.value; pon(); guardar(); if (nombre === 'coche') verCoche().catch(fallo); if (nombre === 'direccion' || nombre === 'ayuda') ajustar(); if (nombre === 'calidad') { op.fijada = true; guardar(); escena.ponerCalidad(op.calidad); } });
  pon();
}
// Zona de la pantalla que el menú deja libre: ahí se enseña el coche
const hueco = { x: 0, y: 0 };
function medirHueco() {
  const m = $('#opciones').getBoundingClientRect(), W = innerWidth, H = innerHeight; if (!m.width || $('#menu').hidden) return;
  if (W > H * 1.1) { hueco.x = (Math.min(m.right, W * .8) + W) / W - 1; hueco.y = -.06; } else { hueco.x = 0; hueco.y = 1 - Math.max(m.top - 70, H * .2) / H; }
}
const ajustar = () => entrada.ajustar({ sensible: DIRECCION[op.direccion].recorrido, ayuda: op.ayuda === 'si' ? 1 : 0 });
function fallo(e) { console.error(e); cargando(true); $('#cargaTexto').textContent = 'Falta un archivo del juego. Comprueba la conexión y vuelve a abrirlo.'; $('#cargaBarra').parentElement.hidden = true; }

// En el navegador del móvil, a pantalla completa y tumbado. En la aplicación ya lo está.
async function pantallaCompleta() { try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch { /* el navegador no lo permite */ } }
const vibrar = v => { if (dedo) navigator.vibrate?.(v); };
async function correr() {
  if (estado === 'carga') return; estado = 'carga'; sonido.despertar(); if (dedo) pantallaCompleta(); document.activeElement?.blur();
  try {
    const falta = trazado(op.circuito).t !== t; if (falta) { $('#menu').hidden = false; $('#marcador').hidden = true; cargando(true); }
    await prepararCircuito(); await escena.traerCoches([op.coche, ...cochesDe(op.modo, op.coche)]); cargando(false);
  } catch (e) { fallo(e); return; }
  $('#menu').hidden = true; $('#marcador').hidden = false; cerrar(); document.body.classList.toggle('tactil', dedo);
  montarCarrera(op.modo); marcador.preparar(carrera); estado = 'juego'; entrada.activa = true; finEn = 0; lentos = medidos = 0; previo = performance.now();
  await sonido.iniciar(carrera.coches, carrera.jugador);
}
function alMenu() { cerrar(); estado = 'menu'; entrada.activa = false; $('#marcador').hidden = true; $('#menu').hidden = false; posar(); medirHueco(); $('#correr').focus(); }
const panel = $('#panel'); const cerrar = () => { if (panel.open) panel.close(); };
function abrir(titulo, cuerpo, conSeguir, conAjustes = conSeguir) { $('#ajustes').hidden = !conAjustes; $('#panelListo').hidden = estado !== 'menu'; for (const q of ['Repetir', 'Menu']) $('#panel' + q).hidden = estado === 'menu'; $('#panelTitulo').textContent = titulo; $('#panelCuerpo').replaceChildren(...cuerpo); $('#panelSeguir').hidden = !conSeguir; if (!panel.open) panel.showModal(); panel.scrollTop = 0; }
function pausar() { estado = 'pausa'; entrada.activa = false; abrir('Pausa', [], true); }
function seguir() { cerrar(); estado = 'juego'; entrada.activa = true; escena.pos.olvidar(); }
const nodo = (et, txt, clase) => { const n = document.createElement(et); if (txt !== undefined) n.textContent = txt; if (clase) n.className = clase; return n; };
let ultimoRoce = 0;
const roto = () => { const { cuenta: n, caidas: d } = carrera.destrozos; return `Destrozos: ${n}${d ? `, y ${d === 1 ? 'una estructura' : d + ' estructuras'} al suelo` : ''}.`; };
function resultado() {
  const c = carrera.jugador, D = carrera.derrape;
  if (carrera.modo === 'derrape') return abrir('Abajo', [nodo('b', miles(D.total), 'grande'), nodo('p', `puntos en ${tiempo(c.tiempoFin)}. Mejor derrape: ${miles(D.mejor)}.`), nodo('p', roto())], false);
  const ol = nodo('ol');
  carrera.orden.forEach((o, i) => { const li = nodo('li', undefined, o.esJugador ? 'yo' : ''); li.append(nodo('b', i + 1), nodo('span', o.nombre), nodo('span', o.tiempoFin ? tiempo(o.tiempoFin) : 'en pista')); ol.append(li); });
  abrir(c.puesto === 1 ? 'Primero' : `Puesto ${c.puesto}`, [ol, nodo('p', `Mejor vuelta: ${tiempo(c.mejorVuelta)}. ${roto()}`)], false);
}
panel.addEventListener('cancel', e => { e.preventDefault(); if (estado === 'pausa') seguir(); else if (estado === 'menu') cerrar(); });
$('#panelListo').onclick = cerrar; $('#botonAjustes').onclick = () => abrir('Ajustes', [], false, true);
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
  if (x.tipo === 'rompe' && x.coche.esJugador) { sonido.romper(x.clase, Math.min(1, .25 + x.fuerza / 55)); vibrar(Math.min(60, 10 + x.piezas * 4)); }
  if (x.tipo === 'roza' && carrera.tiempo - ultimoRoce > .12) { ultimoRoce = carrera.tiempo; sonido.romper(x.clase, Math.min(.7, x.fuerza / 40)); }
  if (x.tipo === 'derrumbe') { const c = carrera.jugador, d = Math.hypot(x.x - c.x, x.z - c.z); if (d < 150) sonido.derrumbe(1 / (1 + d * .02)); if (x.coche.esJugador) { marcador.avisar(`${x.nombre} al suelo`, '', 2000); vibrar([60, 40, 120]); } }
  if (x.tipo === 'atajo' && x.coche.esJugador) marcador.avisar(x.atajo.nombre, '', 1800);
  if (x.tipo === 'fin') { finEn = 2.4; sonido.pitido(660, .9, .25); }
}

// Si el equipo no llega, baja primero la resolución y después el nivel de detalle.
function vigilar(ms) {
  if (ms > 250) return; medidos++; lentos += ms;
  if (medidos < 50) return;
  const media = lentos / medidos; medidos = lentos = 0;
  if (media > 23 && escena.escala > .62) escena.reescalar(escena.escala * .84);
  else if (media > 27 && !op.fijada && escena.calidad !== 'baja') escena.ponerCalidad(escena.calidad === 'alta' ? 'media' : 'baja');
}

function bucle(ahora) {
  requestAnimationFrame(bucle);
  const ms = ahora - previo, dt = Math.min(.05, Math.max(0, ms / 1000)); previo = ahora;
  if (document.hidden || estado === 'carga') return;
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
  escena.dibujar(carrera, estado === 'pausa' ? 0 : dt, { presentacion: estado === 'menu' || estado === 'final', movimiento: estado === 'juego' || estado === 'final', hueco: estado === 'menu' ? hueco : undefined });
  sonido.actualizar(estado === 'juego' || estado === 'final', carrera.zona(), escena.camaraJuego);
}

// Botón Atrás de Android: devuelve true si el juego lo ha usado
globalThis.calimaAtras = () => { if (estado === 'juego') pausar(); else if (estado === 'pausa' || estado === 'final') alMenu(); else return false; return true; };

try {
  escena = await crearEscena($('#lienzo'), { calidad: op.calidad, calma, reducidas: op.calidad === 'baja' || (navigator.deviceMemory || 8) <= 3, progreso: avance });
  await prepararCircuito(); await escena.traerCoches([op.coche]);
  opciones('circuitos', 'circuito', CIRCUITOS, 'circuitoTexto'); opciones('modos', 'modo', MODOS, 'modoTexto'); opciones('coches', 'coche', COCHES, 'cocheTexto'); opciones('calidades', 'calidad', CALIDADES); opciones('direcciones', 'direccion', DIRECCION); opciones('ayudas', 'ayuda', AYUDA); ajustar();
  posar(); addEventListener('resize', () => { escena.tamano(); escena.pos.olvidar(); medirHueco(); });
  cargando(false); estado = 'menu'; medirHueco();
  requestAnimationFrame(a => { previo = a; bucle(a); });
  globalThis.calima = { escena, entrada, op, get t() { return t; }, get linea() { return linea; }, get carrera() { return carrera; }, get estado() { return estado; }, correr };
} catch (e) {
  console.error(e); $('#cargaTexto').textContent = 'No se ha podido iniciar el juego. Hace falta conexión la primera vez y un navegador con WebGL 2 y aceleración gráfica.'; $('#cargaBarra').parentElement.hidden = true;
}
if ('serviceWorker' in navigator && location.protocol === 'https:' && !location.hostname.endsWith('androidplatform.net')) navigator.serviceWorker.register('trabajador.js').catch(() => { /* sin instalación */ });
