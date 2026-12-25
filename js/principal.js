// Arranque, menú provisional y bucle de la partida.
import { apurado, respiro } from './ceder.js';
import { crearTrazada, crearTrazado, bosquejo } from './trazado.js';
import { COCHES } from './fisica.js';
import { crearCarrera, cochesDe, DUREZAS, MODOS } from './carrera.js';
import { crearPaseo, TRAFICO, trazadoPaseo } from './paseo.js';
import { ganar, INICIAL, premio, respetar, soloPagado } from './economia.js';
import { CIRCUITOS as MONTE } from './circuitos.js';
import { RUTAS, ruta } from './rutas.js';
import { AMBIENTES } from './ambientes.js';
import { CALIDADES, crearEscena } from './escena.js';
import { crearEntrada } from './entrada.js';
import { crearSonido } from './sonido.js';
import { crearMarcador, miles, plano, tiempo } from './marcador.js';
import { VISTAS } from './camara.js';
import { ALIADOS, BANDAS, CALDERA, dueloListo, dueno, medalla, polvoListo, prueba, repetida, resolver, retoDe, revisar, ROLES, superada, terminada, ZONAS_MAPA } from './conquista.js';
import { contar, crearMapaIsla } from './mapa-isla.js';
import { GASTADO, revisarGaraje, SERIE } from './garaje.js';
import { crearPanelGaraje } from './garaje-panel.js';
import { apuro, asistir, FRENADAS } from './ayudas.js';
import { crearCompas, crearRitmo, toca } from './ritmo.js';
import { GENTE, pendientes, revisarHistoria, vista } from './historia.js';
import { crearPanelHistoria } from './historia-panel.js';
import { crearRelato } from './relato.js';
import { crearRadio } from './radio.js';
import { crearMusica, VOLUMENES } from './musica.js';
import { crearEscuela } from './escuela.js';
import { retrato } from './retratos.js';

const CIRCUITOS = { ...RUTAS, ...MONTE };
const $ = s => document.querySelector(s);
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches, dedo = matchMedia('(pointer: coarse)').matches;
const guardado = (() => { try { return JSON.parse(localStorage.getItem('calima') || '{}'); } catch { return {}; } })();
const guardar = () => { try { localStorage.setItem('calima', JSON.stringify(op.vista === 'garaje' ? { ...op, vista: volver } : op)); } catch { /* sin almacenamiento */ } };
const valida = (v, o, d) => Object.hasOwn(o, v) ? v : d;
const DIRECCION = { suave: { nombre: 'Suave', recorrido: 1.35 }, normal: { nombre: 'Normal', recorrido: 1 }, rapida: { nombre: 'Rápida', recorrido: .72 } }, AYUDA = { si: { nombre: 'Sí' }, no: { nombre: 'No' } }, DANOS = { si: { nombre: 'Se rompe' }, chapa: { nombre: 'Solo se abolla' } }, FLUIDEZ = { 30: { nombre: '30' }, 60: { nombre: '60' }, max: { nombre: 'Sin tope' } }, VISTAS_MENU = { conquista: '#conquista', rapida: '#opciones', garaje: '#garaje', historia: '#historia' };
// El juego empieza sin ninguna ayuda y cada cual se pone las que quiera. Las partidas de antes las traían puestas: se quitan una vez
const ayudaDe = (k, o) => guardado.sinAyudas ? valida(guardado[k], o, 'no') : 'no';
const op = { sinAyudas: true, musica: valida(guardado.musica, VOLUMENES, 'normal'), voces: valida(guardado.voces, AYUDA, 'si'), circuito: valida(guardado.circuito, CIRCUITOS, 'cristal'), dureza: valida(guardado.dureza, DUREZAS, 'dificil'), direccion: valida(guardado.direccion, DIRECCION, 'normal'), ayuda: ayudaDe('ayuda', AYUDA), frenada: ayudaDe('frenada', FRENADAS), guia: ayudaDe('guia', AYUDA), modo: valida(guardado.modo, MODOS, 'circuito'), coche: valida(guardado.coche, COCHES, 'guirre'), calidad: valida(guardado.calidad, CALIDADES, dedo ? 'media' : 'alta'), fijada: !!guardado.fijada, vista: guardado.vista === 'rapida' ? 'rapida' : 'conquista', conquista: revisar(guardado.conquista), garaje: revisarGaraje(guardado.garaje), fluidez: valida(guardado.fluidez, FLUIDEZ, '60'), contador: valida(guardado.contador, AYUDA, 'no'), danos: valida(guardado.danos, DANOS, 'si'), ritmo: guardado.ritmo && typeof guardado.ritmo === 'object' ? guardado.ritmo : {} };
op.historia = revisarHistoria(guardado.historia, op.conquista); const bolsa = op.conquista.bolsa; respetar(bolsa, op.garaje); for (const id in op.garaje) op.garaje[id] = soloPagado(bolsa, id, op.garaje[id]);
let P = null; // prueba de la conquista que se está corriendo
let enTaller = null, volver = 'conquista'; // coche que se está mirando en el garaje
const miCoche = () => op.vista === 'garaje' ? enTaller : op.vista === 'rapida' ? op.coche : op.conquista.coche;
// Cómo va vestido mi coche: el primero, comido por el óxido hasta que lo restauras
const miEstilo = id => id === INICIAL && !bolsa.restaurado ? { ...op.garaje[id], ...GASTADO } : op.garaje[id];
const PINTURA = Object.fromEntries(Object.entries(SERIE).map(([k, e]) => [k, e.color]));

const PASEO = 'paseo', trazados = new Map(); // los últimos circuitos calculados, y cada uno con las horas a las que se ha corrido
function trazado(id, hora = null) {
  let c = trazados.get(id); if (c) trazados.delete(id); else c = { horas: {}, linea: null, base: id === PASEO ? trazadoPaseo() : crearTrazado(id) }; trazados.set(id, c); for (const k of trazados.keys()) { if (trazados.size <= 8) break; if (k !== PASEO && k !== id && trazados.get(k).base.plano) trazados.delete(k); }
  const h = hora || c.base.ficha.ambiente, t = c.horas[h] ||= h === c.base.ficha.ambiente ? c.base : { ...c.base, ficha: { ...c.base.ficha, ambiente: h } }; return { t, get linea() { return c.linea ||= t.paseo ? null : crearTrazada(c.base); } };
}
const sonido = crearSonido(), musica = crearMusica(sonido), marcador = crearMarcador();
let t = null, linea = null, escena, carrera, estado = 'carga', previo = 0, finEn = 0, ritmo = null;

const entrada = crearEntrada(a => {
  if (a === 'pausa') estado === 'juego' ? pausar() : estado === 'pausa' && seguir();
  if (a === 'desenfoque' && estado === 'juego' && carrera.estado !== 'fin') pausar();
  if (estado !== 'juego') return;
  if (a === 'camara') escena.camaraJuego.vista = (escena.camaraJuego.vista + 1) % VISTAS.length;
  if (a === 'equipo' && carrera.modo === 'paseo') return aceptar();
  if (a === 'reponer' && carrera.estado === 'carrera') { carrera.reponer(); escena.camaraJuego.saltar(carrera.jugador); escena.pos.olvidar(); }
  if (a === 'sonido') { const mudo = sonido.alternar(); musica.mudo = mudo; marcador.avisar(mudo ? 'Sonido apagado' : 'Sonido encendido'); }
});
entrada.conectarTactil({ capa: $('#tactil'), palanca: $('#palanca'), pomo: $('#pomo'), botones: [...document.querySelectorAll('#pedales [data-mando]')] }); document.body.classList.toggle('dedo', dedo);

function montarCarrera(modo, extra = {}) {
  const mio = miCoche(), estilo = miEstilo(mio), comun = { modelo: mio, puesta: estilo.puesta, mejoras: bolsa.mejoras[mio], soloChapa: op.danos === 'chapa' }; carrera = modo === PASEO ? crearPaseo(t, { ...comun, ...extra }) : crearCarrera(t, { modo, linea, dureza: op.dureza, ...comun, ...extra }); escena.ponerSitios(modo === PASEO ? extra.sitios : null); const usadas = new Set([estilo.color]), otras = [...new Set(Object.values(PINTURA)), 'jable', 'noche', 'plata'];
  escena.ponerCoches(carrera, carrera.coches.map(c => { if (c.esJugador) return estilo; const p = c.pintura && !usadas.has(c.pintura) ? c.pintura : usadas.has(PINTURA[c.modelo.id]) ? otras.find(x => !usadas.has(x)) : PINTURA[c.modelo.id]; usadas.add(p); return { color: p }; }));
  carrera.avanzar(1 / 120, {}); escena.camaraJuego.saltar(carrera.jugador); escena.camaraJuego.mira = dedo && innerHeight < innerWidth ? .5 : .92; // con el móvil tumbado, el velocímetro va bajo el coche
}
// En el menú el coche posa de cara a la luz, sin que nada lo mueva
function posar() { if (t.paseo) montarCarrera(PASEO, { trafico: 0, sitio: posado }); else montarCarrera('libre'); const c = carrera.jugador, [x, z] = AMBIENTES[t.ficha.ambiente].az; c.rumbo = c.ra = Math.atan2(x, z) - 1; }
let averia = false; const avance = (f, txt) => { if (averia) return; $('#cargaBarra').style.width = f * 100 + '%'; if (txt) $('#cargaTexto').textContent = txt; };
const cargando = si => { $('#carga').hidden = !si; $('#pestanas').hidden = si; $('#opciones').hidden = si || op.vista !== 'rapida'; $('#conquista').hidden = si || op.vista !== 'conquista'; $('#garaje').hidden = si || op.vista !== 'garaje'; $('#historia').hidden = si || op.vista !== 'historia'; $('#menu').classList.toggle('espera', si); };
// Levanta el circuito elegido si no es el que ya está en pantalla
async function prepararCircuito(id = op.circuito, hora = null) {
  const c = trazado(id, hora); if (c.t === t) return;
  avance(.02, c.t.ficha.nombre); await new Promise(r => setTimeout(r, 30)); await escena.montar(c.t, avance, c.linea); t = c.t; linea = c.linea;
}
let turno = 0, verVista = () => {}, lista = false, listo = null; // `listo`: el mundo que se levanta por detrás del mapa mientras el menú ya se puede usar
// Lo que necesita el mundo entero lo espera aquí, con la barra de carga
async function esperarMundo() { if (lista) return; $('#menu').hidden = false; $('#marcador').hidden = true; cargando(true); await listo; if (!lista) throw new Error('sin mundo'); }
// El mapa y la historia son una hoja de papel que tapa el 3D: mientras están delante no se dibuja
const tapado = () => { const m = $('#menu'); return !m.hidden && (m.classList.contains('mapa') || m.classList.contains('espera')); };
async function verCoche() { if (!lista) return; const n = ++turno; await escena.traerCoches([miCoche()]); if (n === turno && estado === 'menu') posar(); }
function opciones(id, nombre, datos, texto) {
  const caja = $('#' + id);
  for (const [k, d] of Object.entries(datos)) {
    const l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span'); if (nombre === 'circuito') { const P = plano(bosquejo(k), 110), v = document.createElement('i'); v.innerHTML = `<svg viewBox="${P.caja}" aria-hidden="true"><path d="${P.d}"/></svg>`; l.append(v); }
    Object.assign(i, { type: 'radio', name: nombre, value: k, id: `${nombre}-${k}`, checked: op[nombre] === k }); s.textContent = d.nombre || k[0].toUpperCase() + k.slice(1); l.prepend(i); (l.querySelector('i') || l).append(s); caja.append(l);
  }
  const pon = () => { const d = datos[op[nombre]]; if (texto) $('#' + texto).textContent = nombre === 'circuito' ? `${(bosquejo(op.circuito).largo / 1000).toFixed(1).replace('.', ',')} km. ${d.texto}` : d.texto || d.tipo; };
  caja.addEventListener('change', e => { op[nombre] = e.target.value; pon(); guardar(); if (nombre === 'coche') verCoche().catch(fallo); if (nombre === 'direccion' || nombre === 'ayuda') ajustar(); if (nombre === 'calidad') { op.fijada = true; op.ritmo = {}; guardar(); if (lista) { escena.reescalar(1); escena.ahorrar(0); escena.ponerCalidad(op.calidad); nuevoRitmo(); if (estado === 'menu') posar(); } } if (nombre === 'fluidez') nuevoRitmo(); if (nombre === 'musica') musica.volumen = VOLUMENES[op.musica].v; if (nombre === 'voces') callar(); if (nombre === 'contador') $('#fps').hidden = op.contador !== 'si'; if (nombre === 'danos' && carrera) for (const c of carrera.coches) c.soloChapa = op.danos === 'chapa'; });
  pon();
}
// Zona de la pantalla que el menú deja libre: ahí se enseña el coche
const hueco = { x: 0, y: 0 };
function medirHueco() {
  const m = $(VISTAS_MENU[op.vista]).getBoundingClientRect(), W = innerWidth, H = innerHeight; if (!m.width || $('#menu').hidden) return;
  if (W > H * 1.1) { const a = Math.min(m.right + 30, W * .8); hueco.x = (a + W) / W - 1; hueco.y = -.06; hueco.lejos = Math.max(1, .96 * H / (W - a)); } else { hueco.lejos = 1; hueco.x = 0; hueco.y = 1 - Math.max(m.top - 70, H * .2) / H; }
}
const ajustar = () => entrada.ajustar({ sensible: DIRECCION[op.direccion].recorrido, ayuda: op.ayuda === 'si' ? 1 : 0 });
function fallo(e) { averia = true; console.error(e); cargando(true); $('#cargaTexto').textContent = 'Falta un archivo del juego. Comprueba la conexión y vuelve a abrirlo.'; $('#cargaBarra').parentElement.hidden = true; }

// En el navegador del móvil, a pantalla completa y tumbado. En la aplicación ya lo está.
async function pantallaCompleta() { try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch { /* el navegador no lo permite */ } }
const vibrar = v => { if (dedo) navigator.vibrate?.(v); };
async function correr(id = null) {
  if (estado === 'carga') return; estado = 'carga'; escuela = null; if (op.vista === 'historia') op.vista = 'conquista'; ultima = id || ultima; P = op.vista === 'conquista' ? prueba(op.conquista, id || P.id) : null; if (P) horaCalle = P.hora; /* al acabar, la calle sigue a la misma hora */ const circuito = P ? P.circuito : op.circuito, modo = P ? P.modo : op.modo, mio = miCoche(); sonido.despertar(); if (dedo) pantallaCompleta(); document.activeElement?.blur();
  try {
    await esperarMundo(); const falta = trazado(circuito, P?.hora).t !== t; if (falta) { $('#menu').hidden = false; $('#marcador').hidden = true; cargando(true); }
    await prepararCircuito(circuito, P?.hora); await escena.traerCoches([mio, ...(P ? [...P.elenco.map(q => q.coche), ...(P.aliado ? [P.aliado.coche] : [])] : cochesDe(modo, mio))]); cargando(false);
  } catch (e) { fallo(e); return; }
  await empezar(modo, P ? { elenco: P.elenco, aliado: P.aliado, vueltas: P.vueltas, desde: P.desde, holgura: P.holgura } : {});
}
async function empezar(modo, extra) {
  $('#menu').hidden = true; $('#marcador').hidden = true; cerrar(); document.body.classList.toggle('tactil', dedo); montarCarrera(modo, extra);
  if (P) { const L = pendientes(op.historia, op.conquista, 'antes', P); if (L.length) { await contarEscenas(L); escena.camaraJuego.saltar(carrera.jugador); escena.pos.olvidar(); } }
  $('#marcador').hidden = false; $('#leccion').hidden = !escuela; document.body.classList.toggle('clase', !!escuela); marcador.preparar(carrera); marcador.dinero(bolsa.dinero); estado = 'juego'; entrada.activa = true; entrada.medir(); resuelta = null; finEn = 0; callar(); radio = P ? crearRadio(P, carrera) : null; ritmo.olvidar(); previo = performance.now();
  await sonido.iniciar(carrera.coches, carrera.jugador); if (carrera.estado === 'cuenta' || modo === PASEO) sonido.arrancar();
}
// Voces por radio: una frase corta con su cara, y la carrera sigue
let radio = null, hablando = 0; const caja = $('#radio');
function hablar({ quien, txt, dura }) { const Q = GENTE[quien]; hablando = dura; caja.style.setProperty('--c', Q.color); caja.querySelector('i').innerHTML = retrato(quien, 'normal'); caja.querySelector('b').textContent = Q.nombre; caja.querySelector('span').textContent = txt; caja.classList.add('ver'); sonido.pitido(1240, .05, .04); }
function callar() { hablando = 0; caja.classList.remove('ver'); }
// --- La historia: diálogos sobre la escena, con todo lo demás parado --------------
let escuela = null; const relato = crearRelato($('#relato'), { alPasar: () => sonido.pitido(480, .05, .05) });
async function contarEscenas(ids, repetidas = false) {
  const antes = estado; let va = 'nada'; estado = 'relato'; entrada.activa = false; previo = performance.now();
  for (const id of ids) { va = await relato.contar(id, repetidas); if (!repetidas) { vista(op.historia, id); guardar(); } } estado = antes; return va;
}
// Al volver al menú, lo que haya que contar
async function novedades() { const L = op.vista === 'garaje' || (op.vista === 'rapida' && op.historia.vistas.includes('prologo')) ? [] : pendientes(op.historia, op.conquista, 'menu'); if (!L.length || estado !== 'menu') return; const va = await contarEscenas(L); if (va === 'escuela') irEscuela(); else verVista(); }
// La escuela de Candelaria: la primera calle de la historia, sin rivales y con Guaci de ayudante
async function irEscuela() {
  if (estado === 'carga') return; estado = 'carga'; P = null; if (op.vista === 'rapida') op.vista = 'historia'; sonido.despertar(); if (dedo) pantallaCompleta(); document.activeElement?.blur(); const mio = miCoche(), G = ALIADOS.guaci, suyo = mio === G.coche ? G.otro : G.coche;
  try { cerrar(); $('#menu').hidden = false; $('#marcador').hidden = true; cargando(true); await esperarMundo(); await prepararCircuito('flores'); await escena.traerCoches([mio, suyo]); cargando(false); } catch (e) { fallo(e); return; }
  escuela = true; await empezar('libre', { elenco: [], aliado: { ...G, coche: suyo, rol: 'estela' } }); escuela = crearEscuela(carrera); $('#leccion .cara').innerHTML = retrato('candelaria', 'normal'); dictar();
}
function dictar(bien = false) {
  const L = escuela.leccion, c = $('#leccion'); if (!L) return; c.classList.toggle('bien', bien); c.querySelector('.cara').innerHTML = retrato('candelaria', bien ? 'risa' : 'normal'); c.querySelector('.nombre').textContent = `${escuela.indice + 1} de ${escuela.total}. ${L.titulo}`; c.querySelector('.pide').textContent = bien ? L.bien : L.txt; c.querySelector('.como').textContent = bien ? '' : dedo ? L.dedo : L.teclas;
}
function clase(q) { // lo que contesta la escuela en cada paso
  const m = escuela.memoria, c = $('#leccion'); c.querySelector('.lleno u').style.width = `${(escuela.hecha ? 1 : escuela.avance) * 100}%`;
  if (Number.isFinite(m.falta) && !escuela.hecha) { const t = `Próximo arco a ${Math.round(m.falta / 10) * 10} m`; if (c.querySelector('.como').textContent !== t) c.querySelector('.como').textContent = t; }
  if (q === 'bien') { dictar(true); sonido.pitido(880, .25, .2); vibrar(30); } if (q === 'otra') dictar(); if (q === 'fin') finEscuela();
}
async function finEscuela() {
  const primera = !op.historia.escuela; op.historia.escuela = true; escuela = null; entrada.activa = false; $('#marcador').hidden = true; if (primera) ganar(bolsa, 400); guardar(); await contarEscenas(['escuela:fin'], !primera); op.vista = 'conquista'; alMenu();
}
$('#leccion .pasar').onclick = () => { if (estado === 'juego' && escuela?.saltar) clase(escuela.saltar()); };

// --- La ciudad abierta: sitios marcados y paseo entre carreras ------------------
let posado = null, ultima = null, horaCalle = 'tarde'; // dónde está mi coche en la ciudad
function sitiosDe() {
  const e = op.conquista, L = [], pon = (id, ruta, corre, q) => { const v = bosquejo(ruta); let i = Math.round((60 + corre * v.largo) / v.paso) % v.n; for (let n = 0; n < 12 && L.some(s => (s.x - v.x[i]) ** 2 + (s.z - v.z[i]) ** 2 < 42 ** 2); n++) i = (i + Math.round(44 / v.paso)) % v.n; /* dos pruebas que salen del mismo sitio se ponen una detrás de otra */ L.push({ id, x: v.x[i], z: v.z[i], rumbo: Math.atan2(v.tx[i], v.tz[i]), ...q }); };
  // En la calle, cada prueba está donde se sale. Lo que ya has ganado se puede repetir
  for (const [z, Z] of Object.entries(ZONAS_MAPA)) { const d = dueno(e, z), pulso = e.pulso?.zona === z; for (const q of Z.pruebas) pon(q.id, q.circuito, q.desde || 0, { zona: z, nombre: `${Z.nombre}: ${MODOS[q.modo].nombre}`, accion: e.hechas[q.id] ? 'Repetir' : 'Correr', color: e.hechas[q.id] ? '#3fe6d2' : BANDAS[Z.banda].color, dueno: d }); if (pulso) { const p = prueba(e, z); pon(p.id, p.circuito, .02, { zona: z, nombre: `Defiende ${Z.nombre}`, accion: 'Defender', color: '#ff4a5f' }); } }
  for (const b in BANDAS) if (dueloListo(e, b)) { const p = prueba(e, retoDe(e, b)); pon(p.id, p.circuito, .5, { nombre: p.nombre, accion: 'Retar', color: '#ffffff' }); }
  if (terminada(e)) { for (const q of CALDERA.pruebas) pon(q.id, q.circuito, q.desde || 0, { nombre: `La Caldera: ${BANDAS[q.banda].jefe}`, accion: e.hechas[q.id] ? 'Repetir' : 'Correr', color: e.hechas[q.id] ? '#3fe6d2' : '#ff6a5a' }); if (polvoListo(e)) pon('vuelta', 'anillo', 0, { nombre: 'La Vuelta de Calima', accion: 'Correr', color: '#ffffff' }); }
  const g = trazado(PASEO).t.plano.calleEn(0, 0, {}); L.push({ id: 'garaje', x: g.x, z: g.z, rumbo: Math.atan2(g.tx, g.tz), nombre: 'Garaje', accion: 'Entrar', color: '#ffc21a' }); return L;
}
async function pasear(sitio = posado, destino = null) {
  if (estado === 'carga') return; estado = 'carga'; P = null; escuela = null; op.vista = 'conquista'; sonido.despertar(); if (dedo) pantallaCompleta(); document.activeElement?.blur();
  try {
    await esperarMundo(); if (!escena.urbe) { $('#menu').hidden = false; $('#marcador').hidden = true; cargando(true); }
    await prepararCircuito(PASEO, horaCalle); await escena.traerCoches([miCoche(), ...TRAFICO]); cargando(false);
  } catch (e) { fallo(e); return; }
  const sitios = sitiosDe(); await empezar(PASEO, { sitio, sitios, trafico: escena.calidad === 'baja' ? 3 : 5, semilla: 1 + Math.floor(Math.random() * 1e6) });
  const va = sitios.find(s => s.id === destino) || sitios.find(s => s.id === op.conquista.pulso?.zona + '.d') || sitios.find(s => /^(cara|duelo):/.test(s.id)) || (terminada(op.conquista) && sitios.find(s => (s.id === 'vuelta' || s.id.startsWith('final.')) && !op.conquista.hechas[s.id])) || sitios.filter(s => s.id !== 'garaje' && s.id !== ultima && !op.conquista.mias.includes(s.zona)).sort((a, b) => Math.hypot(a.x - carrera.jugador.x, a.z - carrera.jugador.z) - Math.hypot(b.x - carrera.jugador.x, b.z - carrera.jugador.z))[0] || null;
  carrera.ir(va); if (va) marcador.avisar(`Hacia ${va.nombre}`, '', 2400);
}
const guardarSitio = () => { const c = carrera?.jugador; if (c && t?.plano && t.plano.en(c.x, c.z)) posado = { x: c.x, z: c.z, rumbo: c.rumbo }; };
function aceptar() { const s = carrera.junto; if (estado !== 'juego' || carrera.modo !== PASEO || !s || carrera.jugador.vel > 45) return; guardarSitio(); if (s.id === 'garaje') alGaraje(); else correr(s.id); }
function alGaraje() { guardarSitio(); enTaller = op.conquista.coche; volver = 'conquista'; op.vista = 'garaje'; alMenu(); }
function alMenu() { guardarSitio(); escena.pos.olvidar(); cerrar(); escuela = null; estado = 'menu'; entrada.activa = false; $('#marcador').hidden = true; $('#menu').hidden = false; P = null; verVista(); escena.traerCoches([miCoche()]).then(() => { if (estado === 'menu') { posar(); medirHueco(); return novedades(); } }).catch(fallo); }
let luego = null; const panel = $('#panel'); const cerrar = () => { if (panel.open) panel.close(); };
function abrir(titulo, cuerpo, conSeguir, conAjustes = conSeguir) { $('#ajustes').hidden = !conAjustes; $('#panelListo').hidden = estado !== 'menu'; const libre = carrera?.modo === PASEO; for (const q of ['Repetir', 'Menu']) $('#panel' + q).hidden = estado === 'menu' || (q === 'Repetir' && libre); $('#panelPasear').hidden = !P || conSeguir || estado === 'menu'; $('#panelGaraje').hidden = estado === 'menu' || !(P && !conSeguir || libre); $('#panelMenu').textContent = P || libre ? 'Volver al mapa' : 'Salir al menú'; const gano = estado !== 'pausa' && resuelta?.gana; luego = gano && P?.id.startsWith('cara:') && dueloListo(op.conquista, P.banda) ? 'duelo:' + P.banda : null; $('#panelRepetir').textContent = luego ? 'Tirar del hilo' : 'Repetir'; if (gano && P?.modo === 'duelo' && !P.final) $('#panelRepetir').hidden = true; $('#panelTitulo').textContent = titulo; $('#panelCuerpo').replaceChildren(...cuerpo); $('#panelSeguir').hidden = !conSeguir; if (!panel.open) panel.showModal(); panel.scrollTop = 0; }
function pausar() { estado = 'pausa'; entrada.activa = false; abrir('Pausa', [], true); }
function seguir() { cerrar(); estado = 'juego'; entrada.activa = true; escena.pos.olvidar(); ritmo.olvidar(); }
const nodo = (et, txt, clase) => { const n = document.createElement(et); if (txt !== undefined) n.textContent = txt; if (clase) n.className = clase; return n; };
let ultimoRoce = 0;
const roto = () => { const { cuenta: n, caidas: d, racha: { mejor: m } } = carrera.destrozos; return `Destrozos: ${n}${d ? `, y ${d === 1 ? 'una estructura' : d + ' estructuras'} al suelo` : ''}.${m >= 4 ? ` Mejor racha: ${m} seguidos.` : ''}`; };
let resuelta = null; // lo que ha movido esta prueba en la conquista: se cuenta una sola vez
function resolverPrueba() {
  const c = carrera.jugador, M = carrera.modo; if (!P || resuelta) return;
  {
    const m = P.marcas ? medalla(P, c.tiempoFin) : 0, puesto = P.marcas ? m : M === 'puertas' ? carrera.agotado ? 4 : 1 : carrera.puestoEquipo(), gana = M === 'duelo' ? carrera.ganaHilo : M === 'puertas' ? !carrera.agotado : superada(P, puesto);
    if (P.id === 'vuelta' && gana) op.historia.vueltas++; const dinero = ganar(bolsa, premio(P, puesto, { gana, dureza: DUREZAS[op.dureza].pago, repetida: repetida(op.conquista, P) }));
    resuelta = { puesto, gana, medalla: m, dinero, frases: contar(op.conquista, resolver(op.conquista, P, { puesto, gana })) }; guardar();
  }
}
// Primero se resuelve la prueba, después habla quien tenga algo que decir y al final salen los números
async function terminar() { estado = 'final'; callar(); entrada.activa = false; resolverPrueba(); const L = P ? pendientes(op.historia, op.conquista, 'despues', P, resuelta) : []; if (L.length) { $('#marcador').hidden = true; await contarEscenas(L); } resultado(); }
function resultado() {
  const c = carrera.jugador, M = carrera.modo;
  if (P) {
    const L = resuelta.frases.map(f => { const n = nodo('p', f.txt, f.bien ? 'bien' : f.mal ? 'mal' : ''); if (f.barra) { const i = nodo('i', undefined, 'subida'), u = nodo('u'); u.style.width = f.barra[resuelta.vista ? 1 : 0] + '%'; i.append(u); n.append(i); if (!resuelta.vista) requestAnimationFrame(() => requestAnimationFrame(() => { u.style.width = f.barra[1] + '%'; })); } return n; });
    const pg = nodo('p', undefined, 'paga'); pg.append(nodo('span', `Ganas dinero. Tienes ${miles(bolsa.dinero)}`), nodo('b', `+${miles(resuelta.dinero)}`)); L.unshift(pg);
    resuelta.vista = true; const cab = P.marcas ? [nodo('b', tiempo(c.tiempoFin), 'grande')] : M === 'duelo' || M === 'caza' ? [] : [listaPuestos()];
    if (M === 'puertas') cab.splice(0, 1, nodo('b', carrera.agotado ? `${carrera.puerta} de ${carrera.puertas.length}` : tiempo(c.tiempoFin), 'grande'));
    return abrir(P.id === 'vuelta' && resuelta.gana ? 'La Vuelta es tuya' : M === 'caza' ? resuelta.gana ? 'Atrapado' : 'Se ha escapado' : M === 'puertas' ? resuelta.gana ? 'Todas las puertas' : 'Sin tiempo' : M === 'duelo' ? resuelta.gana ? 'El hilo es tuyo' : 'Se rompió el hilo' : P.marcas ? ['Sin medalla', 'Oro', 'Plata', 'Bronce'][resuelta.medalla] : c.fuera ? 'Fuera' : resuelta.gana ? 'Primero' : `Puesto ${resuelta.puesto}`, [...cab, ...L, nodo('p', roto(), 'nota ver')], false);
  }
  if (M === 'puertas') return abrir(carrera.agotado ? 'Sin tiempo' : 'Todas las puertas', [nodo('b', carrera.agotado ? `${carrera.puerta} de ${carrera.puertas.length}` : tiempo(c.tiempoFin), 'grande'), nodo('p', roto())], false);
  if (M === 'crono') return abrir('Tiempo', [nodo('b', tiempo(c.tiempoFin), 'grande'), nodo('p', roto())], false);
  if (M === 'duelo') return abrir(carrera.ganaHilo ? 'El hilo es tuyo' : 'Se rompió el hilo', [nodo('p', roto())], false);
  if (M === 'caza') return abrir(c.puesto === 1 ? 'Atrapado' : 'Se ha escapado', [nodo('p', roto())], false);
  abrir(c.fuera ? 'Fuera' : c.puesto === 1 ? 'Primero' : `Puesto ${c.puesto}`, [listaPuestos(), nodo('p', `${M === 'circuito' ? `Mejor vuelta: ${tiempo(c.mejorVuelta)}. ` : ''}${roto()}`)], false);
}
function listaPuestos() {
  const ol = nodo('ol'); carrera.orden.forEach((o, i) => { const li = nodo('li', undefined, o.esJugador ? 'yo' : o.equipo ? 'eq' : ''); li.append(nodo('b', i + 1), nodo('span', o.nombre), nodo('span', carrera.radares ? `${miles(carrera.cuentaRadar(o))} km/h` : o.fuera ? 'fuera' : o.tiempoFin ? carrera.modo === 'eliminacion' ? 'aguanta' : tiempo(o.tiempoFin) : 'en pista')); ol.append(li); }); return ol;
}
panel.addEventListener('cancel', e => { e.preventDefault(); if (estado === 'pausa') seguir(); else if (estado === 'menu') cerrar(); });
$('#panelListo').onclick = cerrar; $('#ajustesArriba').onclick = () => abrir('Ajustes', [], false, true);
$('#panelSeguir').onclick = seguir; $('#panelRepetir').onclick = () => { cerrar(); escuela ? irEscuela() : correr(luego || P?.id); }; $('#panelMenu').onclick = alMenu; $('#panelPasear').onclick = () => { guardarSitio(); cerrar(); pasear(posado); }; $('#panelGaraje').onclick = alGaraje; $('#invita').onclick = aceptar; $('#botonPausa').onclick = () => estado === 'juego' && pausar();
$('#opciones').addEventListener('submit', e => { e.preventDefault(); correr(); });

function atender(x) {
  escena.suceso(x);
  if (x.tipo === 'cuenta') { marcador.cuenta(String(x.seg)); sonido.pitido(440, .28); }
  if (x.tipo === 'atajo' && x.coche.esJugador) sonido.pitido(700, .16, .10);
  if (x.tipo === 'radar' && x.coche.esJugador) { marcador.avisar(`${Math.round(x.vel)} km/h`, 'bien', 1500); sonido.pitido(1180, .12, .2); }
  if (x.tipo === 'atrapado') { marcador.avisar(`${x.coche.nombre}, atrás`, 'bien', 2200); sonido.pitido(920, .3, .22); }
  if (x.tipo === 'puerta') { marcador.avisar(`+${x.da.toFixed(0)} s`, 'bien', 1300); sonido.pitido(760, .2, .2); }
  if (x.tipo === 'salida') { marcador.cuenta('Ya'); sonido.pitido(880, .6, .28); }
  if (x.tipo === 'vuelta') marcador.avisar(`${x.vuelta === carrera.vueltas ? 'Última vuelta' : 'Vuelta ' + x.vuelta}  ${tiempo(x.tiempo)}`, '', 2600);
  if (x.tipo === 'derrape') marcador.avisar(`+${miles(x.puntos)}`, '', 1200);
  if (x.tipo === 'cadenaRota') marcador.avisar('Derrape perdido', 'mal', 1200);
  if (x.tipo === 'muro' && x.coche.esJugador && x.fuerza > 2) { sonido.golpe(x.fuerza / 15, { lado: x.lado }); vibrar(Math.min(90, 14 + x.fuerza * 6)); }
  if (x.tipo === 'choque') { const yo = carrera.jugador, mio = x.a === yo || x.b === yo, o = x.a === yo ? x.b : x.a, dx = o.x - yo.x, dz = o.z - yo.z, d = Math.hypot(dx, dz), lado = (-dx * Math.cos(yo.rumbo) + dz * Math.sin(yo.rumbo)) / (d + 1); if (mio) { sonido.golpe(x.fuerza / 13, { lado }); vibrar(30); } else if (d < 60) sonido.golpe(x.fuerza / 16, { lado, lejos: d }); }
  if (x.tipo === 'aterriza' && x.coche.esJugador) { sonido.aterrizar(x.fuerza / 11); vibrar(Math.min(60, x.fuerza * 7)); }
  if (x.tipo === 'rompe' && x.coche.esJugador) { sonido.romper(x.clase, Math.min(1, .25 + x.fuerza / 55)); vibrar(Math.min(60, 10 + x.piezas * 4)); }
  if (x.tipo === 'empuja') { const c = carrera.jugador, d = x.coche === c ? 0 : Math.hypot(x.x - c.x, x.z - c.z); if (d < 70) { if (x.arbol) { sonido.romper('madera', 1); sonido.golpe(x.fuerza / 20, { lejos: d }); } else sonido.golpe(x.fuerza / 14, { lejos: d }); if (!x.arbol) for (const k of [0, 1, 2, 3]) setTimeout(() => sonido.pitido(k % 2 ? 620 : 780, .16, .10 / (1 + d * .06)), 420 + k * 260); } if (!d) vibrar(45); }
  if (x.tipo === 'cae') { const d = Math.hypot(x.x - carrera.jugador.x, x.z - carrera.jugador.z); if (d < 80) sonido.derrumbe(.45 / (1 + d * .03)); }
  if (x.tipo === 'explota') { const c = carrera.jugador, dx = x.x - c.x, dz = x.z - c.z, d = Math.hypot(dx, dz); if (d < 220) { const v = 1 / (1 + d * .025), lado = (-dx * Math.cos(c.rumbo) + dz * Math.sin(c.rumbo)) / (d + 4) * .6; sonido.derrumbe(v); sonido.suena('petardo', 1.3 * v, { r: .42, lado }); sonido.suena('choque', .9 * v, { r: .7, lado, tarda: .02 }); if (d < 30) vibrar([90, 30, 60]); } }
  if (x.tipo === 'pared' && x.coche.esJugador) sonido.romper(x.casa ? 'cristal' : 'piedra', Math.min(1, x.fuerza / 26));
  if (x.tipo === 'chorro') { const c = carrera.jugador, d = Math.hypot(x.x - c.x, x.z - c.z); if (d < 70) sonido.suena('chapuzon', .55 / (1 + d * .05), { r: 1.25 }); }
  if (x.tipo === 'racha') { marcador.avisar(`Destrozo x${x.n}`, 'bien', 1300); sonido.pitido(560 + Math.min(12, x.n) * 40, .16, .18); }
  if (x.tipo === 'roza' && carrera.tiempo - ultimoRoce > .12) { ultimoRoce = carrera.tiempo; sonido.romper(x.clase, Math.min(.7, x.fuerza / 40)); }
  if (x.tipo === 'derrumbe') { const c = carrera.jugador, d = Math.hypot(x.x - c.x, x.z - c.z); if (d < 150) sonido.derrumbe(1 / (1 + d * .02)); if (x.coche.esJugador) { marcador.avisar(`${x.nombre} al suelo`, '', 2000); vibrar([60, 40, 120]); } }
  if (x.tipo === 'roto') {
    const yo = carrera.jugador, d = Math.hypot(x.coche.x - yo.x, x.coche.z - yo.z); if (x.coche === yo || d < 90) { sonido.golpe(1, { lejos: d }); sonido.romper('cristal', x.coche === yo ? 1 : .5); }
    if (x.coche === yo) { marcador.avisar('Coche roto', 'mal', 2600); vibrar([120, 50, 160]); } else if (x.mio) { marcador.avisar(`${x.coche.nombre}, coche roto`, 'bien', 1900); sonido.pitido(620, .2, .2); }
  }
  if (x.tipo === 'repuesto') { escena.camaraJuego.saltar(x.coche); escena.pos.olvidar(); marcador.avisar('De vuelta a la pista', '', 1400); }
  if (x.tipo === 'atajo' && x.coche.esJugador) marcador.avisar(x.atajo.nombre, '', 1800);
  if (x.tipo === 'apoyo') { marcador.avisar(`${x.nombre}: ${ROLES[x.rol].nombre}`, 'bien', 1800); sonido.pitido(520, .18, .2); vibrar(25); }
  if (x.tipo === 'eliminado') { marcador.avisar(x.coche.esJugador ? 'Te han echado' : `${x.nombre}, fuera`, x.coche.esJugador ? 'mal' : '', 1800); sonido.pitido(300, .35, .22); }
  if (x.tipo === 'agua' && x.coche.esJugador) { marcador.avisar('Al agua', 'mal', 1500); sonido.suena('chapuzon', 1); vibrar(120); }
  if (x.tipo === 'fin') { finEn = 2.4; sonido.pitido(660, .9, .25); }
}

// Fluidez: la resolución se adapta sola; el nivel de detalle solo baja si el jugador no lo ha elegido
function nuevoRitmo(ya = lista) {
  if (!ya) return; const g = op.ritmo.calidad === op.calidad ? op.ritmo : {}; ritmo = crearRitmo({ meta: op.fluidez === '30' ? 1000 / 30 : 1000 / 60, escala: g.escala ?? 1, ahorro: g.ahorro, fijada: op.fijada }); escena.reescalar(ritmo.escala); escena.ahorrar(ritmo.ahorro);
}
function vigilar(ms) {
  const que = ritmo.paso(ms); if (ritmo.media && !$('#fps').hidden) $('#fps').textContent = `${Math.round(1000 / ritmo.media)} FPS, ${escena.medidas.join(' × ')}`; if (!que) return;
  if (que === 'baja') { if (escena.calidad === 'baja') return; op.calidad = { maxima: 'alta', alta: 'media' }[escena.calidad] || 'baja'; escena.ponerCalidad(op.calidad); const i = $('#calidad-' + op.calidad); if (i) i.checked = true; }
  escena.reescalar(ritmo.escala); escena.ahorrar(ritmo.ahorro); op.ritmo = { calidad: op.calidad, escala: +ritmo.escala.toFixed(3), ahorro: ritmo.ahorro }; guardar();
}

let conEquipo = false, aviso = 0; const compas = crearCompas();
function bucle(ahora) {
  requestAnimationFrame(bucle); compas.aviso(ahora - aviso); aviso = ahora; if (!toca(ahora - previo, op.fluidez === 'max' ? 0 : +op.fluidez)) return;
  const ms = ahora - previo, dt = compas.paso(ms) / 1000; previo = ahora;
  if (document.hidden || estado === 'carga' || !lista) return;
  if (estado === 'juego') {
    const m = entrada.leer(); if (m.equipo && !conEquipo && carrera.modo === PASEO) aceptar(); conEquipo = m.equipo; if (estado !== 'juego') return; escena.camaraJuego.atras = m.atras;
    const F = FRENADAS[op.frenada], yo = carrera.jugador, corre = !t.paseo && carrera.estado !== 'cuenta';
    carrera.avanzar(dt, F.k && corre && !m.atras ? asistir(m, yo, apuro(yo, t, linea, F.margen), F.k) : m); for (const x of carrera.sucesos) atender(x); if (escuela?.paso) { clase(escuela.paso(dt, m, carrera.sucesos)); if (estado !== 'juego') return; } if (radio && op.voces === 'si') { const q = radio.paso(dt, carrera.sucesos); if (q) hablar(q); } if (hablando > 0 && (hablando -= dt) <= 0) callar(); carrera.sucesos.length = 0;
    marcador.pintar(carrera);
    if (carrera.contramano > 1.2) marcador.avisar('Sentido contrario', 'mal', 500);
    if (finEn > 0 && (finEn -= dt) <= 0) { terminar(); return; }
    vigilar(ms);
  } else if (estado === 'final') {
    const antes = carrera.coches.filter(c => c.tiempoFin).length; carrera.avanzar(dt, {}); carrera.sucesos.length = 0;
    if (['circuito', 'travesia', 'tropel'].includes(carrera.modo) && carrera.coches.filter(c => c.tiempoFin).length !== antes) resultado();
  }
  if (!tapado()) escena.dibujar(carrera, estado === 'pausa' ? 0 : dt, { presentacion: estado === 'menu' || estado === 'final' || estado === 'relato', movimiento: estado === 'juego' || estado === 'final', guia: op.guia === 'si' && estado === 'juego' ? linea : null, hueco: estado === 'menu' ? hueco : undefined });
  sonido.actualizar(estado === 'juego' || estado === 'final', carrera.zona(), escena.camaraJuego); musica.actualizar(estado, carrera, P);
}

// Botón Atrás de Android: devuelve true si el juego lo ha usado
globalThis.calimaAtras = () => { if (relato.abierto) relato.saltar(); else if (estado === 'juego') pausar(); else if (estado === 'pausa' || estado === 'final') alMenu(); else return false; return true; };

try {
  const crear = () => crearEscena($('#lienzo'), { calidad: op.calidad, calma, reducidas: op.calidad === 'baja' || (navigator.deviceMemory || 8) <= 3, progreso: avance });
  const mapa = crearMapaIsla($('#conquista'), { dureza: () => op.dureza, alCorrer: correr, alIr: id => pasear(posado, id), alCambiar: () => { guardar(); verCoche().catch(fallo); } });
  const garaje = crearPanelGaraje($('#garaje'), { estado: () => ({ id: enTaller, garaje: op.garaje, bolsa }), alPagar: (id, seVe) => { if (bolsa.coches.includes(id)) op.conquista.coche = id; guardar(); pintarDinero(); sonido.pitido(740, .16, .2); if (seVe) escena.vestir(miEstilo(id)); }, alElegir: id => { probado(); enTaller = id; if (volver === 'conquista' && bolsa.coches.includes(id)) op.conquista.coche = id; if (volver === 'rapida') { op.coche = id; $('#coche-' + id).checked = true; $('#cocheTexto').textContent = COCHES[id].tipo; } guardar(); verCoche().catch(fallo); }, alCambiar: seVe => { guardar(); if (seVe) escena.vestir(miEstilo(enTaller)); }, alMirar: (v, parte) => { const O = escena.camaraJuego.orbita; escena.camaraJuego.orbita = { ...v, x: O?.x, y: O?.y, z: O?.z, nueva: !O }; escena.luzTaller = parte === 'Luces' ? .85 : 0; } });
  const historia = crearPanelHistoria($('#historia'), { estado: () => ({ h: op.historia, e: op.conquista }), alCorrer: correr, alEscuela: irEscuela, alVer: id => contarEscenas([id], true).then(() => verVista()) });
  // Lo que te has probado sin pagar no sale del garaje
  const probado = () => { if (enTaller) op.garaje[enTaller] = soloPagado(bolsa, enTaller, op.garaje[enTaller]); }, pintarDinero = () => { $('#dinero b').textContent = miles(bolsa.dinero); $('#dinero').hidden = op.vista === 'rapida'; };
  verVista = () => { if (!escena && (op.vista === 'rapida' || op.vista === 'garaje')) return; pintarDinero(); for (const [k, q] of Object.entries(VISTAS_MENU)) $(q).hidden = op.vista !== k; if (op.vista === 'garaje') garaje.mostrar(); else if (escena) { escena.camaraJuego.orbita = null; escena.luzTaller = 0; } if (op.vista === 'historia') historia.mostrar(); $('#menu').classList.toggle('mapa', op.vista === 'conquista' || op.vista === 'historia'); $('#menu').classList.toggle('taller', op.vista === 'garaje'); for (const b of document.querySelectorAll('#pestanas [data-vista]')) b.setAttribute('aria-pressed', b.dataset.vista === op.vista); if (op.vista === 'conquista') mapa.mostrar(op.conquista); medirHueco(); };
  for (const b of document.querySelectorAll('#pestanas [data-vista]')) b.onclick = async () => { if (b.dataset.vista === op.vista || estado === 'carga') return; if (!lista && (b.dataset.vista === 'garaje' || b.dataset.vista === 'rapida')) { estado = 'carga'; try { await esperarMundo(); } catch (e) { fallo(e); return; } cargando(false); estado = 'menu'; } if (op.vista === 'garaje') probado(); if (b.dataset.vista === 'garaje') { enTaller = miCoche(); volver = op.vista; } op.vista = b.dataset.vista; guardar(); $('#menu').scrollTop = 0; verVista(); verCoche().catch(fallo); };
  // Girar el coche con el dedo o el ratón en la parte libre de la pantalla
  let agarre = null; const zona = $('#menu');
  zona.addEventListener('pointerdown', e => { if (op.vista !== 'garaje' || e.target !== zona || estado !== 'menu') return; const O = escena.camaraJuego.orbita; agarre = { x: e.clientX, y: e.clientY, a: O.a, h: O.h }; zona.setPointerCapture(e.pointerId); });
  zona.addEventListener('pointermove', e => { const O = escena.camaraJuego.orbita; if (!agarre || !O) return; O.a = agarre.a - (e.clientX - agarre.x) * .009; O.h = Math.max(.45, Math.min(2.6, agarre.h + (e.clientY - agarre.y) * .008)); });
  for (const f of ['pointerup', 'pointercancel']) zona.addEventListener(f, () => { agarre = null; });
  opciones('modos', 'modo', MODOS, 'modoTexto'); opciones('coches', 'coche', COCHES, 'cocheTexto'); opciones('calidades', 'calidad', CALIDADES); opciones('durezas', 'dureza', DUREZAS, 'durezaTexto'); opciones('direcciones', 'direccion', DIRECCION); opciones('ayudas', 'ayuda', AYUDA); opciones('frenadas', 'frenada', FRENADAS, 'frenadaTexto'); opciones('guias', 'guia', AYUDA); opciones('fluideces', 'fluidez', FLUIDEZ); opciones('contadores', 'contador', AYUDA); opciones('danos', 'danos', DANOS); opciones('musicas', 'musica', VOLUMENES); opciones('voces', 'voces', AYUDA); $('#fps').hidden = op.contador !== 'si'; ajustar();
  // Carrera rápida: circuito, coche y prueba, cada cosa en su paso. Los circuitos van por zonas
  const montarRapida = () => {
  opciones('circuitos', 'circuito', CIRCUITOS, 'circuitoTexto'); const GRUPOS = { ciudad: ['Ciudad', k => RUTAS[k] && !RUTAS[k].isla], isla: ['Isla', k => RUTAS[k]?.isla], sueltos: ['Fuera del mapa', k => !RUTAS[k]] }, grupos = $('#grupos'), pulsa = (caja, b) => { for (const o of caja.children) o.setAttribute('aria-pressed', o === b); };
  const verPaso = p => { for (const f of document.querySelectorAll('#opciones fieldset[data-paso]')) f.hidden = f.dataset.paso !== p; pulsa($('#pasos3'), $(`#pasos3 [data-paso=${p}]`)); $('#circuitoTexto').hidden = p !== 'circuito'; medirHueco(); }, verGrupo = q => { for (const i of document.querySelectorAll('#circuitos input')) i.parentElement.hidden = !GRUPOS[q][1](i.value); pulsa(grupos, $('#grupo-' + q)); };
  for (const [q, [txt]] of Object.entries(GRUPOS)) { const b = document.createElement('button'); b.type = 'button'; b.id = 'grupo-' + q; b.textContent = txt; b.onclick = () => verGrupo(q); grupos.append(b); }
  for (const b of $('#pasos3').children) b.onclick = () => verPaso(b.dataset.paso); verGrupo(Object.keys(GRUPOS).find(q => GRUPOS[q][1](op.circuito))); verPaso('circuito');
  };
  addEventListener('resize', () => { if (escena) { escena.tamano(); escena.pos.olvidar(); } medirHueco(); });
  // La música arranca con el primer toque, que es cuando el navegador lo permite, y calla si el juego se esconde
  musica.volumen = VOLUMENES[op.musica].v; for (const g of ['pointerdown', 'keydown']) addEventListener(g, () => sonido.despertar(), { capture: true }); document.addEventListener('visibilitychange', () => sonido.dormir(document.hidden));
  const levantar = async () => {
    escena = await crear(); await prepararCircuito(op.vista === 'rapida' ? op.circuito : PASEO); await respiro(); for (const k in CIRCUITOS) { bosquejo(k); if (apurado()) await respiro(); } montarRapida(); await respiro(); let id; do { id = miCoche(); await escena.traerCoches([id]); } while (id !== miCoche()); if (escena.calidad !== op.calidad) escena.ponerCalidad(op.calidad);
    await respiro(); nuevoRitmo(true); posar(); lista = true; medirHueco(); sonido.cargar(); musica.cargar(); requestAnimationFrame(a => { previo = a; bucle(a); });
  };
  // Con el mapa delante, el menú sale en cuanto está dibujado y la isla se levanta por detrás. La carrera rápida enseña el coche, así que espera a que esté todo
  if (op.vista === 'rapida') { await levantar(); cargando(false); estado = 'menu'; verVista(); novedades().catch(fallo); }
  else {
    await new Promise(r => setTimeout(r, 30)); verVista(); cargando(false); estado = 'menu'; performance.mark('menu'); listo = new Promise(r => setTimeout(r, 60)).then(levantar); listo.catch(() => {}); novedades().catch(fallo); await listo;
  }
  performance.mark('mundo');
  globalThis.calima = { escena, entrada, op, musica, get radio() { return radio; }, get t() { return t; }, get linea() { return linea; }, get carrera() { return carrera; }, get estado() { return estado; }, correr, pasear, aceptar, irEscuela, get escuela() { return escuela; } };
} catch (e) {
  averia = true; console.error(e); if (relato.abierto) relato.saltar(); estado = 'carga'; cargando(true); $('#cargaTexto').textContent = 'No se ha podido iniciar el juego. Hace falta conexión la primera vez y un navegador con WebGL 2 y aceleración gráfica.'; $('#cargaBarra').parentElement.hidden = true;
}
if ('serviceWorker' in navigator && location.protocol === 'https:' && !location.hostname.endsWith('androidplatform.net')) navigator.serviceWorker.register('trabajador.js').catch(() => { /* sin instalación */ });
