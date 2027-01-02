// Arranque y bucle de la partida. No hay menús: se conduce por la isla y todo se hace parando, pasando o derrapando en su sitio.
import { apurado, respiro } from './ceder.js';
import { alturaEn, bosquejo, crearTrazada, crearTrazado, localizar } from './trazado.js';
import { COCHES, recolocar } from './fisica.js';
import { crearCarrera, cochesDe, MODOS } from './carrera.js';
import { crearRodaje, cobrarRodaje } from './rodaje.js';
import { prepararCallejero } from './callejero.js';
import { cambiarTrafico, crearPaseo, TRAFICO, trazadoPaseo } from './paseo.js';
import { ganar, INICIAL, mejorar, montaje, nota, premio, respetar, soloPagado } from './economia.js';
import { CIRCUITOS as MONTE } from './circuitos.js';
import { RUTAS, ruta } from './rutas.js';
import { CALIDADES, crearEscena } from './escena.js';
import { crearEntrada } from './entrada.js';
import { crearSonido } from './sonido.js';
import { crearMarcador, miles, plano, tiempo } from './marcador.js';
import { VISTAS } from './camara.js';
import { ALIADOS, avance as cuantaIsla, BANDAS, completarSecundaria, CORREDOR_DE, deAntes, esReclutable, medalla, nombreRango, observar, prueba, puestoJugador, repetida, resolver, revisar, ROLES, socio, superada, tablaRanking, TOP_PRO, TOTAL_RANKING, visitar } from './conquista.js';
import { copaDe, COPAS, cuadroDe, DISTRITOS, elegirCopa, GRANDES, inscritos, reparto, rivalDe } from './liga.js';
import { ABANDONA, PASAN, porPuntos, RONDAS, TIPOS } from './torneos.js';
import { ataque, comoSeGana, falta, filasCrono, fraseCrono, hojaCruce, hojaCuadro } from './hojas-copa.js';
import { ficharPiloto, INFO_PISOS, MAX_MIEMBROS, pisoLibreDe } from './banda.js';
import { guiaDe } from './tutoriales.js';
import { sinVer } from './novedades.js';
import { crearCartel, deLaPieza } from './cartel.js';
import { LEGENDARIAS } from './componentes.js';
import { claseCoche, CLASES_COCHE } from './niveles.js';
import { COCHE_INVENCIBLE, premiosDe } from './premios.js';
import { abierto, cuando, empezando, pasoDe, piezasDe, planDe, porExplicar, secundaria, secundariaDe } from './camino.js';
import { opciones as apuestas } from './apuestas.js';
import { crearOjo, MANIAS } from './manias.js';
import { crearVida } from './vida.js';
import { crearDesafios, desafiosDe, TOPE_ESTRELLAS } from './desafios.js';
import { crearEncargos } from './encargos.js';
import { comoSeJuega } from './ayuda-juego.js';
import { contar, crearMapaIsla } from './mapa-isla.js';
import { CUANTOS, descubrir, pisando, TROFEO } from './atajos.js';
import { dondeSalir, revisarSitio, sitioDeCoche } from './regreso.js';
import { svg as icono } from './iconos.js';
import { emblema, trofeo } from './logos.js';
import { COMO, consejo, flecha, paso } from './primeros.js';
import { afinar, conOxido, deLona, revisarEstilo, revisarGaraje, SERIE } from './garaje.js';
import { apuro, asistir, FRENADAS } from './ayudas.js';
import { CALOR, crearCompas, crearFreno, crearRitmo, calidadDeSerie, refrescos, SIGUIENTE, toca, topeCuarenta, topeLento, topeDeCalor, topeDeEstado, topeParejo, OCIO, ocioso } from './ritmo.js';
import { ESCENAS, GENTE, lineasDe, pendientes, revisarHistoria, siguiente, vista } from './historia.js';
import { crearCharla, frasesDe } from './charla.js';
import { crearMostrador } from './mostrador.js';
import { crearTiendas } from './opciones.js';
import { anfitrion, plazas, sitiosDe, tiendasDe, TIENDAS } from './lugares.js';
import { CONDUCE, vestirJefe } from './jefes.js';
import { crearCareo } from './careo.js';
import { crearBustos } from './personas.js';
import { crearRadio, vocesDe } from './radio.js';
import { crearMusica, VOLUMENES } from './musica.js';
import { BASICAS, crearEscuela, enPista, quedaPorContar } from './escuela.js';
import { crearEditor } from './editor.js';
import { conNombre, nombreDe, nombreEntero, revisarAspecto } from './aspecto.js';
import { traerGente, vestirYo } from './personas.js';
import { bajar } from './recursos.js';
import { VERSION } from './version.js';
import { decir, IDIOMA, IDIOMAS, nombrePropio, ponerIdioma } from './idioma.js';
import { hacerCopia, leerCopia, nombreCopia, resumen, TOPE as TOPE_COPIA } from './copia.js';
import { escribirOpinion, revisarCuenta } from './opinion.js';
import { abrirArchivo, compartir, guardarArchivo, mirarVersion, ponerVersion } from './fuera.js';
import { crearFiesta } from './fiesta.js';
import { hipo } from './hipo.js';
import { crearRetrovisor, RETROVISOR, sensorTrasero } from './retrovisor.js';
import { crearPausa } from './pausa.js';

const CIRCUITOS = { ...RUTAS, ...MONTE };
const $ = s => document.querySelector(s), nodo = (et, txt, clase) => { const n = document.createElement(et); if (txt !== undefined) n.textContent = txt; if (clase) n.className = clase; return n; };
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches, dedo = matchMedia('(pointer: coarse)').matches, espera = ms => new Promise(r => setTimeout(r, ms));
const guardado = (() => { try { return JSON.parse(localStorage.getItem('calima') || '{}'); } catch { return {}; } })();
let mudo = false; /* al traer una copia, lo de ahora ya no se apunta encima */ const guardar = () => { if (mudo) return true; let va = true; try { localStorage.setItem('calima', JSON.stringify(op)); } catch { va = false; /* sin almacenamiento */ } marcador.dinero(bolsa.dinero); marcador.ranking(puestoJugador(op.conquista)); return va; };
const valida = (v, o, d) => Object.hasOwn(o, v) ? v : d;
const HORAS = { claros: { nombre: 'De día', texto: 'Sol bajo entre nubes rotas.' }, noche: { nombre: 'De noche', texto: 'Como se corre en Calima.' }, lluvia: { nombre: 'De noche y lloviendo', texto: 'El asfalto resbala y todo brilla.' }, propia: { nombre: 'La de cada circuito', texto: 'Alguno se corre al atardecer o con niebla.' } };
const VOLANTE = { palanca: { nombre: 'Joystick', texto: 'Sigue el pulgar donde lo apoyes y permite girar poco a poco.' }, botones: { nombre: 'Flechas fijas', texto: 'Dos botones fijos a la izquierda para girar sin que se mueva el control.' } };
const VISTAS_OP = { cerca: { nombre: 'Cerca', texto: 'Cerca del coche, con buena vista de la carretera.' }, lejos: { nombre: 'Lejos', texto: 'Más atrás y más alta, para anticipar mejor las curvas.' }, capo: { nombre: 'Capó', texto: 'Desde el morro, con toda la carretera despejada.' } };
const MARCADOR = { normal: { nombre: 'Normal', texto: 'Velocímetro, minimapa y avisos en pantalla.' }, minimo: { nombre: 'Mínimo', texto: 'Oculta minimapa, daños y radio en marcha para despejar la carretera.' } };
const DIRECCION = { suave: { nombre: 'Suave', recorrido: 1.35 }, normal: { nombre: 'Normal', recorrido: 1 }, rapida: { nombre: 'Rápida', recorrido: .72 } }, SINO = { si: { nombre: 'Sí' }, no: { nombre: 'No' } }, DANOS = { si: { nombre: 'Se rompe', texto: 'Muchos golpes te dejan parado unos segundos.' }, chapa: { nombre: 'Solo se abolla' } }, FLUIDEZ = { 30: { nombre: '30', texto: 'La que menos calienta el móvil.' }, 40: { nombre: '40', texto: 'Menos calor. En pantallas de 90 Hz son 45, y en las de 60 Hz, 60: así todas duran lo mismo.' }, 60: { nombre: '60', texto: 'La de serie y la más fluida. Si el móvil no llega, baja a 45 o 40, todas iguales.' }, nitida: { nombre: 'Nítida', texto: 'De 45 a 50 imágenes si tu pantalla lo permite, y todo lo demás en definición.' }, max: { nombre: 'Sin tope', texto: 'Gasta más batería y calienta el móvil.' } };
const ayudaDe = (k, o) => guardado.sinAyudas ? valida(guardado[k], o, 'no') : 'no';
/** Una partida de antes de las temporadas: el juego es otro y se empieza de cero */
const antigua = deAntes(guardado.conquista), serie = calidadDeSerie(guardado, dedo), op = { sinAyudas: true, puesta52: true, puesta58: true, puesta59: true, puesta65: true, musica: valida(guardado.musica, VOLUMENES, 'normal'), voces: valida(guardado.voces, SINO, 'si'), circuito: valida(guardado.circuito, CIRCUITOS, 'isla'), volante: valida(guardado.volante, VOLANTE, 'palanca'), direccion: valida(guardado.direccion, DIRECCION, 'normal'), retrovisor: guardado.puesta65 ? valida(guardado.retrovisor, RETROVISOR, 'siempre') : 'siempre', marcador: valida(guardado.marcador, MARCADOR, 'normal'), vista: valida(guardado.vista, VISTAS_OP, 'cerca'), ayuda: ayudaDe('ayuda', SINO), frenada: ayudaDe('frenada', FRENADAS), guia: guardado.puesta52 ? valida(guardado.guia, SINO, 'si') : 'si', modo: valida(guardado.modo, MODOS, 'circuito'), hora: valida(guardado.hora, HORAS, 'noche'), calidad: valida(serie.calidad, CALIDADES, 'media'), fijada: !!guardado.fijada, conquista: revisar(guardado.conquista), garaje: revisarGaraje(antigua ? null : guardado.garaje), fluidez: valida(serie.fluidez, FLUIDEZ, '60'), contador: valida(guardado.contador, SINO, 'no'), danos: valida(guardado.danos, DANOS, 'si'), novedades: typeof guardado.novedades === 'string' ? guardado.novedades : '', ritmo: guardado.puesta52 && guardado.ritmo && typeof guardado.ritmo === 'object' ? guardado.ritmo : {}, sitio: antigua ? null : revisarSitio(guardado.sitio) };
op.yo = guardado.yo ? revisarAspecto(guardado.yo) : null;
op.cuenta = revisarCuenta(guardado.cuenta, new Date().toISOString().slice(0, 10));
op.sabe = Array.isArray(guardado.sabe) ? guardado.sabe.filter(q => typeof q === 'string').slice(0, 20) : [];
op.historia = revisarHistoria(guardado.historia, op.conquista); const bolsa = op.conquista.bolsa; respetar(bolsa, op.garaje); for (const id in op.garaje) op.garaje[id] = soloPagado(bolsa, id, op.garaje[id]);
if (!bolsa.restaurado && (antigua || guardado.lona !== 1)) op.garaje[INICIAL] = { ...deLona(INICIAL), placa: op.garaje[INICIAL].placa }; op.lona = 1;
let P = null, apuesta = null, /* lo que te juegas en esta carrera */ ojo = null, vida = null, retos = null, faena = null; // retos: los desafíos de la calle. faena: el encargo del tablón
const miCoche = () => op.conquista.coche, miEstilo = (id = miCoche(), E = op.garaje[id]) => id === INICIAL && !bolsa.restaurado ? conOxido(E) : E;
const PINTURA = Object.fromEntries(Object.entries(SERIE).map(([k, e]) => [k, e.color]));

const PASEO = 'paseo', trazados = new Map();
function trazado(id, hora = null) {
  let c = trazados.get(id); if (c) trazados.delete(id); else c = { horas: {}, linea: null, base: id === PASEO ? trazadoPaseo() : crearTrazado(id) }; trazados.set(id, c); for (const k of trazados.keys()) { if (trazados.size <= 8) break; if (k !== PASEO && k !== id && trazados.get(k).base.plano) trazados.delete(k); }
  const h = hora || c.base.ficha.ambiente, t = c.horas[h] ||= h === c.base.ficha.ambiente ? c.base : { ...c.base, ficha: { ...c.base.ficha, ambiente: h } }; return { t, get linea() { return c.linea ||= t.paseo ? null : crearTrazada(c.base); } };
}
const sonido = crearSonido(), musica = crearMusica(sonido), marcador = crearMarcador();
let t = null, linea = null, escena, carrera, estado = 'portada', previo = 0, finEn = 0, ritmo = null, listo = false;
const enCalle = () => carrera?.modo === PASEO, verjaAbierta = () => op.conquista.camino.camp || op.conquista.liga.copa?.cat === 'camp';

const entrada = crearEntrada(a => {
  if (a === 'mapa') { if (estado === 'gps') cerrarGps(); else if (estado === 'juego' && enCalle()) { charla.callar(); abrirGps(); } }
  if (a === 'pausa') { if (estado === 'juego' || estado === 'reanuda') pausar(); else if (pausa.abierto) pausa.salir(); else if (mostrador.abierto) mostrador.salir(); else if (estado === 'gps') cerrarGps(); }
  if (a === 'desenfoque' && (estado === 'juego' || estado === 'reanuda') && carrera.estado !== 'fin') pausar();
  if (estado !== 'juego') return;
  if (a === 'camara') { escena.camaraJuego.vista = (escena.camaraJuego.vista + 1) % VISTAS.length; op.vista = VISTAS[escena.camaraJuego.vista]; guardar(); }
  if (a === 'reponer' && carrera.estado === 'carrera') alaPista();
  if (a === 'sonido') { const mudo = sonido.alternar(); musica.mudo = mudo; marcador.avisar(mudo ? 'Sonido apagado' : 'Sonido encendido', '', 1300, true); }
});
entrada.conectarTactil({ capa: $('#tactil'), palanca: $('#palanca'), pomo: $('#pomo'), botones: [...document.querySelectorAll('#pedales [data-mando]')], flechas: [...document.querySelectorAll('#cruceta [data-giro]')] }); document.body.classList.toggle('dedo', dedo); document.body.classList.toggle('tactil', dedo);
const alaPista = () => { carrera.reponer(); escena.camaraJuego.saltar(carrera.jugador); escena.pos.olvidar(); };

// --- Montar una carrera o la calle ---------------------------------------------
function estilosDe(coches, mio) {
  const usadas = new Set([mio.color]), otras = [...new Set(Object.values(PINTURA)), 'jable', 'noche', 'plata'];
  return coches.map(c => { if (c.esJugador) return mio; const J = vestirJefe(c.nombre, c.modelo.id); if (J) { usadas.add(J.color); return J; } const p = c.pintura && !usadas.has(c.pintura) ? c.pintura : usadas.has(PINTURA[c.modelo.id]) ? otras.find(x => !usadas.has(x)) : PINTURA[c.modelo.id]; usadas.add(p); return { color: p }; });
}
function montarCarrera(modo, { coche = miCoche(), estilo = miEstilo(coche), mejoras = montaje(bolsa, coche), ...extra } = {}) {
  const comun = { modelo: coche, puesta: estilo.puesta, mejoras, soloChapa: op.danos === 'chapa' }; carrera = modo === PASEO ? crearPaseo(t, { ...comun, ...extra }) : crearCarrera(t, { modo, linea, ...comun, ...extra }); if (modo === PASEO) carrera.rodaje = crearRodaje();
  carrera.hallados = op.conquista.atajos; carrera.mirada = 0;
  escena.ponerSitios(modo === PASEO ? [...extra.sitios, ...carrera.desafios] : null); escena.ponerVerja(verjaAbierta(), Object.entries(BANDAS).map(([b, B]) => op.conquista.rendidas.includes(b) ? B.color : null)); careo.quitar(); escena.camaraLibre = null; escena.despeja = 4.1; escena.camaraJuego.orbita = null; escena.luzTaller = 0; hueste = null; idos.length = 0; vida?.cerrar(); faena?.cerrar(); vida = retos = faena = null; ojo = null;
  retroCola = 0; tSensor = 0; tPito = 0; verEspejo = false; ultSensor = null; retro?.olvidar(); marcarFocoTutorial(null);
  escena.camaraJuego.vista = Math.max(0, VISTAS.indexOf(op.vista));
  escena.ponerCoches(carrera, estilosDe(carrera.coches, estilo)); carrera.avanzar(1 / 120, {}); escena.camaraJuego.saltar(carrera.jugador); escena.camaraJuego.mira = dedo && innerHeight < innerWidth ? .66 : .92;
}
async function prepararCircuito(id, hora = null) { await prepararCallejero(); const c = trazado(id, hora); if (c.t === t) return; await espera(20); await escena.montar(c.t, avance, c.linea); t = c.t; linea = c.linea; }
function empezar(modo, extra = {}) {
  montarCarrera(modo, extra); if (P?.papel) carrera.pide = P.copa.ida > 0 ? 0 : -P.copa.ida; /* a cuántos metros basta con quedarse para pasar */ document.body.classList.remove('cine'); $('#marcador').hidden = false; $('#leccion').hidden = !escuela; document.body.classList.toggle('clase', !!escuela); document.body.classList.remove('clase-corta'); marcador.preparar(carrera); marcador.guia(null); marcador.dinero(bolsa.dinero); marcador.ranking(puestoJugador(op.conquista));
  resuelta = null; finEn = 0; if (P?.bandaReal) ojo = crearOjo(carrera); charla.callar(); radio = P ? crearRadio(P, carrera, Math.random, [amigoRadio]) : null; ritmo.olvidar(); empolvar(0); previo = performance.now(); alVolante();
  sonido.iniciar(carrera.coches, carrera.jugador).then(() => { if (carrera.estado === 'cuenta' || enCalle()) sonido.arrancar(); }).catch(() => { /* sin sonido se corre igual */ });
}
const alVolante = () => { estado = 'juego'; reanuda = 0; entrada.activa = true; entrada.medir(); escena.pos.olvidar(); ritmo.olvidar(); };

// --- Telón: tapa los cambios de sitio -------------------------------------------
let averia = false; const telon = $('#telon'), avance = (f, txt) => { if (averia) return; $('#cargaBarra').style.width = f * 100 + '%'; if (txt) $('#cargaTexto').textContent = txt; };
function echarTelon(titulo, sub = '') { telon.classList.remove('sale', 'portada', 'copa'); $('#telonTitulo').textContent = titulo; $('#telonSub').textContent = sub; $('#telonDibujo').replaceChildren(); avance(0, ' '); telon.hidden = false; }
const abrirTelon = () => { telon.classList.add('sale'); clearTimeout(abrirTelon.t); abrirTelon.t = setTimeout(() => { if (telon.classList.contains('sale')) telon.hidden = true; }, 260); };
/** Cambia de escenario con el telón echado. Devuelve false si algo falla */
const fiesta = crearFiesta($('#fiesta'), { calma }); $('#radio em').textContent = dedo ? 'Toca para seguir' : 'Clic o acelera para seguir';
/** Espera a que se hayan dibujado n imágenes: la primera de cada sitio es la más cara, y así pasa con el telón echado */
const cuadros = async n => { for (let i = 0; i <= n; i++) await new Promise(r => { const t = setTimeout(r, 400); requestAnimationFrame(() => { clearTimeout(t); r(); }); }); };
/** Tras cargar queda memoria por limpiar, y el navegador lo hacía a los pocos segundos de la salida: un tirón. Al pedirle sitio de golpe lo hace ya, con el telón echado. Nadie escribe en ese sitio, así que no llega a ocuparse */
function barrer() { try { for (let i = 0; i < 8; i++) new ArrayBuffer(2 ** 24); } catch { /* sin sitio: que limpie cuando quiera */ } }
/** leer: milisegundos que el rótulo se queda como poco, si hay algo que leer en él */
async function tras(titulo, sub, f, leer = 0) { const t0 = performance.now(); fiesta.acabar(); ocultarTutorial();
  estado = 'carga'; reanuda = 0; entrada.activa = false; mostrador.cerrar(); pausa.cerrar(); charla.callar(); $('#parte').hidden = true; sonido.despertar(); if (dedo) pantallaCompleta(); document.activeElement?.blur(); echarTelon(titulo, sub);
  try { await espera(180); await f(); barrer(); if (estado !== 'carga') await cuadros(3); await espera(Math.max(0, leer - (performance.now() - t0))); } catch (e) { fallo(e); return false; } abrirTelon(); return true;
}
function fallo(e) { averia = true; console.error(e); estado = 'carga'; telon.classList.remove('sale'); telon.classList.add('averia'); telon.hidden = false; $('#cargaTexto').textContent = 'Falta un archivo del juego. Comprueba la conexión y vuelve a abrirlo.'; }
// En el navegador del móvil, a pantalla completa y tumbado. En la aplicación ya lo está.
async function pantallaCompleta() { try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch { /* el navegador no lo permite */ } }
const vibrar = v => { if (dedo) navigator.vibrate?.(v); };
// Los personajes: careo los pone de pie en la calle y bustos los pinta en las tarjetas
let careo = null, bustos = null, editor = null, retro = null; const LOC = {}, cristalRetro = $('#retrovisor .cristal');
let retroCola = 0, tSensor = 0, tPito = 0, verEspejo = false, ultSensor = null;
function serYo() { if (op.yo) vestirYo(op.yo); GENTE.tu.nombre = nombreDe(op.yo || {}); nombrePropio(op.yo?.nombre); nombrePropio(op.yo && nombreEntero(op.yo)); $('#hiloYo').textContent = GENTE.tu.nombre; }
/** La hoja de inscripción. primera: aún no la has firmado */
async function inscribirse(primera = false) { estado = 'editor'; entrada.activa = false; const y = await editor.abrir(op.yo || {}, primera); if (y) { op.yo = y; guardar(); } serYo(); return !!y; }
const pitar = q => sonido.pitido({ pasa: 620, si: 880, no: 240, sale: 420 }[q], q === 'no' ? .16 : .06, q === 'si' ? .16 : .08);
function ponerGente() {
  careo = crearCareo(escena.escena, { calma, charla: () => charla.habla, diccion: () => charla.diccion, alCortar: () => escena.pos.olvidar(), suelo: (x, z, y) => { const yo = carrera.jugador; if (t.plano) return t.plano.altura(x, z) + yo.y - t.plano.altura(yo.x, yo.z); localizar(t, x, z, yo.i, LOC); const h = alturaEn(t, LOC.s, LOC.d); return Number.isFinite(h) && Math.abs(h - y) < 4 ? h : y; } });
  bustos = crearBustos(escena.renderer); retro = crearRetrovisor(escena.renderer); editor = crearEditor($('#editor'), { bustos, alSonar: pitar }); serYo(); careo.reparto.molde(); bustos.preparar(); retro.preparar();
}
let polvareda = 0; const empolvar = v => { if (Math.abs(v - polvareda) < .015 && v !== 0) return; if (v === polvareda) return; polvareda = v; $('#polvareda').style.opacity = v.toFixed(2); $('#polvareda').hidden = v <= 0; };

// --- Carreras -------------------------------------------------------------------
let posado = null, horaCalle = 'claros', escuela = null, radio = null, amigoRadio = null, libre = null; // posado: dónde está mi coche en la isla. libre: carrera suelta del ferri { circuito, modo }
const guardarSitio = () => { const c = carrera?.jugador; if (c && t?.plano && t.plano.en(c.x, c.z)) posado = { x: c.x, z: c.z, rumbo: c.rumbo }; };
/** Apunta dónde estás, para seguir ahí al volver a abrir el juego. id: la prueba que empieza, por si se cierra a medias */
const apuntarSitio = (id = null) => { const s = sitioDeCoche(enCalle() ? t.plano : null, carrera?.jugador, id), o = op.sitio; if (s ? o && !o.id && !o.en && !id && lejos(o, s) < 12 : !o || (o.id || null) === id) return; op.sitio = s || revisarSitio({ ...o, id }); guardar(); };
/** id: prueba de la isla. Sin id, la carrera suelta que se haya elegido en el ferri */
async function correr(id = null, juega = null) {
  if (estado === 'carga') return; if (enCalle()) apuntarSitio(id); else if (id && op.sitio && op.sitio.id !== id) { op.sitio = { ...op.sitio, id }; guardar(); } apuesta = juega; escuela = null; marcarFocoTutorial(null); if (id) { libre = null; } P = id ? prueba(op.conquista, id) : null; const Q = P || (libre ||= { circuito: op.circuito, modo: op.modo, hora: op.hora === 'propia' ? null : op.hora }); if (P && P.hora !== 'calima') horaCalle = P.hora;
  const subP = P?.copa ? `${P.copa.etapa} · ${P.modo === 'circuito' || MODOS[P.modo].nombre === TIPOS[P.copa.tipo].nombre ? '' : MODOS[P.modo].nombre + ' · '}${ruta(P.circuito).nombre}` : P ? `${MODOS[P.modo].nombre} · ${ruta(P.circuito).nombre}` : Q.ensayo ? 'Reconocimiento' : MODOS[Q.modo].nombre;
  const ok = await tras(P ? P.nombre : Q.nombre || CIRCUITOS[Q.circuito].nombre, subP, async () => {
    if (P?.copa) { telon.classList.add('copa'); telon.style.setProperty('--c', COPAS[P.copa.cat].color); $('#telonDibujo').innerHTML = trofeo(COPAS[P.copa.cat].color, P.bandaReal) + dibujoDe(P.circuito); } else if (P?.bandaReal) $('#telonDibujo').innerHTML = emblema(P.bandaReal); await prepararCircuito(Q.circuito, Q.hora); await escena.traerCoches([miCoche(), ...(P ? [...P.elenco.map(q => q.coche), ...(P.aliado ? [P.aliado.coche] : [])] : Q.elenco ? [...Q.elenco, Q.aliado].filter(Boolean).map(q => q.coche) : cochesDe(Q.modo, miCoche(), nota(modeloMio())))]);
    if (P && op.voces === 'si') { const V = vocesDe(P, op.conquista.rendidas.map(b => BANDAS[b].jefe.toLowerCase())); amigoRadio = V.amigo; await bustos.tenerListos(V.lista); } // sus caras, hechas con el telón echado
    empezar(Q.modo, P ? { elenco: P.elenco, aliado: P.aliado, vueltas: P.vueltas, desde: P.desde, holgura: P.holgura, ronda: P.ronda, avance: P.avance, salida: P.salida ?? null, papel: P.papel ?? null, objetivo: P.objetivo ?? null } : { avance: cuantaIsla(op.conquista), ...(Q.elenco && { elenco: Q.elenco, aliado: Q.aliado, vueltas: Q.vueltas }) }); ponerClase();
  }); if (ok && P?.hora === 'calima') empolvar(.18);
}
const caja = $('#radio'), charla = crearCharla(caja, { avisar: L => bustos?.pedir(...L), retratar: (sitio, quien, gesto, color, voz) => { const solo = !!quien && !!careo?.reparto.de(quien); caja.classList.toggle('solo', solo); bustos?.poner(sitio, solo ? null : quien, gesto, color, true, 'cara', false, voz); }, decirlo: x => conNombre(x, op.yo || {}), alHablar: q => { document.body.classList.toggle('hablan', !!q); if (q) sonido.pitido(q.quien ? 1240 : 480, .05, .04); } });

// Resaltado del botón pedido mientras el tutorial interactivo para la cámara
let ultFocoTut = null;
function marcarFocoTutorial(foco) {
  if (foco === ultFocoTut) return;
  ultFocoTut = foco;
  document.body.classList.toggle('tut-pausa', !!foco);
  $('#leccion')?.classList.toggle('esperando', !!foco);
  for (const n of document.querySelectorAll('.tut-foco')) n.classList.remove('tut-foco');
  if (!foco) return;
  if (foco === 'gas') $('[data-mando="gas"]')?.classList.add('tut-foco');
  if (foco === 'freno') $('[data-mando="freno"]')?.classList.add('tut-foco');
  if (foco === 'turbo') $('[data-mando="nitro"]')?.classList.add('tut-foco');
  if (foco === 'equipo') $('[data-mando="equipo"]')?.classList.add('tut-foco');
  if (foco === 'giro' || foco === 'derrape') {
    $('#palanca')?.classList.add('tut-foco');
    $('#cruceta')?.classList.add('tut-foco');
  }
  if (foco === 'derrape') $('[data-mando="freno"]')?.classList.add('tut-foco');
}

// La escuela de pilotos: sin rivales, con Polvo de ayudante y pausa al pedir cada acción
let porEnsenar = false; // en esta carrera aún se puede contar una cosa nueva
/** Lo que se aprende corriendo. En la primera carrera, los mandos: la cámara se para hasta que pulsas el botón que se pide. En las demás, una cosa nueva cada vez y sin parar */
function ponerClase() {
  const T = op.historia.tutoriales; porEnsenar = false; if (!P) return;
  if (P.id !== 'rival:nieves') { porEnsenar = quedaPorContar(T); return; }
  if (!T.includes('clase:mandos')) empezarClase(BASICAS, false);
}
function empezarClase(lista, corta) {
  escuela = crearEscuela(carrera, { lista, plazo: corta ? 17 : 14, pausarAccion: !corta, carrera: true }); Object.assign(escuela, { carrera: true, corta, quien: 'polvo' }); charla.callar(); document.body.classList.add(corta ? 'clase-corta' : 'clase'); $('#leccion').hidden = false; dictar();
}
function buscarClase() { if (carrera.estado !== 'carrera' || carrera.tiempo < 6 || charla.habla) return; const id = enPista(carrera, op.historia.tutoriales); if (!id) return; porEnsenar = false; op.historia.tutoriales.push(id); guardar(); empezarClase([id], true); }
/** Quita la lección de la pantalla sin salir de la carrera */
function soltarClase() { porEnsenar = false; if (!escuela?.carrera) return; escuela = null; marcarFocoTutorial(null); $('#leccion').hidden = true; document.body.classList.remove('clase', 'clase-corta'); }
async function irEscuela() {
  if (estado === 'carga') return; P = null; libre = null; guardarSitio(); const mio = miCoche(), G = ALIADOS.polvo, suyo = mio === G.coche ? G.otro : G.coche;
  await tras('Escuela de Pilotos', 'Cuesta de las Flores', async () => { await prepararCircuito('flores', 'noche'); await escena.traerCoches([mio, suyo]); escuela = true; empezar('libre', { elenco: [], aliado: { ...G, coche: suyo, rol: 'estela' } }); escuela = crearEscuela(carrera, { pausarAccion: true }); escuela.quien = 'polvo'; dictar(); });
}
function dictar(bien = false) {
  const L = escuela?.leccion, c = $('#leccion'); if (!L || !c) return; clase.x = '';
  c.classList.toggle('bien', bien);
  bustos.poner(c.querySelector('.cara'), escuela.quien, bien ? 'risa' : 'normal', '#ff6a2b', !bien);
  c.querySelector('.nombre').textContent = escuela.total > 1 ? `${escuela.indice + 1} de ${escuela.total}. ${L.titulo}` : L.titulo;
  c.querySelector('.pide').textContent = bien ? L.bien : L.txt;
  c.querySelector('.como').textContent = bien ? '' : (dedo ? L.dedo : L.teclas);
}
function clase(q) {
  if (!escuela) return;
  const m = escuela.memoria, c = $('#leccion'), ll = `${Math.round((escuela.hecha ? 1 : escuela.avance) * 50) * 2}%`; if (clase.ll !== ll) c.querySelector('.lleno u').style.width = clase.ll = ll;
  if (Number.isFinite(m.falta) && !escuela.hecha) { const x = `Entrada a unos ${Math.round(m.falta / 10) * 10} m`; if (clase.x !== x) c.querySelector('.como').textContent = clase.x = x; }
  if (q === 'bien') { marcarFocoTutorial(null); dictar(true); sonido.pitido(880, .25, .2); vibrar(30); }
  if (q === 'otra') dictar();
  if (q === 'fin') finEscuela();
}
function finEscuela() {
  marcarFocoTutorial(null);
  if (escuela.carrera) { const mandos = !escuela.corta; soltarClase(); if (mandos) { op.historia.tutoriales.push('clase:mandos'); guardar(); marcador.avisar('Ya sabes conducir. ¡A por Nieves!', 'bien', 2600, true); } return; }
  const primera = !op.historia.escuela; op.historia.escuela = true; escuela = null; if (primera) ganar(bolsa, 400); guardar(); pasear(posado).then(() => { if (enCalle()) { if (primera) marcador.avisar('+400', 'bien', 1800, true); contarEnCalle('escuela:fin'); } });
}
$('#leccion .pasar').onclick = () => { if (estado === 'juego' && escuela?.saltar) { marcarFocoTutorial(null); clase(escuela.saltar()); } };

const cocheDe = quien => CONDUCE[quien] && carrera.coches.find(c => c.nombre === CONDUCE[quien].nombre), foco = () => cocheDe(charla.habla?.quien) || carrera.jugador;
function enfocar() { escena.despeja = 1.7; escena.camaraLibre = cam => careo.camara(cam); escena.pos.olvidar(); }
let ancla = 0; function aparcar(c, ds, d, giro = 0) { recolocar(c, t, ancla + ds, d); c.rumbo += giro; Object.assign(c, { xa: c.x, ya: c.y, za: c.z, ra: c.rumbo, fuera: 0 }); }
const lineas = id => lineasDe(ESCENAS[id], op.conquista, op.historia), frases = id => frasesDe(ESCENAS[id], op.conquista, op.historia), quienes = id => [...new Set(lineas(id).map(l => l[0]))].filter(q => q !== 'tu' && q !== 'acto' && q !== 'comentarista'), hablas = id => lineas(id).some(l => l[0] === 'tu');
/** Con el coche parado, quienes hablan se ponen delante de pie */
async function enPie(ids) {
  const de = carrera, yo = de.jugador; for (let k = 0; k < 40 && yo.vel > .6; k++) { await espera(50); if (carrera !== de) return false; }
  for (const id of ids) { const T = quienes(id), S = T.slice(0, 4); careo.quitar(); careo.base(yo); careo.llenar(S, de.coches); if (hablas(id)) careo.poner('tu', 2.95, -.15, { mira: [6, 0], pose: 'caderas' }); await careo.listos(); if (carrera !== de) return false; enfocar(); const bien = await charla.contar(frases(id)); if (carrera !== de || !['habla', 'cine'].includes(estado)) return false; if (bien) { vista(op.historia, id); guardar(); } }
  careo.quitar(); escena.camaraLibre = null; escena.despeja = 4.1; escena.pos.olvidar(); return true;
}

// --- La calle ---------------------------------------------------------------------
cambiarTrafico(Math.floor(Math.random() * 4)); let hueste = null; const idos = [];
const PARADO = { gas: 0, freno: 0, giro: 0, mano: true, nitro: false }, frenando = () => carrera.jugador.vel > .8 ? { gas: 0, freno: .9, giro: 0, mano: false, nitro: false } : PARADO;
/** sitio: dónde aparezco. Sin él, a la puerta del taller */
async function pasear(sitio = posado, destino = null, [titulo, sub, leer = 0] = ['Calima', TITULOS[horaCalle] || '']) {
  if (estado === 'carga') return; P = null; apuesta = null; libre = null; escuela = null;
  await tras(titulo, sub, async () => {
    await prepararCircuito(PASEO, horaCalle); await escena.traerCoches([miCoche(), ...TRAFICO]); const sitios = sitiosDe(t.plano, op.conquista);
    empezar(PASEO, { sitio: dondeSalir(sitio, [...sitios, ...tiendasDe(t.plano)], op.conquista.hechas), sitios, desafios: desafiosDe(t.plano, op.conquista), trafico: escena.calidad === 'baja' ? 3 : 4, semilla: 1 + Math.floor(Math.random() * 1e6) });
    const va = destino || paso(op.historia, op.conquista)?.sitio || siguiente(op.historia, op.conquista).id; ponerRumbo(sitioA(va)); if (va === 'taller') carrera.trato.recordar(va);
    animar();
  }, leer); cuentaAtras = 3.2;
}
const TITULOS = { claros: 'Se abren claros', noche: 'Todavía es de noche', lluvia: 'Sigue lloviendo', bruma: 'La niebla no levanta', ocaso: 'Cae la tarde' };
function ponerRumbo(s) { carrera.ir(s); }
function seguirCamino() { ponerRumbo(sitioA(paso(op.historia, op.conquista).sitio)); }
/** Ir a una copa es elegirla: la línea verde, la flecha y el cuadro pasan a ser los suyos */
function elegirRumbo(s) { if (s) carrera.trato.recordar(s.id); if (s?.copa && elegirCopa(op.conquista, s.copa)) guardar(); ponerRumbo(s); orientar(0); if (s?.copa) marcador.avisar(s.nombre, 'bien', 2600, true); }
const lejos = (a, b) => hipo(a.x - b.x, a.z - b.z);
async function traerCoche(quien, donde) {
  const F = CONDUCE[quien], de = carrera; if (!F) return null; await escena.traerCoches([F.coche]); if (carrera !== de || !enCalle()) return null; const c = donde(F); escena.sumar(c, vestirJefe(F.nombre, F.coche) || { color: F.pintura }); return c;
}
const quitarCoche = c => { carrera.echar(c); escena.restar(c); };
// Lo que pasa en la calle: encuentros y persecuciones. Mientras hay más gente detrás de ti, circula menos tráfico
let mirarHueco = 0, puerta = true; const COLOR_BUSCA = { caza: '#ff4a5f', meta: '#ffc21a', escolta: '#4fd18b' };
function animar() {
  const de = carrera; puerta = true; const J = {
    carrera: de, e: op.conquista, plano: t.plano, fallo: q => console.error(q),
    traer: async (quien, papel, m) => {
      const F = CONDUCE[quien], sobra = papel === 'escolta' ? null : de.quitarTrafico(); if (sobra) escena.restar(sobra); await escena.traerCoches([F.coche]); if (carrera !== de || !enCalle()) return null;
      const c = de.aparecer(F, papel, m); c.busca = COLOR_BUSCA[papel]; escena.sumar(c, vestirJefe(F.nombre, F.coche) || { color: F.pintura }); return c;
    },
    papel: (c, papel, con, nivel) => { de.encargar(c, papel, con, nivel); c.busca = COLOR_BUSCA[papel]; }, irse: c => { if (carrera !== de) return; c.busca = null; if (lejos(c, de.jugador) > 55) quitarCoche(c); else { carrera.papel(c, 'huye'); idos.push({ c, t: 0 }); } },
    decir: q => { if (op.voces === 'si' && !contando) charla.decir(q); }, avisar: (txt, clase, ms) => marcador.avisar(txt, clase, ms), contar: x => { marcador.cuenta(x); sonido.pitido(x === 'Ya' ? 880 : 440, x === 'Ya' ? .6 : .28, .28); }, rumbo: s => { if (s) carrera.ir(s); else seguirCamino(); }, alCambiar: () => { guardar(); marcador.dinero(bolsa.dinero); },
    poner: async (quien, donde) => { const c = await traerCoche(quien, F => de.traer(F, donde)); if (c) c.busca = COLOR_BUSCA.meta; return c; }, vale: () => marcador.avisar('Cinco encargos: un vale para tu banda', 'bien', 3200),
  };
  J.cumplido = lograr; J.fallado = fallar; vida = crearVida(J); faena = crearEncargos(J);
  retos = crearDesafios({ ...J, lista: de.desafios, destino: () => de.destino, sonar: bien => sonido.pitido(bien ? 880 : 520, .12, .16), hito: (H, n) => { sonido.pitido(1040, .3, .24); marcador.avisar(`${n} de ${TOPE_ESTRELLAS} ★. ${H.txt}`, 'bien', 3600); } });
}
/** Lo que se te explica una sola vez, la primera que hace falta */
/** Tarjeta tutorial contextual: sale una sola vez al descubrir cada sistema o icono */
let tutTimer = 0;
function ocultarTutorial() { clearTimeout(tutTimer); const card = $('#tutorialCard'); if (card) card.hidden = true; }
function tarjeta(T) {
  const card = $('#tutorialCard'); pausaTarjeta = 3; charla.callar();
  const ic = card.querySelector('.tut-ico');
  ic.style.setProperty('--c', T.color);
  ic.innerHTML = icono(T.icono);
  $('#tutTitulo').textContent = T.titulo;
  $('#tutTexto').replaceChildren(...[T.que].flat().map(q => nodo('span', `${q} `))); /* cada frase aparte: así se traducen sueltas */ $('#tutComo').textContent = T.como || '';
  card.hidden = false;
  clearTimeout(tutTimer);
  tutTimer = setTimeout(() => { card.hidden = true; }, 15000);
}
/** Lo recién abierto se presenta de uno en uno, sin pisar a nadie que esté hablando. Después, la secundaria nueva */
let pausaTarjeta = 2; function presentar(dt) {
  const h = op.historia, e = op.conquista; if (estado !== 'juego' || contando || !$('#tutorialCard').hidden || charla.habla || vida?.ocupada || retos?.ocupado || faena?.activo || carrera.trato.sitio) return; if ((pausaTarjeta -= dt) > 0) return;
  if (parche.hay && !parche.dicho && carrera.jugador.vel < 4) return void aPantalla(avisarVersion);
  if (op.novedades !== VERSION && carrera.jugador.vel < 4) return void aPantalla(contarNovedades);
  if (!empezando(e) && !h.tutoriales.includes('temporada:cartel') && carrera.jugador.vel < 4) return void presentarTemporada();
  const G = premiosDe(e).find(q => !h.tutoriales.includes(`premio:${q.id}`)); if (G) { h.tutoriales.push(`premio:${G.id}`); carrera.jugador.modelo = modeloMio(); marcador.dinero(bolsa.dinero); return void aPantalla(() => cartel.premio(G.tipo === 'pieza' ? deLaPieza(G.id) : delCoche(G.id))); }
  const [T] = porExplicar(e, h.tutoriales); if (T) { h.tutoriales.push(T.id); guardar(); sonido.pitido(880, .12, .14); return tarjeta(T); }
  const S = secundariaDe(e), k = S && 'voz:' + S.id; if (S && op.voces === 'si' && !h.tutoriales.includes(k) && carrera.jugador.vel > 3 && charla.decir({ quien: S.voz[0], gesto: S.voz[1], txt: S.voz[2] })) { h.tutoriales.push(k); pausaTarjeta = 4; guardar(); }
}
/** Algo que se cuenta a toda pantalla: el coche frena solo y, al acabar, se sigue donde estabas */
const cartel = crearCartel({ caja: $('#cartel'), cara: k => bustos.foto(k), sonar: (f, d, v) => sonido.pitido(f, d, v), fanfarria: () => sonido.fanfarria?.(), vibrar });
async function aPantalla(hacer) { guardar(); const de = carrera; ocultarTutorial(); charla.callar(); marcador.guia(null); marcador.lance(null); estado = 'habla'; carrera.abierto = false; document.body.classList.add('cine'); try { await hacer(); } catch (x) { fallo(x); } pausaTarjeta = 1.5; if (carrera !== de || estado !== 'habla') return; document.body.classList.remove('cine'); carrera.abierto = true; alVolante(); }
/** Lo que necesitan las hojas que explican el juego */
const datosHojas = () => { const e = op.conquista; return { puesto: puestoJugador(e), semana: e.liga.semana, grandes: Object.entries(GRANDES).map(([k, G]) => ({ semana: +k, ...G })), cats: ['100', '250', '500', '1000'].map(k => COPAS[k]), bandas: Object.entries(BANDAS).map(([id, B]) => ({ id, nombre: B.nombre, color: B.color, cara: B.jefe.toLowerCase(), distrito: DISTRITOS[id] })) }; };
/** La temporada, las copas, el Ranking, los Grandes y las bandas: a toda pantalla y una sola vez. En el mapa se puede volver a ver */
async function presentarTemporada() { op.historia.tutoriales.push('temporada:cartel'); await aPantalla(() => cartel.explicar(['calendario', 'clases', 'ranking', 'grandes', 'bandas'], datosHojas())); }
const delCoche = id => { const c = CLASES_COCHE[claseCoche(id)]; return { tipo: 'coche', id, nombre: COCHES[id].nombre, clase: `Coche ${c.nombre.toLowerCase()}`, color: c.color, texto: id === COCHE_INVENCIBLE ? 'Lo has terminado todo. El coche más rápido de Calima, y no hay golpe que lo pare.' : 'Las cinco piezas de Guayarmina vuelven a estar en su coche. Anda, y es tuyo.', como: 'Ya está en tu garaje, con todas las piezas. Cámbialo en cualquier taller.' }; };
/** Lo que se ve en la calle cambia: algo se ha abierto o ya no hace falta */
function rehacerSitios() { const s = carrera.sitios, d = carrera.desafios; s.splice(0, s.length, ...sitiosDe(t.plano, op.conquista)); d.splice(0, d.length, ...desafiosDe(t.plano, op.conquista)); escena.ponerSitios([...s, ...d]); }
/** La secundaria del momento, si es la que se hace en ese sitio */
const mandado = id => { const S = secundariaDe(op.conquista); return S && (S.id === id || S.desafio === id) ? S : null; };
/** Cómo se hace una misión, a toda pantalla y una sola vez. Falso si se deja para luego */
async function contarMision(q, no = 'Ahora no', boton = 'Empezar') {
  const h = op.historia, L = q.leyenda && LEGENDARIAS[q.leyenda]; if (!h.tutoriales.includes('plan:' + q.id)) h.tutoriales.push('plan:' + q.id); guardar();
  const gana = L ? `${L.nombre}. ${L.texto}` : q.vales ? `${q.vales} vales para entrenar a tu banda.` : 'Una pieza del Alisio, y otra igual para el coche que llevas.', juego = L ? `En juego: ${L.nombre}. ${L.texto}` : q.vales ? `En juego: ${q.vales} vales para entrenar a tu banda.` : 'En juego: una pieza del Alisio.';
  return cartel.mision({ color: '#62e86b', sobre: 'Misión secundaria', titulo: q.titulo, txt: q.txt, pasos: planDe(q), foto: q.leyenda || null, cara: q.leyenda ? null : q.quien, icono: icono(q.icono), no, boton,
    entrada: { titulo: q.titulo, frase: q.voz[2], quien: GENTE[q.quien]?.nombre || '', cara: q.quien, foto: q.leyenda || null, icono: icono(q.icono), gana: juego }, gana, pierde: 'No pierdes nada. Puedes repetirla cuando quieras.' });
}
/** Si en Google Play hay una versión más nueva se avisa una vez cada vez que se abre el juego, y queda a mano en la pausa. Con el juego abierto días, se vuelve a mirar cada seis horas */
const parche = { hay: false, dicho: false, cuando: -Infinity };
async function mirarParche() { if (Date.now() - parche.cuando < 216e5) return; parche.cuando = Date.now(); const r = await mirarVersion(); parche.hay = !!r.ok; parche.dicho = false; }
async function actualizarJuego() { guardar(); const r = await ponerVersion(); const mal = 'Entra en Google Play, busca Rebufo y pulsa «Actualizar».'; if (r.ok) return; if (pausa.abierto) queda('parche', 'No se ha podido abrir', mal); else tarjeta({ icono: 'bajar', color: '#ff6a5a', titulo: 'No se ha podido abrir', que: [mal] }); }
async function avisarVersion() { parche.dicho = true; if (await cartel.version()) await actualizarJuego(); }
/** Al abrir una versión nueva: sus cambios, una sola vez */
async function contarNovedades() {
  const hojas = sinVer(op.novedades).map(N => ({ color: '#ff6a2b', sobre: `Novedades de la versión ${N.version}`, titulo: N.titulo, txt: '', filas: N.cambios })); op.novedades = VERSION; guardar(); if (hojas.length) await cartel.listas(hojas);
}
/** Algo ha salido bien en la calle: si era la secundaria, queda hecha */
function lograr(id) { cumplirSecundaria(id); }
/** O ha salido mal: se dice por qué y qué cambiar */
function fallar(id, cuanto = '') { const q = mandado(id); if (!q?.mal) return; tarjeta({ icono: q.icono, color: '#ff6a5a', titulo: 'Todavía no', que: [cuanto.trim(), q.mal].filter(Boolean), como: 'Está en el mismo sitio: la línea verde te lleva.' }); ponerRumbo(sitioDe(q.desafio || q.id)); }
/** La secundaria del momento, hecha. id: la suya o la del desafío que pedía */
function cumplirSecundaria(id) {
  const S = secundariaDe(op.conquista); if (!S || S.id !== id && S.desafio !== id) return; const r = completarSecundaria(op.conquista, S.id); guardar(); marcador.dinero(bolsa.dinero); carrera.jugador.modelo = modeloMio(); rehacerSitios(); seguirCamino(); sonido.fanfarria?.(); vibrar([40, 30, 80]); const van = piezasDe(op.conquista).length;
  tarjeta({ icono: S.icono, color: '#62e86b', titulo: `${S.titulo}: conseguido`, que: r.alisio ? 'Las cinco piezas están en su sitio. El Alisio anda, y es tuyo: lo tienes en el taller.' : r.leyenda ? 'Una pieza de Guayarmina. Vale para todos tus coches.' : r.dinero ? `Tu coche ya no admite más, así que Candelaria te paga ${miles(r.dinero)}.` : `Candelaria monta una pieza igual en tu ${COCHES[r.coche].nombre}: ya corre más.`, como: r.leyenda ? `Llevas ${op.conquista.camino.sec.filter(q => secundaria(q).leyenda).length} de 5. Con las cinco, su coche volverá a andar.` : `El Alisio lleva ${van} de 5 piezas.` });
}
$('#tutCerrar').onclick = ocultarTutorial;
function vivir(dt, S, m) {
  const e = op.conquista, yo = carrera.jugador; const quieto = e.pruebas > 0 && !contando && !despedida; faena.paso(dt, S); if (estado !== 'juego') return; if (e.pruebas > 0) retos.paso(dt, yo, quieto && !vida.ocupada && !faena.activo && !carrera.trato.sitio); vida.paso(dt, S, m, abierto(e, 'retos') && carrera.abierto && !faena.activo && !retos.ocupado && !contando && !charla.habla && !despedida && !(cuentaAtras > 0) && !(hueste && lejos(hueste.s, yo) < 70)); if (estado !== 'juego') return;
  const liado = vida.ocupada || retos.ocupado || faena.ocupado; if (puerta === liado) { puerta = !liado; carrera.abierto = puerta; } marcador.lance(vida.letrero() || faena.letrero() || (e.pruebas > 0 && !hueste?.c && !faena.activo ? retos.letrero(yo) : null)); if ((carrera.destino?.clase === 'desafio' && secundariaDe(e)?.desafio !== carrera.destino.id) && carrera.falta < 24 && !retos.ocupado) seguirCamino();
  if ((mirarHueco -= dt) <= 0) { mirarHueco = .5; if (!vida.acompana && !faena.ocupado) { while (carrera.faltaTrafico()) { const c = carrera.ponerTrafico(); if (!c) break; escena.sumar(c, { color: c.pintura }); } } }
}
let cuentaAtras = 2.5, mirando = 0, despedida = null; // despedida: lo que te dice por la radio un rival tras correr
// La guía de objetivo en la calle: hacia dónde queda y qué hay que hacer al llegar
let pasoYa = null, giraFlecha = 0; const sitioDe = id => carrera?.sitios?.find(s => s.id === id) || carrera?.desafios?.find(s => s.id === id) || null;
/** El sitio de la calle al que lleva un nombre: una copa, una apuesta, una tienda o la secundaria, que a veces es un desafío */
const sitioA = id => id ? sitioDe(secundaria(id)?.desafio || id) : null;
const plena = { clave: '', t: 0 }; // el cuadro sale entero cuando hay algo nuevo, y luego se queda en una línea
function orientar(dt) {
  const h = op.historia, e = op.conquista, yo = carrera.jugador, G = pasoYa = contando || estado !== 'juego' ? null : paso(h, e);
  if (!G) return marcador.guia(null);
  if (vida?.ocupada || retos?.ocupado || faena?.ocupado) { marcador.guia(null); return; }
  if (!carrera.destino) carrera.ir(sitioDe(G.sitio)); const d = carrera.destino, bien = d?.id === G.sitio || !!d?.tienda && d.tienda === sitioDe(G.sitio)?.tienda, s = carrera.trato.sitio, clave = G.id + (bien ? '' : d?.id);
  if (plena.clave !== clave) { plena.clave = clave; plena.t = 11; } if (yo.vel > 3 && plena.t > 0) plena.t -= dt;
  if (h.dicho !== G.id && yo.vel > 3 && !charla.habla && $('#tutorialCard').hidden) { h.dicho = G.id; guardar(); if (G.voz && op.voces === 'si') charla.decir({ quien: G.voz[0], gesto: G.voz[1], txt: G.voz[2] }); }
  const aqui = bien && s === d, S = secundariaDe(e), suya = !bien && S && d && (d.id === S.id || d.id === S.desafio);
  if (aqui) return marcador.guia({ ...G, txt: COMO[s.gesto] || G.txt, cerca: true });
  if (suya) return marcador.guia(plena.t > 0 ? { id: S.id, cual: 'Secundaria · Toca para volver a la temporada', titulo: S.titulo, txt: S.txt } : { id: S.id, corta: true, cual: '', titulo: S.titulo, txt: '' });
  marcador.guia(!bien && d ? { ...G, cual: d.apuesta ? 'Apuesta · Toca para volver a la temporada' : 'Toca para volver a la temporada', titulo: d.nombre || 'Sigue la flecha', txt: '', corta: plena.t <= 0 } : plena.t > 0 ? G : { ...G, corta: true, cual: '', txt: '' });
}
$('#guia').onclick = () => { if (estado !== 'juego' || !enCalle()) return; const s = pasoYa && sitioA(pasoYa.sitio); if (!s || carrera.destino === s) { charla.callar(); return abrirGps(); } ponerRumbo(s); orientar(0); };
/** Ciudad Circuito está cerrada hasta que acabas una temporada entre los diez primeros */
let avisada = false; function anteLaVerja(yo) {
  const v = t.plano.autodromo.verja, d = lejos(v, yo); if (d > 240) avisada = false; if (v.abierta || avisada || d > 75 || contando) return; avisada = true;
  marcador.avisar(`Ciudad Circuito abre para los ${TOP_PRO} primeros de la temporada`, '', 2600, true);
}
let tSitio = 0; function callejear(dt, S, m) {
  const coche = carrera.jugador, id = coche.modelo.id;
  const hito = carrera.rodaje.paso(coche, dt, S);
  carrera.verRodaje = false;
  if (hito) {
    const prima = cobrarRodaje(bolsa, id, hito);
    if (prima) { ganar(bolsa, prima); guardar(); }
  }
  carrera.cobrados = bolsa.rodaje[id] || 0;
  if ((tSitio -= dt) <= 0) { tSitio = 4; apuntarSitio(); }
  if (vida) { vivir(dt, S, m); if (estado !== 'juego') return; }
  if ((giraFlecha -= dt) <= 0) { giraFlecha = .06; marcador.flecha(carrera.falta > 14 ? flecha(carrera.guia, carrera.jugador) : 0); }
  if ((mirando -= dt) <= 0) {
    mirando = .4; const yo = carrera.jugador, d = carrera.destino, cuenta = q => q === carrera.trato.sitio ? -1 : q === d ? 0 : lejos(q, yo), s = carrera.sitios.filter(q => q.clase === 'prueba' && lejos(q, yo) < 135 && plazas(q).length && anfitrion(q, op.conquista)).sort((a, b) => cuenta(a) - cuenta(b))[0];
    const quiere = carrera.trato.sitio || d; if (hueste && hueste.s !== s && (lejos(hueste.s, yo) > 60 || s === quiere)) { if (hueste.c) quitarCoche(hueste.c); hueste = null; }
    if (!hueste && s && !vida?.ocupada && !faena?.ocupado) { const H = hueste = { s, c: null }, quien = anfitrion(s, op.conquista); traerCoche(quien, F => { const c = carrera.traer(F, plazas(s)[0]); carrera.anfitrion(c, s); return c; }).then(c => { if (hueste !== H) { if (c) quitarCoche(c); } else if (c) H.c = c; else hueste = null; }).catch(q => { if (hueste === H) hueste = null; fallo(q); }); }
    if (despedida && yo.vel > 3 && !contando && op.voces === 'si' && charla.decir(despedida)) despedida = null;
    orientar(.4); presentar(.4); anteLaVerja(yo);
    for (let i = idos.length; i--;) { const q = idos[i]; q.t += .4; if (q.t > 9 || lejos(q.c, yo) > 90) { idos.splice(i, 1); quitarCoche(q.c); } }
  }
  if (cuentaAtras > 0 && !vida?.acompana && !retos?.ocupado && !faena?.activo && (cuentaAtras -= dt * (carrera.jugador.vel > 8 ? 1 : .2)) <= 0) {
    const L = pendientes(op.historia, op.conquista, 'menu'), corta = L.find(k => !entera(k)); if (L.length && carrera.jugador.vel < 2 && !corta && !carrera.trato.sitio) contarParados(L[0]).catch(fallo); else if (corta) contarEnCalle(corta).then(() => { if (enCalle()) cuentaAtras = 4; }); else if (L.length) cuentaAtras = 4;
  }
}
const entera = id => ['llegada', 'temporada'].includes(id); // lo que se cuenta con el coche parado, nada más volver a la calle
async function ponerseAlDia() { if (!enCalle() || estado !== 'juego' || contando) return; const [k] = pendientes(op.historia, op.conquista, 'menu'); if (k && entera(k)) await contarParados(k); }
let contando = false;
async function contarEnCalle(id, apuntar = true) {
  if (contando || !enCalle()) return; contando = true; const de = carrera, vienen = []; let entera = true;
  try {
    if (!ESCENAS[id].sinCoches) for (const quien of quienes(id).slice(0, 2)) { const c = await traerCoche(quien, F => carrera.junto(F, 22 + vienen.length * 10, vienen.length ? -1 : 1)); if (c) vienen.push(c); }
    if (carrera === de) entera = await charla.contar(frases(id)); if (entera && apuntar && carrera === de) { vista(op.historia, id); guardar(); }
  } catch (e) { fallo(e); } finally { contando = false; }
  if (carrera === de) for (const c of vienen) { carrera.papel(c, 'huye'); idos.push({ c, t: 0 }); }
}

async function contarParados(id) {
  const de = carrera, yo = carrera.jugador, s = Math.sin(yo.rumbo), k = Math.cos(yo.rumbo), L = [[8.5, 3.3, 2.8], [11, -2.8, 3.4]].map(([a, b, g]) => ({ x: yo.x + a * s + b * k, z: yo.z + a * k - b * s, rumbo: yo.rumbo + g })), vienen = []; estado = 'habla'; carrera.abierto = false; contando = true; document.body.classList.add('cine'); let bien = true;
  try { if (!ESCENAS[id].sinCoches) for (const quien of quienes(id).slice(0, L.length)) { const c = await traerCoche(quien, F => carrera.traer(F, L[vienen.length], 'quieto')); if (c) vienen.push(c); } bien = await enPie([id]); } catch (e) { fallo(e); return; } finally { contando = false; }
  if (carrera !== de || estado !== 'habla') return; if (bien) { vista(op.historia, id); guardar(); } document.body.classList.remove('cine'); carrera.abierto = true; escena.camaraJuego.saltar(carrera.jugador); alVolante(); cuentaAtras = 4; for (const c of vienen) { carrera.papel(c, 'huye'); idos.push({ c, t: 0 }); }
}

/** Ya has hecho la maniobra del sitio */
async function entrar(s) {
  if (estado !== 'juego') return; const yo = carrera.jugador; if (s.copa && elegirCopa(op.conquista, s.copa)) guardar(); sonido.pitido(880, .2, .2); vibrar(30); escena.romperSitio(s.id);
  if (s.tienda === 'gasolina') { const D = yo.dano, sano = D.total < .02; yo.nitro = 1; yo.nitroSeco = false; Object.assign(D, { total: 0, zonas: [0, 0, 0, 0], golpes: [], roto: 0, version: D.version + 1 }); if (carrera.destino?.id === s.id) seguirCamino(); marcador.avisar(sano ? 'Turbo lleno' : 'Turbo lleno y chapa nueva', 'bien', 1600, true); carrera.trato.olvidar(yo, carrera.sitios); return; }
  apuntarSitio(); if (s.tienda === 'escuela') return irEscuela(); marcador.lance(null); if (vida) vida.soltar(); retos?.soltar();
  if (s.clase === 'tienda') return abrirTienda(s);
  const S = secundaria(s.id); if (S && !op.historia.tutoriales.includes('plan:' + S.id)) { let si = true; await aPantalla(async () => { si = await contarMision(S); }); if (!enCalle() || estado !== 'juego') return; if (!si) { op.historia.tutoriales = op.historia.tutoriales.filter(k => k !== 'plan:' + S.id); return dejarSitio(); } }
  if (S?.tipo === 'encargo') {
    dejarSitio(); if (faena.activo) faena.dejar(); const lejos1 = S.encargo.clase === 'caza' ? 46 : 0, q = t.plano.calleLejos(s.x + Math.sin(s.rumbo) * lejos1, s.z + Math.cos(s.rumbo) * lejos1, {});
    if (faena.empezar({ i: 0, paga: 0, ...S.encargo, sec: S.id, punto: { x: q.x, z: q.z, rumbo: s.rumbo, nombre: S.titulo } })) marcador.avisar(S.titulo, 'bien', 2200); return;
  }
  posado = { x: yo.x, z: yo.z, rumbo: yo.rumbo }; const Q = prueba(op.conquista, s.id), de = carrera; charla.callar(); let juega = null;
  if (Q.apuesta) { if (!op.historia.tutoriales.includes('hoja:apuestas')) { op.historia.tutoriales.push('hoja:apuestas'); await aPantalla(() => cartel.explicar(['apuestas'], datosHojas())); if (carrera !== de || estado !== 'juego') return; } juega = await apostar(Q); if (carrera !== de) return; if (!juega) return dejarSitio(); }
  if (Q.copa && !Q.copa.k && !await aceptarCopa(Q)) return carrera === de ? dejarSitio() : undefined;
  const L = pendientes(op.historia, op.conquista, 'antes', Q); if (L.length) { P = Q; if (!await contarAqui(L)) return; }
  correr(s.id, juega?.id === 'nada' ? null : juega);
}
/** Antes de la primera carrera de una copa: su entrada, cómo se gana si es la primera de su clase y quién la corre. Después ya no se puede cambiar de copa esa semana */
async function aceptarCopa(Q) { let si = false; await aPantalla(async () => { const T = op.historia.tutoriales, k = 'copa:' + Q.copa.tipo, nueva = !Q.campeonato && !T.includes(k); si = await cartel.copa([hojaEntrada(Q), ...(nueva ? [{ hoja: Q.copa.tipo, D: datosHojas(), boton: 'Siguiente', no: 'Ahora no' }] : []), hojaInscritos(Q)]); if (si && nueva) { T.push(k); guardar(); } }); return si && enCalle() && estado === 'juego'; }
const dibujoDe = id => { const q = plano(bosquejo(id), 110); return `<svg viewBox="${q.caja}" aria-hidden="true"><path d="${q.d}"/></svg>`; };
function hojaEntrada(Q) {
  const C = copaDe(op.conquista, Q.copa.cat), K = COPAS[C.cat], T = TIPOS[C.tipo], B = BANDAS[C.banda], V = new Map(); for (const q of C.carreras) { const id = q.circuito.replace(/_r$/, ''); if (!V.has(id)) V.set(id, q); }
  const L = [...V.values()], camp = C.cat === 'camp'; return { entrada: true, color: K.color, banda: C.banda || null, sobre: cuando(op.conquista), titulo: C.nombre, txt: camp ? 'Los diez primeros del Ranking, diez carreras y un solo campeón.' : T.corto, datos: [[camp ? 'final' : T.icono, camp ? 'Campeonato' : T.nombre], ['apuesta', `Premio: ${miles(K.premio)}`], ...(B ? [[C.banda, `Organiza ${B.nombre}`]] : [])], da: camp ? null : reparto(C.cat), circuitos: L.slice(0, 4).map(q => ({ nombre: ruta(q.circuito).nombre, svg: dibujoDe(q.circuito) })), boton: 'Siguiente', no: 'Ahora no' };
}
function hojaInscritos(Q) {
  const T = Q.copa.tipo, e = op.conquista, K = COPAS[Q.copa.cat], D = Object.fromEntries(tablaRanking(e).map(f => [f.id, f])), da = reparto(Q.copa.cat), B = BANDAS[Q.bandaReal];
  const suma = `El podio suma ${da[0]}, ${da[1]} y ${da[2]} en el Ranking.`, pie = `Quien gane la copa se lleva ${miles(K.premio)}.`;
  if (T === 'caza') return hojaCuadro(cuadroDe(e), { color: K.color, sobre: `Organiza ${B.nombre}`, titulo: Q.nombre, txt: `Tu primer cruce es contra ${nombreDeId(Q.quien)}.` + ' ' + suma, pie, boton: 'Correr', no: 'Ahora no' }, nombreDeId);
  return { color: K.color, sobre: B ? `Organiza ${B.nombre}` : 'Los diez primeros del Ranking', titulo: Q.nombre, txt: `${Q.campeonato ? `${Q.copa.de} carreras: 3, 2 y 1 puntos para los tres primeros.` : comoSeGana(T)} ${suma}`, emblema: Q.bandaReal, pie, boton: 'Correr', no: 'Ahora no', filas: ['tu', ...inscritos(e)].map(id => D[id]).sort((a, b) => a.puesto - b.puesto).map((f, k) => ({ puesto: k + 1, nombre: nombreDeId(f.id), pts: `#${f.puesto}`, yo: f.id === 'tu', color: colorDeId(f.id), llano: true })) };
}
const nombreDeId = id => id === 'tu' ? nombreDe(op.yo || {}) : CORREDOR_DE[id].nombre, colorDeId = id => id === 'tu' ? '#ffc92e' : id === 'vargas' ? '#ff3548' : BANDAS[CORREDOR_DE[id].banda]?.color || '#8d8797';
/** Lo que se cuenta con el coche parado en un sitio, antes de lo que se ha venido a hacer. Falso si se ha cortado */
async function contarAqui(ids) { const de = carrera; estado = 'habla'; carrera.abierto = false; document.body.classList.add('cine'); return await enPie(ids) && carrera === de && estado === 'habla'; }
/** Una pregunta con las respuestas en los mandos del coche. Devuelve el id de lo elegido, o null si se sale sin elegir */
function preguntar({ titulo, color, salida, opciones }) {
  estado = 'habla'; carrera.abierto = false; document.body.classList.remove('cine'); marcador.guia(null); marcador.lance(null); return new Promise(si => mostrador.abrir({ titulo, color, salida, alSalir: () => si(null), hacer: () => [{ nombre: 'Elige', opciones, alAceptar: o => { if (o.no) return; mostrador.cerrar(); si(o.id); return 'fuera'; } }] }));
}
function dejarSitio() { P = null; apuesta = null; carrera.abierto = true; carrera.trato.olvidar(carrera.jugador, carrera.sitios); escena.camaraJuego.saltar(carrera.jugador); alVolante(); }
/** Lo que se pone encima de la mesa contra quien espera en el distrito. Devuelve la opción elegida, o null si te lo piensas mejor */
async function apostar(Q) {
  const A = Q.apuesta, C = CORREDOR_DE[A.quien], L = apuestas(op.conquista, A); if (A.revancha) L.unshift({ id: 'nada', nombre: `Solo por tu ${COCHES[A.revancha].nombre}`, gana: 'Si ganas, lo recuperas con todo lo que llevaba.', pierde: 'Si pierdes, no pasa nada.' });
  const id = await preguntar({ titulo: `¿Qué te juegas contra ${C.nombre}?`, color: BANDAS[A.banda].color, salida: 'Ahora no', opciones: L.map(a => ({ id: a.id, nombre: a.nombre, verbo: a.no ? 'No se puede' : a.id === 'nada' ? 'Correr' : 'Apostar', precio: a.cuanto ? miles(a.cuanto) : '', no: a.no, nota: a.no || `${a.gana} ${a.pierde}` })) });
  return id ? L.find(a => a.id === id) : null;
}
/** Dejar a medias una carrera con algo en juego es perderla. En una copa cuentas como último, y los demás acaban la suya: devuelve lo que ha pasado */
function rendirse() {
  if (resuelta || !P || !P.copa && !P.apuesta) return null; const pasa = resolver(op.conquista, P, { puesto: P.copa ? P.elenco.length + 1 : 2, gana: false, ordenIds: P.copa && porPuntos(P.copa.tipo) ? [P.elenco[0].corredorId] : null, opcion: apuesta, tiempo: ABANDONA, margen: P.papel === 'defiende' ? ABANDONA : -ABANDONA }); apuesta = null; if (op.sitio) op.sitio = revisarSitio({ ...op.sitio, id: null });
  perdido = pasa.find(q => q.tipo === 'apuesta')?.frases[0]?.txt || null; guardar(); return pasa.find(q => q.tipo === 'copa') || null;
}
let perdido = null;

// --- Tiendas y pausa: se eligen las cosas con los mandos del coche ------------------
const mostrador = crearMostrador($('#mostrador'), { alSonar: pitar });
const modeloMio = () => { const id = miCoche(); return afinar(mejorar(COCHES[id], montaje(bolsa, id)), miEstilo().puesta); };
let enFoso = null, probando = 0; // enFoso: coche que se está mirando
const J = {
  op, horas: HORAS, bolsa, e: op.conquista, id: miCoche, estilo: () => op.garaje[miCoche()], guardar,
  probar(E) { clearTimeout(probando); probando = setTimeout(() => { if (enCalle()) escena.vestir(miEstilo(miCoche(), revisarEstilo(miCoche(), E))); }, 70); },
  quedar(E) { op.garaje[miCoche()] = revisarEstilo(miCoche(), E); guardar(); J.probar(op.garaje[miCoche()]); },
  mirar(v, luces = false) { if (estado !== 'tienda') return; const O = escena.camaraJuego.orbita; escena.camaraJuego.orbita = { ...v, x: O?.x, y: O?.y, z: O?.z, nueva: !O }; escena.luzTaller = luces ? .85 : 0; },
  traer(id) { if (enFoso === id) return; enFoso = id; escena.traerCoches([id]).then(() => { if (enFoso === id && enCalle()) escena.vestir(miEstilo(id), id); }).catch(fallo); },
  cambiar(id) { op.conquista.coche = id; guardar(); },
  cara: k => `<img src="${bustos.foto(k)}" alt="">`,
  dibujo: dibujoDe,
  circuitos: () => Object.entries(CIRCUITOS).map(([id, C]) => ({ id, nombre: C.nombre, texto: `${(bosquejo(id).largo / 1000).toFixed(1).replace('.', ',')} km. ${C.texto}`, donde: !RUTAS[id] ? 'fuera' : RUTAS[id].isla ? 'isla' : 'ciudad' })),
  vista: k => op.historia.vistas.includes(k), fuera(f) { mostrador.cerrar(); estado = 'habla'; escena.camaraJuego.orbita = null; escena.luzTaller = 0; guardar(); f(); },
  zarpar() { guardar(); mostrador.cerrar(); guardarSitio(); libre = null; correr(); },
  ajustes: f => [f('Dirección', 'volante', VOLANTE, 'Elige entre joystick flotante o flechas fijas a la izquierda.'), f('Joystick', 'direccion', DIRECCION, 'Cuánto hay que mover el pulgar para girar a fondo.'), f('Retrovisor', 'retrovisor', RETROVISOR), f('Cámara', 'vista', VISTAS_OP), f('Marcador', 'marcador', MARCADOR), f('Ayuda en curvas', 'ayuda', SINO, 'Solo viene puesta la guía del suelo. Pon aquí las que quieras.'), f('Ayuda al frenar', 'frenada', FRENADAS), f('Guía en el suelo', 'guia', SINO, 'En la calle, el camino hasta lo que toca. En carrera, la trazada y dónde frenar. Viene puesta: quítala si no la necesitas.'), f('Música', 'musica', VOLUMENES), f('Voces', 'voces', SINO, 'Lo que os decís por la radio durante las carreras.'), f('Gráficos', 'calidad', CALIDADES), f('Imágenes por segundo', 'fluidez', FLUIDEZ), f('Golpes', 'danos', DANOS), f('Contador de FPS', 'contador', SINO), { nombre: 'Idioma / Language', actual: IDIOMA, opciones: Object.entries(IDIOMAS).map(([id, nombre]) => ({ id, nombre, hecho: id === IDIOMA, precio: id === IDIOMA ? 'Puesto' : '', nota: 'Al cambiarlo, el juego se abre otra vez donde estabas.' })), alAceptar: o => { if (o.id !== IDIOMA && ponerIdioma(o.id)) { guardarSitio(); guardar(); location.reload(); } } }],
  escenas: () => { const L = Object.keys(ESCENAS).filter(k => op.historia.vistas.includes(k) && lineas(k).length && !k.startsWith('modo:')); return L.length ? [{ nombre: 'Lo que pasó', opciones: L.map(k => ({ id: k, nombre: ESCENAS[k].titulo, dibujo: `<img src="${bustos.foto(quienes(k)[0] || 'tu')}" alt="">`, verbo: 'Escuchar', nota: 'Vuelve a oírlo por la radio.' })), alAceptar: o => { charla.callar(); charla.contar(frases(o.id)); } }] : []; },
  aplicar(k) {
    if (k === 'volante' || k === 'direccion' || k === 'ayuda' || k === 'marcador') ajustar();
    if (k === 'vista' && escena) escena.camaraJuego.vista = Math.max(0, VISTAS.indexOf(op.vista));
    if (k === 'retrovisor') { retroCola = 0; retro?.olvidar(); if (op.retrovisor === 'no') marcador.retrovisor(false, null); }
    if (k === 'fluidez') nuevoRitmo(); if (k === 'musica') musica.volumen = VOLUMENES[op.musica].v; if (k === 'voces') charla.callar(); if (k === 'contador') $('#fps').hidden = op.contador !== 'si'; if (k === 'danos' && carrera) for (const c of carrera.coches) if (!c.firma) c.soloChapa = op.danos === 'chapa';
    if (k === 'calidad') { op.fijada = true; op.ritmo = {}; escena.reescalar(1); escena.ahorrar(0); escena.ponerCalidad(op.calidad); nuevoRitmo(); }
  },
};
const ajustar = () => {
  document.body.classList.toggle('flechas', op.volante === 'botones');
  document.body.classList.toggle('hud-minimo', op.marcador === 'minimo');
  entrada.ajustar({ sensible: DIRECCION[op.direccion].recorrido, ayuda: op.ayuda === 'si' ? 1 : 0, modoGiro: op.volante });
}, TIENDA = crearTiendas(J);
function abrirTienda(s) {
  const D = TIENDAS[s.id]; estado = 'tienda'; carrera.abierto = false; enFoso = miCoche(); charla.callar(); escena.camaraJuego.orbita = null; const habia = JSON.stringify([montaje(bolsa, miCoche()), miCoche()]); 
  marcador.guia(null); const quien = !D.quien || (D.de && !op.conquista.rendidas.includes(D.de)) ? 'polvo' : D.quien; if (s.id === 'taller' && empezando(op.conquista)) charla.decir({ quien: 'candelaria', gesto: 'normal', txt: 'En «Mejoras» está lo que corre. En «Personalizar», lo que se ve. Gasta en las dos cosas, pero por ese orden.' }); else if (D.saludo) charla.decir({ quien, gesto: 'risa', txt: D.saludo[Math.floor(Math.random() * D.saludo.length)] });
  mostrador.abrir({ titulo: s.nombre, color: s.color, hacer: TIENDA.abrir(s.tienda), salida: 'Salir a la calle', alSalir: () => { ocultarTutorial(); if (s.tienda === 'taller') op.historia.taller = true; const V = visitar(op.conquista, s.tienda); if (V) { guardar(); rehacerSitios(); seguirCamino(); } if (carrera.destino?.id === s.id) seguirCamino(); // lo que te has probado sin pagar se queda dentro
    const yo = carrera.jugador; op.garaje[miCoche()] = soloPagado(bolsa, miCoche(), op.garaje[miCoche()]); yo.modelo = modeloMio(); J.traer(miCoche()); J.probar(J.estilo()); escena.camaraJuego.orbita = null; escena.luzTaller = 0; escena.camaraJuego.saltar(yo); carrera.abierto = true; carrera.trato.olvidar(yo, carrera.sitios); guardar(); if (JSON.stringify([montaje(bolsa, miCoche()), miCoche()]) !== habia) sonido.iniciar(carrera.coches, yo).then(() => sonido.arrancar()).catch(() => {}); cuentaAtras = 2; alVolante(); if (V) ponerseAlDia().then(() => { if (enCalle() && estado === 'juego' && !empezando(op.conquista) && !op.historia.tutoriales.includes('temporada:cartel')) return presentarTemporada(); }).catch(fallo); } });
}
const pausa = crearPausa($('#pausa'), { alSonar: pitar });
const PASO_REANUDA = .72;
let reanuda = 0;
const necesitaCuenta = () => (!enCalle() && carrera?.estado === 'carrera') || (enCalle() && carrera?.jugador?.vel > 8);
function reanudar() {
  if (necesitaCuenta()) {
    estado = 'reanuda'; reanuda = PASO_REANUDA * 3;
    entrada.activa = true; entrada.medir();
    marcador.cuenta('3'); sonido.pitido(440, .24, .22);
  } else {
    alVolante();
  }
}
/** Guarda la partida cuando lo pides desde la pausa. Sola también se guarda, pero así te quedas tranquilo */
function guardarPartida() {
  if (enCalle()) apuntarSitio(); const va = guardar(), h = new Date();
  dicho.guardar = { hecho: va, precio: va ? `Guardada a las ${h.getHours()}:${String(h.getMinutes()).padStart(2, '0')}` : 'No se ha guardado', nota: va ? enCalle() ? 'Al volver seguirás en este mismo sitio.' : 'Lo ganado está a salvo. Esta carrera empezará otra vez desde la salida.' : 'El móvil no deja guardar. Libera algo de espacio y prueba otra vez.' };
  return va;
}
// La copia de la partida y la opinión. traida: la copia leída que espera un sí
let traida = null, dicho = {};
const queda = (id, precio, nota) => { dicho[id] = { precio, nota }; if (pausa.abierto) pausa.rehacer(); }, anterior = () => { try { const q = localStorage.getItem('calima-anterior'); return q ? JSON.parse(q) : null; } catch { return null; } };
/** Cambia la partida por otra y vuelve a abrir el juego. La de ahora se queda aparte, para poder deshacerlo */
function cambiarPartida(otra) { guardar(); try { const mia = localStorage.getItem('calima'); localStorage.setItem('calima', JSON.stringify(otra)); if (mia) localStorage.setItem('calima-anterior', mia); } catch { queda('traer', 'No se ha podido', 'El móvil no deja guardar. Libera algo de espacio y prueba otra vez.'); return; } mudo = true; location.reload(); }
const misDatos = () => { const g = escena.renderer.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return { version: VERSION, agente: navigator.userAgent, grafica: g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER), calidad: CALIDADES[op.calidad].nombre || op.calidad, medidas: escena.medidas, fps: ritmo?.media ? 1000 / ritmo.media : 0, pantalla: 1000 / compas.pantalla, calor: freno.calor, cuenta: op.cuenta, donde: P ? `${P.nombre} (${MODOS[P.modo].nombre})` : enCalle() ? `la calle, ${carrera.barrio?.() || 'Calima'}` : 'una carrera libre', e: op.conquista }; };
const filaAjuste = (nombre, clave, datos, nota, atenuado = false) => ({
  nombre, nota, atenuado, actual: String(op[clave]),
  opciones: Object.entries(datos).map(([k, d]) => ({ id: k, nombre: d.nombre || k[0].toUpperCase() + k.slice(1), texto: d.texto || nota })),
  alElegir: id => { op[clave] = id; J.aplicar(clave); guardar(); },
});
function accionesCopia() {
  const con = (id, o) => ({ ...o, ...(dicho[id] ? { estado: dicho[id].precio, nota: dicho[id].nota } : {}) });
  const vieja = traida ? null : anterior();
  if (traida) {
    return [
      { nombre: 'Usar esta copia', primario: true, nota: `${traida.resumen}. Sustituye a la partida de ahora, que se guarda aparte.`, alElegir: () => { cambiarPartida(traida.partida); return 'fuera'; } },
      { nombre: 'Dejar la mía', nota: `La tuya: ${resumen(op)}.`, alElegir: () => { traida = null; } },
    ];
  }
  return [
    con('opinar', { nombre: 'Enviar opinión', nota: 'Di qué te gusta y qué cambiarías. Eliges tú por dónde enviarla, y lleva datos del móvil y de la partida, sin tu nombre.', alElegir: () => { compartir(decir('Opinión de Rebufo'), decir(escribirOpinion(misDatos()))).then(r => { if (r.ok) queda('opinar', r.copiado ? 'Copiada' : 'Gracias', r.copiado ? 'El texto está copiado. Pégalo en el mensaje o correo que quieras y complétalo.' : 'Cada opinión ayuda a mejorar el juego.'); }); } }),
    con('copiar', { nombre: 'Guardar una copia', nota: 'Un archivo con toda tu partida, para no perderla o seguir en otro móvil.', alElegir: () => { guardar(); guardarArchivo(nombreCopia(new Date()), hacerCopia(op, VERSION)).then(r => { if (r.ok) queda('copiar', 'Hecha', 'Guárdala donde no se pierda: en la nube o en un mensaje para ti.'); else if (r.mal) queda('copiar', 'No se ha guardado', 'Prueba en otra carpeta.'); }); } }),
    con('traer', { nombre: 'Traer una copia', nota: 'Abre un archivo guardado antes. Verás lo que lleva antes de cambiar nada.', alElegir: () => { abrirArchivo(TOPE_COPIA).then(r => { if (!r.ok) { if (r.mal) queda('traer', 'No se ha abierto', 'Prueba con otro archivo.'); return; } const q = leerCopia(r.texto); if (q.mal) return queda('traer', 'No vale', q.mal); traida = q; if (pausa.abierto) pausa.rehacer(); }); } }),
    ...(vieja?.conquista && !deAntes(vieja.conquista) ? [{ nombre: 'Partida anterior', nota: 'La que tenías antes de empezar de cero o de traer una copia.', alElegir: () => { traida = { partida: vieja, resumen: resumen(vieja) }; } }] : []),
  ];
}
function pausar() {
  ocultarTutorial(); marcarFocoTutorial(null);
  traida = null; dicho = {};
  estado = 'pausa'; reanuda = 0; entrada.activa = false;
  marcador.cuenta(''); marcador.retrovisor(false, null);
  const sub = P ? `${P.nombre} · ${P.copa ? P.copa.etapa : MODOS[P.modo].nombre}` : enCalle() ? `${cuando(op.conquista)} · Puesto ${puestoJugador(op.conquista)}` : (libre?.nombre || CIRCUITOS[op.circuito]?.nombre || '');
  const accionGuardar = () => ({ nombre: 'Guardar partida', hecho: !!dicho.guardar?.hecho, estado: dicho.guardar?.precio, nota: dicho.guardar?.nota || 'La temporada, el dinero, los coches y el sitio en el que estás.', alElegir: () => guardarPartida() });
  const hacer = () => {
    const acciones = [
      { nombre: 'Reanudar', primario: true, nota: necesitaCuenta() ? 'Vuelves con cuenta atrás de 3 segundos para situarte.' : '', alElegir: () => { pausa.salir(); return 'fuera'; } },
    ];
    if (carrera.reponer && carrera.estado === 'carrera') acciones.push({ nombre: enCalle() ? 'Volver a la calzada' : 'Volver a la pista', nota: 'Te recoloca en el asfalto si te has salido o atascado.', alElegir: () => { pausa.cerrar(); alaPista(); alVolante(); return 'fuera'; } });
    if (enCalle()) {
      acciones.push(
        ...(parche.hay ? [{ nombre: 'Actualizar el juego', estado: dicho.parche?.precio, nota: dicho.parche?.nota || 'Hay una versión nueva en Google Play. Tu partida se conserva.', alElegir: () => { actualizarJuego(); } }] : []),
        { nombre: 'Mapa', nota: `Ahora: ${pasoDe(op.conquista).titulo}.`, alElegir: () => { pausa.cerrar(); abrirGps(); return 'fuera'; } },
        ...(abierto(op.conquista, 'equipo') ? [{ nombre: 'Mi Banda', nota: 'Quién corre contigo y qué te da cada cual.', alElegir: () => { pausa.cerrar(); abrirGps('mibanda'); return 'fuera'; } }] : []),
        { nombre: 'Guía', nota: 'Qué es cada icono y cómo funciona lo que ya conoces.', alElegir: () => { pausa.cerrar(); abrirGps('guia'); return 'fuera'; } },
        { nombre: 'Tu personaje', nota: `${nombreEntero(op.yo || {})}. Cambia tu nombre, tu cara y tu ropa.`, alElegir: () => { pausa.cerrar(); inscribirse().then(alVolante); return 'fuera'; } },
        accionGuardar(),
      );
    }
    const enJuego = !!(P?.copa || apuesta); // una copa no se repite, y lo apostado se pierde
    if (!enCalle() && !P?.copa && !P?.apuesta) acciones.push({ nombre: 'Empezar otra vez', nota: 'Reinicia esta prueba desde la salida.', alElegir: () => { pausa.cerrar(); alVolante(); escuela && !escuela.carrera ? irEscuela() : correr(P?.id); return 'fuera'; } });
    if (!enCalle()) acciones.push({ nombre: 'Abandonar', peligro: true, nota: P?.copa ? P.copa.tipo === 'caza' ? 'Pierdes este cruce y quedas fuera de la copa.' : P.copa.tipo === 'crono' ? P.copa.k ? 'Te quedas sin tiempo: acabas la final en último lugar.' : 'Te quedas sin tiempo y fuera de la final.' : 'Acabas en último lugar esta carrera, sin puntos. La copa sigue.' : enJuego ? 'Vuelves a la calle y pierdes lo que has apostado.' : 'Vuelves a la calle. La prueba no cuenta.', alElegir: () => { pausa.cerrar(); escuela = null; marcarFocoTutorial(null); abandonar().catch(fallo); return 'fuera'; } });

    return [
      {
        nombre: enCalle() ? 'Pausa' : 'Carrera',
        bloques: [
          { tipo: 'acciones', items: acciones },
          {
            tipo: 'ajustes',
            titulo: 'Ajustes rápidos',
            items: [
              filaAjuste('Cámara', 'vista', VISTAS_OP),
              filaAjuste('Dirección', 'volante', VOLANTE, 'Elige entre joystick flotante o flechas fijas a la izquierda.'),
              filaAjuste('Retrovisor', 'retrovisor', RETROVISOR),
              filaAjuste('Música', 'musica', VOLUMENES),
            ],
          },
        ],
      },
      {
        nombre: 'Controles',
        bloques: [{
          tipo: 'ajustes',
          items: [
            filaAjuste('Dirección', 'volante', VOLANTE, 'Elige entre joystick flotante o flechas fijas a la izquierda.'),
            filaAjuste('Joystick', 'direccion', DIRECCION, op.volante === 'botones' ? 'Solo se usa cuando eliges joystick.' : 'Cuánto hay que mover el pulgar para girar a fondo.', op.volante === 'botones'),
            filaAjuste('Retrovisor', 'retrovisor', RETROVISOR),
            filaAjuste('Cámara', 'vista', VISTAS_OP),
            filaAjuste('Guía en el suelo', 'guia', SINO, 'En la calle, el camino hasta lo que toca. En carrera, la trazada y dónde frenar. Viene puesta: quítala si no la necesitas.'),
            filaAjuste('Ayuda en curvas', 'ayuda', SINO, 'Solo viene puesta la guía del suelo. Pon aquí las que quieras.'),
            filaAjuste('Ayuda al frenar', 'frenada', FRENADAS),
            filaAjuste('Golpes', 'danos', DANOS),
          ],
        }],
      },
      {
        nombre: 'Pantalla y sonido',
        bloques: [{
          tipo: 'ajustes',
          items: [
            filaAjuste('Música', 'musica', VOLUMENES),
            filaAjuste('Voces', 'voces', SINO, 'Lo que os decís por la radio durante las carreras.'),
            filaAjuste('Marcador', 'marcador', MARCADOR),
            filaAjuste('Gráficos', 'calidad', CALIDADES),
            filaAjuste('Imágenes por segundo', 'fluidez', FLUIDEZ),
            filaAjuste('Contador de FPS', 'contador', SINO),
            {
              nombre: 'Idioma / Language',
              nota: 'Al cambiarlo, el juego se abre otra vez donde estabas.',
              actual: IDIOMA,
              opciones: Object.entries(IDIOMAS).map(([id, nombre]) => ({ id, nombre })),
              alElegir: id => { if (id !== IDIOMA && ponerIdioma(id)) { guardarSitio(); guardar(); location.reload(); return 'fuera'; } },
            },
          ],
        }],
      },
      {
        nombre: 'Guía y Partida',
        bloques: [
          { tipo: 'acciones', titulo: 'Guardar y copia', items: [...(!enCalle() ? [accionGuardar()] : []), ...accionesCopia()] },
          ...guiaDe(op.conquista).map(g => ({ tipo: 'iconos', titulo: g.titulo, items: g.items })),
          { tipo: 'guia', titulo: 'Controles y reglas', items: comoSeJuega(dedo) },
        ],
      },
    ];
  };
  pausa.abrir({ titulo: enCalle() ? 'Con el coche parado' : 'Pausa', sub, hacer, alSalir: reanudar });
}

/** Dejar la carrera. En una copa se enseña cómo queda la clasificación antes de seguir */
async function abandonar() {
  const R = rendirse(); guardarSitio(); if (R) { estado = 'habla'; if (await cartel.copa(hojasCopa(R))) return sigueCopa(R); } else alVolante(); P = null; await pasear(posado); if (perdido && enCalle()) marcador.avisar(perdido, 'mal', 2600, true); perdido = null;
}

// El mapa grande, con sus pestañas
let mapa = null;
function abrirGps(tab = 'temporada') {
  estado = 'gps'; entrada.activa = false; ocultarTutorial();
  bustos?.pedir('polvo', 'vargas', ...Object.values(BANDAS).map(B => B.jefe.toLowerCase()));
  mapa ||= crearMapaIsla($('#gpsMapa'), {
    pestanas: $('#gpsPestanas'),
    cara: k => bustos.foto(k),
    alIr: id => { cerrarGps(); elegirRumbo(sitioA(id)); },
    alExplicar: ids => { $('#gps').hidden = true; aPantalla(() => cartel.explicar(ids, datosHojas())).then(() => { if (enCalle() && estado === 'juego') abrirGps(mapa.pestana); }); },
    alEncargo: W => { cerrarGps(); if (!enCalle() || !faena) return; if (faena.activo) faena.dejar(); retos?.soltar(); vida?.soltar(); if (faena.empezar(W)) marcador.avisar(W.nombre, 'bien', 2400); orientar(0); },
    alDejar: () => { cerrarGps(); faena?.dejar(); },
    alCambiar: () => guardar(),
  });
  $('#gps').hidden = false; op.mapa = 1;
  const y = carrera.jugador, de = carrera;
  mapa.mostrar(op.conquista, null, { h: op.historia, tab, yo: { x: y.x, z: y.z, rumbo: y.rumbo }, destino: carrera.destino, sitios: carrera.sitios, desafios: carrera.desafios || [], encargo: faena?.activo?.W || null, camino: s => de.t.plano.camino(y.x, y.z, s.x, s.z) });
}
function cerrarGps() { ocultarTutorial(); $('#gps').hidden = true; alVolante(); }
$('#gpsCerrar').onclick = cerrarGps; $('#botonGps').onclick = () => { if (estado === 'juego' && enCalle()) { charla.callar(); abrirGps(); } }; $('#botonPausa').onclick = () => { if (estado === 'juego' || estado === 'reanuda') pausar(); };

// --- Fin de una carrera -------------------------------------------------------------
let ultimoRoce = 0, ultimaFlor = 0, resuelta = null;
const roto = () => { const { cuenta: n, caidas: d, racha: { mejor: m } } = carrera.destrozos; return `Destrozos: ${n}${d ? `, y ${d === 1 ? 'una estructura' : d + ' estructuras'} al suelo` : ''}.${m >= 4 ? ` Mejor racha: ${m} seguidos.` : ''}`; };
/** Dónde te deja un tiempo en la contrarreloj que corres. En la semifinal, ganar es pasar */
function deCrono(tiempo) { const puesto = 1 + Object.values(P.copa.tiempos).filter(s => s < tiempo).length; return { puesto, gana: P.copa.k ? puesto === 1 : puesto <= PASAN, tiempo }; }
function resolverPrueba() {
  const c = carrera.jugador, M = carrera.modo; if (!P || resuelta) return;
  const enCopa = P.copa && (P.modo === 'crono' || P.papel) ? P.papel ? { puesto: carrera.ganaCaza ? 1 : 2, gana: carrera.ganaCaza, margen: carrera.margen } : deCrono(c.tiempoFin) : null;
  const m = P.marcas ? medalla(P, c.tiempoFin) : 0, puesto = enCopa ? enCopa.puesto : P.marcas ? m : M === 'puertas' ? carrera.agotado ? 4 : 1 : carrera.puestoEquipo(), gana = enCopa ? enCopa.gana : M === 'duelo' ? carrera.ganaHilo : M === 'puertas' ? !carrera.agotado : superada(P, puesto);
  const e = op.conquista, orden = [...carrera.orden], ordenIds = orden.map(o => o.corredorId).filter(Boolean), banda = P.bandaReal, visto = ojo?.visto(), dinero = P.copa ? 0 : ganar(bolsa, premio(P, puesto, { gana, repetida: repetida(e, P) }));
  resuelta = { puesto, gana, medalla: m, dinero, orden, frases: [], toma: null, fichable: null, pasa: [], copa: null };
  if (op.sitio) op.sitio = revisarSitio({ ...op.sitio, id: null, en: P.id });
  const pasa = resuelta.pasa = resolver(e, P, { puesto, gana, ordenIds, opcion: apuesta, tiempo: enCopa?.tiempo ?? null, margen: enCopa?.margen ?? null }), C = resuelta.copa = pasa.find(q => q.tipo === 'copa') || null; if (C) { resuelta.puesto = C.puesto; resuelta.dinero = C.dinero; } else resuelta.dinero += pasa.reduce((n, q) => n + (q.tipo === 'apuesta' ? q.dinero : 0), 0);
  if (C?.cat === 'camp' && C.final === 1) op.historia.vueltas++;
  resuelta.frases = contar(e, pasa); resuelta.fichable = pasa.find(q => q.tipo === 'fichable')?.quien || null; apuesta = null;
  if (gana && visto && banda && BANDAS[banda]) for (const k of observar(e, banda, visto)) resuelta.frases.push({ mal: true, txt: `${BANDAS[banda].nombre} ya se lo ${BANDAS[banda].plural ? 'saben' : 'sabe'}: ${MANIAS[k].nota}.` });
  guardar();
}
function bajarse(L) {
  const yo = carrera.jugador, lim = t.ancho[yo.i] / 2 - 2; estado = 'cine'; ancla = yo.s; aparcar(yo, 0, Math.max(-lim, Math.min(lim, yo.via ? 0 : yo.d))); const S = [[12, 1.8, 2.7], [16, -2.2, 3.5], [21, 1.6, 2.9]]; let k = 0;
  const hablan = new Set(L.flatMap(id => quienes(id).map(cocheDe))); carrera.coches.forEach((c, i) => { if (c === yo) return; const q = hablan.has(c) && S[k++]; q ? aparcar(c, q[0], Math.max(-lim, Math.min(lim, q[1])), q[2]) : aparcar(c, -40 - i * 9, 0); });
}
/** Lo que merece parar y celebrarse: un podio de copa, el campeonato o una apuesta ganada */
function motivo() {
  const C = resuelta?.copa; if (C?.acaba) { if (C.cat === 'camp' && C.final === 1) return ['¡Campeonato de Calima!', `Temporada ${C.temporada.t} · La isla es tuya`, '#ffc92e', 3400]; if (C.final <= 3) return [C.final === 1 ? '¡La copa es tuya!' : C.final === 2 ? '¡Segundo puesto en la copa!' : '¡Tercer puesto en la copa!', `${C.nombre} · +${C.suma} en el Ranking`, COPAS[C.cat].color, 3000]; }
  if (C?.pasa) return ['¡A la final!', `Tiempo ${C.puesto} de 10`, COPAS[C.cat].color, 2000]; if (C?.duelo?.pata && C.duelo.sigue) return [C.duelo.ronda ? '¡A la final!' : '¡A la semifinal!', `Eliminas a ${nombreDeId(C.duelo.rival)}`, COPAS[C.cat].color, 2000];
  return null;
}
const yaVa = f => ({ puesto: f.puesto, nombre: nombreDeId(f.id), yo: f.id === 'tu', color: colorDeId(f.id) });
/** Cómo queda la copa tras cada carrera y, al acabar, lo que ha pasado en el Ranking, lo que se gana y el fin de la temporada */
function hojasCopa(R, regalos = []) {
  const K = COPAS[R.cat], H = R.clase === 'crono' ? hojasCrono(R, K) : R.clase === 'caza' ? hojasCaza(R, K) : hojasPuntos(R, K); return R.acaba ? alAcabar(R, regalos, H) : H;
}
function hojasCrono(R, K) {
  const final = !R.corte, mejor = R.tiempos[0][1];
  return [{ color: K.color, sobre: final ? 'Final' : 'Semifinal', titulo: R.nombre, emblema: R.banda, suben: R.corte || 3, filas: filasCrono(R.tiempos, R.corte, yaVa), txt: fraseCrono(R, mejor), pie: R.acaba ? `Acabas en el puesto ${R.final}.` : `Pasan los ${PASAN} mejores. La final es en otro circuito y los tiempos empiezan de cero.`, boton: R.acaba ? 'Siguiente' : 'Correr la final', no: R.acaba ? null : 'A la calle' }];
}
function hojasCaza(R, K) {
  const A = hojaCruce(R, K.color, nombreDeId); if (!R.duelo.pata) return [A]; const gana = R.final === 1;
  return [A, hojaCuadro(R.cuadro, { color: K.color, sobre: R.nombre, titulo: R.acaba ? gana ? 'Ganas la final' : `Puesto ${R.final}` : RONDAS[R.duelo.ronda + 1], txt: R.acaba ? gana ? 'Has ganado los tres cruces.' : R.final === 3 ? 'De quienes cayeron en semifinales, caíste por menos metros: el tercer puesto es tuyo.' : `Gana la copa ${nombreDeId(R.tabla[0].id)}.` : `Te toca contra ${nombreDeId(rivalDe(op.conquista))}, en otro circuito.`, boton: R.acaba ? 'Siguiente' : 'Correr', no: R.acaba ? null : 'A la calle' }, nombreDeId)];
}
function hojasPuntos(R, K) {
  const faltan = R.de - R.k, filas = R.tabla.map(f => ({ ...yaVa(f), pts: f.pts, mas: R.mas?.[f.id] || 0 })), yo = filas.find(f => f.yo);
  return [{ color: K.color, sobre: R.acaba ? 'Clasificación final' : `Tras la carrera ${R.k} de ${R.de}`, titulo: R.nombre, emblema: R.banda, filas, mueve: true, txt: R.acaba ? R.final === 1 ? R.cat === 'camp' ? 'El campeonato es tuyo.' : 'La copa es tuya.' : `Acabas en el puesto ${R.final}.` : `Vas en el puesto ${yo.puesto}, con ${yo.pts} ${yo.pts === 1 ? 'punto' : 'puntos'}.`, pie: R.acaba ? '' : faltan === 1 ? 'Queda una carrera.' : `Quedan ${faltan} carreras.`, boton: R.acaba ? 'Siguiente' : 'Siguiente carrera', no: R.acaba ? null : 'A la calle' }];
}
/** Lo que se cuenta cuando la copa ha terminado: el Ranking, los regalos y el fin de la temporada */
function alAcabar(R, regalos, H) {
  const e = op.conquista, sube = R.antes - R.ahora, K = COPAS[R.cat], da = R.cat === 'camp' ? [] : reparto(R.cat), gana = R.final === 1;
  H.push({ color: K.color, gana, banda: R.banda || null, sobre: 'Podio final', titulo: gana ? 'La copa es tuya' : R.final <= 3 ? 'Subes al podio' : `Gana la copa ${nombreDeId(R.tabla[0].id)}`, txt: gana ? `${R.nombre}: primer puesto.` : `Acabas en el puesto ${R.final}.`, podio: R.tabla.slice(0, 3).map((f, k) => ({ puesto: k + 1, nombre: nombreDeId(f.id), cara: f.id, da: da[k] ? miles(da[k]) : '', yo: f.id === 'tu', color: colorDeId(f.id) })), pie: da.length ? 'Estos puntos cuentan para el Ranking.' : '', boton: 'Siguiente' });
  H.push({ color: '#3fe6d2', sobre: 'El Ranking de Calima', titulo: sube > 0 ? `Subes ${sube === 1 ? 'un puesto' : sube + ' puestos'}` : sube < 0 ? `Bajas ${sube === -1 ? 'un puesto' : -sube + ' puestos'}` : 'Sigues igual', antes: R.antes, ahora: R.ahora, txt: R.suma ? 'Solo el podio de la copa da puntos. El tuyo ya cuenta.' : 'Esta vez no sumas: solo puntúa el podio. Los demás también han corrido su copa.', filas: [['Puntos de la copa', `+${miles(R.suma)}`], ...(R.defendia ? [['Puntos del año pasado que caducan', `−${miles(R.defendia)}`]] : []), ...(R.premio ? [['Premio del podio', `+${miles(R.premio)}`]] : []), ...(R.hito ? [[`Premio por entrar entre los ${R.hito.puesto} primeros`, `+${miles(R.hito.dinero)}`]] : [])] });
  for (const q of regalos) { const B = q.banda && BANDAS[q.banda]; H.push({ cara: B ? B.jefe.toLowerCase() : 'vargas', emblema: q.banda || null, color: B ? B.color : '#ff3548', sobre: B ? `Has ganado en casa de ${B.nombre}` : 'Has ganado el campeonato', titulo: COCHES[q.coche].nombre, txt: B ? `${B.jefe} te da su coche.` : 'Vargas te entrega las llaves de su coche.', como: q.dinero ? `Ya lo tenías: cobras ${miles(q.dinero)}.` : q.puesto ? 'Es mejor que el tuyo, así que ya lo llevas puesto.' : 'Lo tienes en el taller, en «Mis coches».' }); }
  if (R.clasifica) H.push({ cara: 'vargas', color: '#ff5a4f', sobre: `Puesto ${R.ahora} de ${TOTAL_RANKING}`, titulo: 'Ciudad Circuito', txt: 'Acabas el calendario entre los diez primeros. La verja está abierta: diez carreras y un solo campeón.', como: 'La línea verde te lleva a la primera.' });
  if (R.temporada) { const T = R.temporada, L = tablaRanking(e), mia = L.find(f => f.esJugador), M = [...L.slice(0, mia.puesto > 10 ? 9 : 10), ...(mia.puesto > 10 ? [mia] : [])]; H.push({ color: '#ffc92e', sobre: `Fin de la temporada ${T.t}`, titulo: `Empieza la ${T.t + 1}.ª`, txt: `${T.campeon === 'tu' ? 'Has ganado el campeonato' : `Gana el campeonato ${nombreDeId(T.campeon)}`}. Conservas tu puesto, tus coches y todo lo demás.`, pie: `Por acabar en el puesto ${T.puesto} cobras ${miles(T.dinero)}.`, filas: M.map(f => ({ ...yaVa(f), pts: miles(f.puntos) })) }); }
  H.at(-1).boton = 'Seguir'; return H;
}
/** La siguiente carrera de la misma copa, sin pasar por la calle */
function sigueCopa(R) { if (R.acaba) { P = null; return pasear(posado).then(ponerseAlDia); } return correr('copa:' + R.cat); }
async function terminar() {
  estado = 'final'; soltarClase(); charla.callar(); entrada.activa = true; document.body.classList.add('cine'); resolverPrueba();
  const de = carrera, F = motivo();
  if (F) { sonido.fanfarria(); vibrar([60, 40, 60, 40, 160]); await fiesta.lanzar(...F); if (carrera !== de || estado !== 'final') return; }
  const L = P ? pendientes(op.historia, op.conquista, 'despues', P, resuelta) : [], C = resuelta?.copa;
  if (L.length) { bajarse(L); if (!await enPie(L) || carrera !== de) return; estado = 'final'; }
  const seguir = () => { guardarSitio(); P = null; pasear(posado).then(ponerseAlDia).catch(fallo); };
  parte();
  if (resuelta?.fichable) {
    await decidirFichaje(resuelta.fichable);
    if (carrera !== de || estado !== 'final') return;
    parte();
  }
  const clasificacion = async () => { mostrador.cerrar(); guardarSitio(); $('#parte').hidden = true; estado = 'habla'; const sigue = await cartel.copa(hojasCopa(C, resuelta.pasa.filter(q => q.tipo === 'regalo'))); if (carrera !== de) return; if (!C.acaba && sigue) return correr('copa:' + C.cat); seguir(); };
  if (C) return mostrador.abrir({ titulo: P.nombre, salida: 'Seguir', alSalir: () => clasificacion().catch(fallo), hacer: () => [{ nombre: P.copa.etapa, opciones: [{ id: 'ver', nombre: P.copa.tipo === 'caza' ? 'Ver el cruce' : P.copa.tipo === 'crono' ? 'Ver los tiempos' : 'Ver la clasificación', verbo: 'Seguir', nota: C.acaba ? 'La copa ha terminado.' : C.clase === 'caza' ? C.duelo.pata ? 'Has pasado de ronda.' : 'Ahora te toca atacar.' : C.clase === 'crono' ? 'Queda la final.' : C.de - C.k === 1 ? 'Queda una carrera.' : `Quedan ${C.de - C.k} carreras.` }], alAceptar: () => { clasificacion().catch(fallo); return 'fuera'; } }] });
  const otra = !P?.apuesta && !(P?.id === 'rival:nieves' && resuelta?.gana) && !(P?.secundaria && resuelta?.gana);
  mostrador.abrir({ titulo: 'Fin de la prueba', salida: 'A la calle', alSalir: seguir, hacer: () => [{ nombre: 'Fin', opciones: [...(otra && P && !resuelta.gana ? [{ id: 'repetir', nombre: 'Intentarlo otra vez', verbo: 'Correr' }] : []), { id: 'seguir', nombre: 'A la calle', verbo: 'Seguir' }, ...(otra && !P ? [{ id: 'repetir', nombre: 'Repetir', verbo: 'Otra vez' }] : [])], alAceptar: o => { mostrador.cerrar(); if (o.id === 'seguir') seguir(); else { guardarSitio(); correr(P?.id); } return 'fuera'; } }] });
}

/** Al ganar a un corredor Sin Banda o de Rangos I-III, puedes reclutarlo para tu banda de 4 rangos eligiendo en qué rango entra */
function decidirFichaje(id) {
  const C = CORREDOR_DE[id]; if (!C || !esReclutable(id)) return Promise.resolve();
  const s = socio(id, op.conquista), R = ROLES[s.rol], B = op.conquista.banda, llena = B.miembros.length >= MAX_MIEMBROS;
  const color = C.banda && BANDAS[C.banda] ? BANDAS[C.banda].color : '#3fe6d2';
  return new Promise(si => {
    const elegir = (reemplazo, pisoPreferido = 1) => {
      if (reemplazo !== false) {
        const res = ficharPiloto(op.conquista, id, reemplazo, pisoPreferido);
        if (res?.ok) {
          despedida = { quien: id, gesto: 'risa', txt: `Trato hecho. Ya corro en ${nombreRango(res.miembro.piso)} de ${op.conquista.banda.nombre}.` };
          resuelta.frases.push({ bien: true, txt: `¡${C.nombre} entra en ${nombreRango(res.miembro.piso)} de ${op.conquista.banda.nombre}! (${R.nombre}).` });
          guardar();
        }
      }
      si();
    };
    let opciones;
    if (!llena) {
      opciones = [];
      for (const p of [1, 2, 3]) {
        const nPiso = B.miembros.filter(m => m.piso === p).length;
        if (nPiso < 3) {
          opciones.push({
            id: 'piso:' + p,
            nombre: `Fichar en ${INFO_PISOS[p].nombre} (${nPiso}/3)`,
            verbo: 'Fichar',
            nota: `${C.nombre} (${R.nombre}, ${COCHES[C.coche].nombre}). ${INFO_PISOS[p].bono}`,
          });
        }
      }
      if (!opciones.length) {
        const pL = pisoLibreDe(B, 1) || 1;
        opciones.push({ id: 'piso:' + pL, nombre: `Fichar a ${C.nombre}`, verbo: 'Fichar', nota: `${R.nombre} · ${COCHES[C.coche].nombre}.` });
      }
      opciones.push({ id: 'no', nombre: 'Ahora no', verbo: 'Seguir', nota: 'Puedes ficharlo la próxima vez que le ganes.' });
    } else {
      opciones = [
        ...B.miembros.map(m => ({ id: 'swap:' + m.id, nombre: `Sustituir a ${CORREDOR_DE[m.id]?.nombre || m.id} (R${m.piso} · Nv.${m.nivel})`, verbo: 'Cambiar', nota: `Entra ${C.nombre} (${R.nombre}, ${COCHES[C.coche].nombre}) en su plaza de ${nombreRango(m.piso)}.` })),
        { id: 'no', nombre: 'Mantener mi banda (9/9)', verbo: 'Seguir', nota: `Ya tienes los ${MAX_MIEMBROS} huecos llenos (3 por rango).` },
      ];
    }
    mostrador.abrir({
      titulo: `¿Fichar a ${C.nombre} para tu banda?`,
      color,
      salida: 'Ahora no',
      alSalir: () => elegir(false),
      hacer: () => [{
        nombre: 'Fichaje',
        opciones,
        alAceptar: o => {
          mostrador.cerrar();
          if (o.id === 'no') elegir(false);
          else if (o.id.startsWith('piso:')) elegir(null, +o.id.slice(5));
          else elegir(o.id.slice(5), 1);
          return 'fuera';
        },
      }],
    });
  });
}
function parte() {
  const c = carrera.jugador, M = carrera.modo, puertas = () => nodo('b', carrera.agotado ? `${carrera.puerta} de ${carrera.puertas.length}` : tiempo(c.tiempoFin), 'grande'), R = resuelta, L = [];
  const K = P?.copa, titulo = P?.papel === 'defiende' ? carrera.ganaCaza ? 'Has aguantado' : 'Te han atrapado' : P?.papel ? R.copa?.duelo?.gana ? R.copa.final === 1 ? 'La copa es tuya' : 'Pasas de ronda' : 'Quedas fuera' : K?.tipo === 'crono' ? `Puesto ${R.puesto}` : M === 'caza' ? (P ? R.gana : c.puesto === 1) ? 'Atrapado' : 'Se ha escapado' : M === 'puertas' ? carrera.agotado ? 'Sin tiempo' : 'Todas las puertas' : M === 'duelo' ? carrera.ganaHilo ? 'Duelo ganado' : 'Se rompió el hilo' : P?.marcas ? ['Sin medalla', 'Oro', 'Plata', 'Bronce'][R.medalla] : M === 'crono' ? 'Tiempo' : c.fuera ? 'Fuera' : c.puesto === 1 ? 'Primero' : P && R.gana ? 'Gana tu banda' : `Puesto ${c.puesto}`;
  if (P) { const pg = nodo('p', undefined, 'paga'); pg.append(nodo('span', `Tienes ${miles(bolsa.dinero)}`), nodo('b', `${R.dinero < 0 ? '−' : '+'}${miles(Math.abs(R.dinero))}`)); L.push(pg); for (const f of R.frases) { const n = nodo('p', f.txt, f.bien ? 'bien' : f.mal ? 'mal' : ''); if (f.barra) { const i = nodo('i', undefined, 'subida'), u = nodo('u'); u.style.width = f.barra[R.vista ? 1 : 0] + '%'; i.append(u); n.append(i); if (!R.vista) requestAnimationFrame(() => requestAnimationFrame(() => { u.style.width = f.barra[1] + '%'; })); } L.push(n); } R.vista = true; }
  $('#parteTitulo').textContent = titulo; $('#parteCuerpo').replaceChildren(...L, ...(M === 'puertas' ? [puertas()] : M === 'crono' ? [nodo('b', tiempo(c.tiempoFin), 'grande'), ...(K ? [nodo('p', fraseCrono(R.copa, R.copa.tiempos[0][1]), 'nota')] : [])] : P?.papel ? [nodo('p', P.papel === 'defiende' ? falta(carrera.margen) : ataque(carrera.margen) + '.', 'nota')] : M === 'duelo' || M === 'caza' ? [] : [listaPuestos()]), ...(P && !P.copa && !P.marcas && carrera.amigo && R.puesto > 1 && R.puesto < c.puesto ? [nodo('p', `Cobras como puesto ${R.puesto}: ${carrera.amigo.nombre} corre contigo y no te quita sitio.`, 'nota')] : []), ...(P && !R.gana && !P.copa ? [nodo('p', P.secundaria && secundaria(P.secundaria).mal || consejo(P.modo, op.conquista.pruebas), 'nota')] : []), ...(carrera.destrozos.cuenta ? [nodo('p', roto(), 'nota')] : [])); $('#parte').hidden = false;
}
function listaPuestos() {
  const O = resuelta?.copa ? resuelta.orden : carrera.orden, ol = nodo('ol', undefined, O.length > 4 ? 'larga' : ''); O.forEach((o, i) => { const li = nodo('li', undefined, o.esJugador ? 'yo' : o.equipo ? 'eq' : ''); li.append(nodo('b', i + 1), nodo('span', o.esJugador ? nombreDe(op.yo || {}) : o.nombre), nodo('span', carrera.radares ? `${miles(carrera.cuentaRadar(o))} km/h` : o.fuera ? 'fuera' : o.tiempoFin ? carrera.modo === 'eliminacion' ? 'aguanta' : tiempo(o.tiempoFin) : 'en pista')); if (resuelta?.copa) li.append(nodo('em', i < 3 ? `+${3 - i}` : '', 'pts')); ol.append(li); }); return ol;
}

function buscarAtajos(dt) {
  if (!t.plano || (carrera.mirada -= dt) > 0) return; carrera.mirada = .12; const id = pisando(t.plano, carrera.jugador), q = id && descubrir(op.conquista, id); if (!q) return; guardar();
  marcador.avisar(q.trofeo ? `${TROFEO.logro}: el ${TROFEO.nombre} es tuyo` : `Atajo (${q.n}/${CUANTOS}): ${q.atajo.nombre}`, 'bien', q.trofeo ? 3600 : 1800, true); sonido.pitido(q.trofeo ? 990 : 880, q.trofeo ? .7 : .24, .22); vibrar(q.trofeo ? [60, 40, 60, 40, 120] : 30);
}
/** Lo que hay que hacer, dicho al dar la salida en las copas que no son una carrera corriente */
function alSalir() {
  if (!P?.copa) return null; if (P.papel === 'defiende') return `Que no te pase ${nombreDeId(P.quien)}`; if (P.papel) return P.copa.ida > 0 ? `Atrápalo a más de ${P.copa.ida} m de la meta` : `Atrápalo o acaba a menos de ${-P.copa.ida} m`;
  return P.objetivo ? `${P.copa.k ? 'Para ganar' : 'Para pasar'}: ${tiempo(P.objetivo)}` : null;
}
function atender(x) {
  escena.suceso(x);
  if (x.tipo === 'entra') { entrar(x.sitio).catch(fallo); return; }
  if (x.tipo === 'cuenta') { marcador.cuenta(String(x.seg)); sonido.pitido(440, .28); }
  if (x.tipo === 'atajo' && x.coche.esJugador) sonido.pitido(700, .16, .10);
  if (x.tipo === 'radar' && x.coche.esJugador) { marcador.avisar(`${Math.round(x.vel)} km/h`, 'bien', 1300, true); sonido.pitido(1180, .12, .2); }
  if (x.tipo === 'atrapado' && x.coche.esJugador) { marcador.avisar('Te ha atrapado', 'mal', 1500, true); sonido.pitido(240, .3, .22); } else if (x.tipo === 'atrapado') { marcador.avisar(`${x.coche.nombre}, atrás`, 'bien', 1500, true); sonido.pitido(920, .3, .22); }
  if (x.tipo === 'puerta') { marcador.avisar(`+${x.da.toFixed(0)} s`, 'bien', 1100, true); sonido.pitido(760, .2, .2); }
  if (x.tipo === 'salida') { marcador.cuenta('Ya'); sonido.pitido(880, .6, .28); const orden = alSalir(); if (orden) marcador.avisar(orden, '', 3200, true); }
  if (x.tipo === 'vuelta' && x.vuelta === carrera.vueltas) marcador.avisar(`Última vuelta · ${tiempo(x.tiempo)}`, '', 1800, true);
  if (x.tipo === 'muro' && x.coche.esJugador && x.fuerza > 2) { sonido.golpe(x.fuerza / 15, { lado: x.lado }); vibrar(Math.min(90, 14 + x.fuerza * 6)); }
  if (x.tipo === 'choque') { const yo = carrera.jugador, mio = x.a === yo || x.b === yo, o = x.a === yo ? x.b : x.a, dx = o.x - yo.x, dz = o.z - yo.z, d = hipo(dx, dz), lado = (-dx * Math.cos(yo.rumbo) + dz * Math.sin(yo.rumbo)) / (d + 1); if (mio) { sonido.golpe(x.fuerza / 13, { lado }); vibrar(30); } else if (d < 60) sonido.golpe(x.fuerza / 16, { lado, lejos: d }); }
  if (x.tipo === 'aterriza' && x.coche.esJugador) { sonido.aterrizar(x.fuerza / 11); vibrar(Math.min(60, x.fuerza * 7)); }
  if (x.tipo === 'rompe' && x.coche.esJugador) { sonido.romper(x.clase, Math.min(1, .25 + x.fuerza / 55)); vibrar(Math.min(60, 10 + x.piezas * 4)); }
  if (x.tipo === 'empuja') { const c = carrera.jugador, d = x.coche === c ? 0 : hipo(x.x - c.x, x.z - c.z); if (d < 70) { if (x.arbol) { sonido.romper('madera', 1); sonido.golpe(x.fuerza / 20, { lejos: d }); } else sonido.golpe(x.fuerza / 14, { lejos: d }); if (!x.arbol) for (const k of [0, 1, 2, 3]) setTimeout(() => sonido.pitido(k % 2 ? 620 : 780, .16, .10 / (1 + d * .06)), 420 + k * 260); } if (!d) vibrar(45); }
  if (x.tipo === 'cae') { const d = hipo(x.x - carrera.jugador.x, x.z - carrera.jugador.z); if (d < 80) sonido.derrumbe(.45 / (1 + d * .03)); }
  if (x.tipo === 'explota') { const c = carrera.jugador, dx = x.x - c.x, dz = x.z - c.z, d = hipo(dx, dz); if (d < 220) { const v = 1 / (1 + d * .025), lado = (-dx * Math.cos(c.rumbo) + dz * Math.sin(c.rumbo)) / (d + 4) * .6; sonido.derrumbe(v); sonido.suena('petardo', 1.3 * v, { r: .42, lado }); sonido.suena('choque', .9 * v, { r: .7, lado, tarda: .02 }); if (d < 30) vibrar([90, 30, 60]); } }
  if (x.tipo === 'pared' && x.coche.esJugador) sonido.romper(x.casa ? 'cristal' : 'piedra', Math.min(1, x.fuerza / 26));
  if (x.tipo === 'flores' && x.coche.esJugador && carrera.tiempo - ultimaFlor > .16) { ultimaFlor = carrera.tiempo; sonido.suena('paja', .10 + Math.min(.3, x.fuerza / 90), { r: 1.25 - Math.min(.35, x.fuerza / 90) }); }
  if (x.tipo === 'chorro') { const c = carrera.jugador, d = hipo(x.x - c.x, x.z - c.z); if (d < 70) sonido.suena('chapuzon', .55 / (1 + d * .05), { r: 1.25 }); }
  if (x.tipo === 'racha') sonido.pitido(560 + Math.min(12, x.n) * 40, .16, .18);
  if (x.tipo === 'roza' && carrera.tiempo - ultimoRoce > .12) { ultimoRoce = carrera.tiempo; sonido.romper(x.clase, Math.min(.7, x.fuerza / 40)); }
  if (x.tipo === 'derrumbe') { const c = carrera.jugador, d = hipo(x.x - c.x, x.z - c.z); if (d < 150) sonido.derrumbe(1 / (1 + d * .02)); if (x.coche.esJugador) vibrar([60, 40, 120]); }
  if (x.tipo === 'roto') {
    const yo = carrera.jugador, d = hipo(x.coche.x - yo.x, x.coche.z - yo.z); if (x.coche === yo || d < 90) { sonido.golpe(1, { lejos: d }); sonido.romper('cristal', x.coche === yo ? 1 : .5); }
    if (x.coche === yo) { marcador.avisar(x.coche.dano.reventado ? 'Coche reventado' : 'Coche roto', 'mal', 2000, true); vibrar(x.coche.dano.reventado ? [220, 40, 120, 40, 260] : [120, 50, 160]); }
  }
  if (x.tipo === 'repuesto') { escena.camaraJuego.saltar(x.coche); escena.pos.olvidar(); }
  if (x.tipo === 'apoyo') { marcador.avisar(`${x.nombre}: ${ROLES[x.rol].nombre}`, 'bien', 1400, true); sonido.pitido(520, .18, .2); vibrar(25); }
  if (x.tipo === 'eliminado') { marcador.avisar(x.coche.esJugador ? 'Te han echado' : `${x.nombre}, fuera`, x.coche.esJugador ? 'mal' : '', 1500, x.coche.esJugador); sonido.pitido(300, .35, .22); }
  if (x.tipo === 'agua' && x.coche.esJugador) { marcador.avisar('Al agua', 'mal', 1400, true); sonido.suena('chapuzon', 1); vibrar(120); }
  if (x.tipo === 'fin') { finEn = 1.8; sonido.pitido(660, .9, .25); }
}

// --- Fluidez: imágenes iguales entre sí, resolución que se adapta y menos gasto cuando el móvil se calienta ---
let calor = CALOR[0], iba = 60; /* las imágenes a las que no se llegó */ const freno = crearFreno(), compas = crearCompas();
const tope = () => { const T = compas.pantalla; let f = op.fluidez === 'max' ? 0 : op.fluidez === 'nitida' ? topeParejo(T) : +op.fluidez === 40 ? topeCuarenta(T) : +op.fluidez; if (freno.lento) f = Math.min(f || 1e3, topeLento(iba, T)); const q = topeDeCalor(freno.calor, T); return q ? Math.min(f || 1e3, q) : f; }, metaDe = () => { const T = compas.pantalla, f = tope(); return Math.max(refrescos(T, f) * T, f ? 0 : 1000 / 62); };
function nuevoRitmo() {
  if (!escena) return; const g = op.ritmo.calidad === op.calidad && op.ritmo.v === 54 ? op.ritmo : {}; ritmo = crearRitmo({ meta: metaDe(), escala: Math.min(g.escala ?? escena.inicio, calor.escala), ahorro: g.ahorro || calor.ahorro, fijada: op.fijada || !SIGUIENTE[op.calidad], techo: Math.min(calor.escala, dedo ? .92 : 1), ciego: dedo ? .84 : 1 }); escena.encoger(calor.lienzo); escena.reescalar(ritmo.escala); escena.ahorrar(ritmo.ahorro);
}
// La app de Android avisa de lo caliente que está el móvil: 0 frío, 4 mucho. Se le devuelve el nivel en el que se queda el juego, para que ponga la pantalla a juego
globalThis.calimaFluidez = () => freno.lento ? 'lenta' : String(op.fluidez); /* la app elige con esto los hercios de la pantalla */
globalThis.calimaCalor = n => { if (freno.aviso(n)) { calor = CALOR[freno.calor]; nuevoRitmo(); } return freno.calor; };
function vigilar(ms) {
  if (freno.paso(ms / 1000) || Math.abs(ritmo.meta - metaDe()) > 1) { nuevoRitmo(); return; } const que = ritmo.paso(ms, escena.gpu); if (ritmo.media && op.contador === 'si') { const x = `${Math.round(1000 / ritmo.media)} FPS, ${escena.medidas.join(' × ')}, ${ritmo.gpu ? `gráfica ${ritmo.gpu.toFixed(0)} ms, ` : ''}procesador ${procesador.toFixed(0)} ms, pantalla ${Math.round(1000 / compas.pantalla)} Hz${ritmo.ahorro ? ', ahorro' : ''}${freno.calor ? ', calor ' + freno.calor : ''}`; if (vigilar.x !== x) $('#fps').textContent = vigilar.x = x; } if (!que) return;
  if (que === 'lento') { iba = 1000 / ritmo.meta; freno.frenar(); nuevoRitmo(); return; }
  if (que === 'baja') { op.calidad = SIGUIENTE[escena.calidad] || escena.calidad; escena.ponerCalidad(op.calidad); ritmo.fijada = !SIGUIENTE[op.calidad]; }
  escena.reescalar(ritmo.escala); escena.ahorrar(ritmo.ahorro); if (calor === CALOR[0]) { op.ritmo = { calidad: op.calidad, escala: +ritmo.escala.toFixed(3), ahorro: ritmo.ahorro, v: 54 }; guardar(); }
}

let ocio = 0, aviso = 0, procesador = 0, gasAntes = true, rotuloFreno = 'Freno'; const HUECO = { x: 0, y: .3, lejos: 1.12, t: 0 }, HUECO_FIN = { x: .22, y: .12, lejos: 1.1 }, CENTRO = { x: 0, y: .1 };
// Android puede retirar la GPU al cambiar de aplicación. Three restaura sus
// recursos y el jugador decide cuándo reanudar, sin perder tiempo de carrera.
let sinContexto = false;
$('#lienzo').addEventListener('webglcontextlost', e => {
  e.preventDefault();
  sinContexto = true;
  if ((estado === 'juego' || estado === 'reanuda') && carrera.estado !== 'fin') pausar();
});
$('#lienzo').addEventListener('webglcontextrestored', () => {
  sinContexto = false;
  retro?.olvidar();
  previo = aviso = performance.now();
});
function bucle(ahora) {
  requestAnimationFrame(bucle); if (sinContexto) return; compas.aviso(ahora - aviso); aviso = ahora; { const f = tope(), q = dedo ? topeDeEstado(estado) || (ocio > OCIO ? 30 : 0) : 0; if (!toca(ahora - previo, q ? Math.min(f || 1e3, q) : f, compas.pantalla)) return; }
  const ms = ahora - previo, dt = compas.paso(ms) / 1000, t0 = performance.now(); previo = ahora;
  if (document.hidden || !listo || estado === 'carga' || estado === 'portada') return;
  if (estado === 'gps') { bustos.dibujar(dt, innerHeight); return; }
  if (estado === 'editor') { editor.paso(dt); bustos.dibujar(dt, innerHeight); musica.actualizar('menu', carrera, P); return; }
  const m = entrada.leer(), yo = carrera.jugador; let anda = dt; const da = yo.reversa || !yo.pisaba && yo.vel < 1.6 && carrera.estado !== 'cuenta' ? 'Atrás' : 'Freno'; if (da !== rotuloFreno) $('[data-mando=freno] span').textContent = rotuloFreno = da;
  const tutPausa = estado === 'juego' && !!(escuela?.esperando);
  if (estado === 'juego') {
    marcarFocoTutorial(escuela?.foco || null);
    if (tutPausa) {
      anda = 0;
      if (escuela.comprobarPulso(m) === 'reanuda') {
        pitar('si');
        marcarFocoTutorial(null);
        dictar(false);
      }
      marcador.pintar(carrera, dt);
    } else {
      op.cuenta.minutos += dt / 60; escena.camaraJuego.atras = m.atras; const F = FRENADAS[op.frenada], corre = !t.paseo && carrera.estado !== 'cuenta';
      carrera.avanzar(dt, F.k && corre && !m.atras ? asistir(m, yo, apuro(yo, t, linea, F.margen), F.k) : m); const S = carrera.sucesos.splice(0); for (const x of S) atender(x); if (estado !== 'juego') return; buscarAtajos(dt);
      if (escuela?.paso) { clase(escuela.paso(dt, m, S)); if (estado !== 'juego') return; } if (porEnsenar) buscarClase(); if (radio && op.voces === 'si') { const q = radio.paso(dt, S); if (q && !escuela) charla.decir(q); }

      ojo?.paso(dt, S); if (enCalle()) callejear(dt, S, m); else { const J2 = P?.hora === 'calima' && carrera.coches.find(c => c.firma === 'vargas'); if (J2) { const va = J2.recorrido - yo.recorrido; empolvar(.10 + (va > 2 && va < 60 ? .30 * (1 - va / 60) : 0)); } }
      if (op.retrovisor !== 'no' && !m.atras && (!escuela || escuela.corta) && (carrera.estado !== 'cuenta' || op.retrovisor === 'siempre')) {
        if ((tSensor -= dt) <= 0 || !ultSensor) { tSensor = .065; ultSensor = sensorTrasero(yo, carrera.coches, t); }
        retroCola = ultSensor.atrasando ? .95 : Math.max(0, retroCola - dt);
        verEspejo = op.retrovisor === 'siempre' || (op.retrovisor === 'auto' && retroCola > 0);
        marcador.retrovisor(verEspejo, carrera.estado === 'cuenta' ? null : ultSensor);
        if (carrera.estado !== 'cuenta' && ultSensor.atrasando && ultSensor.nivel >= .36) {
          if ((tPito -= dt) <= 0) { tPito = .54 - ultSensor.nivel * .38; sonido.pitido(ultSensor.nivel >= .78 ? 1160 : 880, .05, .07); }
        } else tPito = Math.min(tPito, .12);
      } else { verEspejo = false; ultSensor = null; marcador.retrovisor(false, null); }
      marcador.pintar(carrera, dt); if (carrera.contramano > 1.2) marcador.avisar('Sentido contrario', 'mal', 500, true);
      if (finEn > 0 && (finEn -= dt) <= 0) { terminar().catch(fallo); return; } ocio = t.paseo ? ocioso(ocio, dt, m, yo.vel) : 0; if (ocio <= OCIO) vigilar(ms);
    }
  } else if (estado === 'final') {
    const antes = carrera.coches.filter(c => c.tiempoFin).length; carrera.avanzar(dt, {}); carrera.sucesos.length = 0;
    if (!$('#parte').hidden && ['circuito', 'travesia', 'tropel'].includes(carrera.modo) && carrera.coches.filter(c => c.tiempoFin).length !== antes) parte();
  } else if (estado === 'habla' || estado === 'tienda') { carrera.avanzar(dt, frenando()); carrera.sucesos.length = 0; if (estado === 'tienda') marcador.pintar(carrera, dt); }
  else if (estado === 'cine') carrera.sucesos.length = 0;
  else if (estado === 'pausa') anda = 0;
  else if (estado === 'reanuda') {
    anda = 0;
    const prev = Math.ceil(reanuda / PASO_REANUDA);
    reanuda -= dt;
    const seg = Math.ceil(reanuda / PASO_REANUDA);
    if (reanuda <= 0) {
      marcador.cuenta('Ya'); sonido.pitido(880, .48, .26);
      alVolante();
    } else if (seg !== prev) {
      marcador.cuenta(String(seg)); sonido.pitido(440, .24, .22);
    }
  }
  const quieto = estado === 'pausa' || estado === 'reanuda' || tutPausa;
  if (mostrador.abierto) mostrador.paso(dt, m); else if (estado === 'habla' || estado === 'cine' || estado === 'final') { const g = m.gas > .5; if (g && !gasAntes) charla.saltar(); gasAntes = g; } if (!quieto) charla.paso(dt); if (estado === 'carga' || estado === 'gps' || cartel.tapa) return;
  if (!quieto) careo.paso(dt); const posa = estado === 'tienda' || estado === 'habla' || estado === 'final'; if (estado === 'tienda' && (HUECO.t -= dt) < 0) { HUECO.t = .25; HUECO.meta = mostrador.hueco(); } HUECO.y += ((HUECO.meta ?? .3) - HUECO.y) * Math.min(1, dt * 5); escena.dibujar(carrera, anda, { presentacion: posa, movimiento: !quieto && estado !== 'cine', foco: estado === 'tienda' ? null : posa ? foco() : null, guia: op.guia === 'si' && (estado === 'juego' || estado === 'reanuda') ? enCalle() ? carrera.destino && carrera.falta > 16 && !carrera.trato.sitio ? carrera.guia : null : linea : null, hueco: estado === 'tienda' ? HUECO : estado === 'final' && !$('#parte').hidden ? HUECO_FIN : CENTRO });
  if (estado === 'juego' && verEspejo && !escuela && !tutPausa) retro?.dibujar(escena, cristalRetro, dt, innerHeight);
  bustos.dibujar(quieto ? 0 : dt, innerHeight, estado === 'juego' && !t.paseo); sonido.actualizar((estado === 'juego' && !tutPausa) || estado === 'final', carrera.zona(), escena.camaraJuego); musica.actualizar({ habla: 'relato', cine: 'relato', tienda: 'menu', reanuda: 'juego' }[estado] || estado, carrera, P); procesador += (performance.now() - t0 - procesador) * .04;
}

// Botón Atrás de Android: devuelve true si el juego lo ha usado
globalThis.calimaAtras = () => { if (cartel.abierto) cartel.saltar(); else if (!$('#tutorialCard').hidden) { ocultarTutorial(); } else if (estado === 'editor') editor.dejar(); else if (estado === 'gps') cerrarGps(); else if (pausa.abierto) pausa.salir(); else if (mostrador.abierto) mostrador.salir(); else if (charla.habla && estado !== 'juego') charla.saltar(); else if (fiesta.en) fiesta.acabar(); else if (estado === 'juego' || estado === 'reanuda') pausar(); else return !['portada', 'juego'].includes(estado) && listo; return true; };

/** Al abrir el juego sigues donde lo dejaste. Si se cerró en plena carrera, puedes volver a ella sin moverte del sitio */
async function volver() {
  const de = op.sitio, id = de?.id; posado = de; await pasear(posado, id || null, posado ? ['Calima', id ? 'Dejaste una carrera a medias' : 'Sigues donde lo dejaste'] : undefined);
  const s = id && enCalle() && estado === 'juego' && sitioA(id); if (!s) return; op.sitio = { ...de }; guardar(); const calle = carrera, Q = prueba(op.conquista, id);
  const q = await preguntar({ titulo: 'Dejaste una carrera a medias', color: s.color, salida: 'Ahora no', opciones: [{ id: 'correr', nombre: Q.nombre, verbo: 'Correr', nota: 'Empieza otra vez desde la salida.' }, { id: 'calle', nombre: 'Seguir por la calle', verbo: 'Seguir', nota: 'Estás donde la empezaste.' }] });
  if (carrera !== calle) return; dejarSitio(); if (q === 'correr') return entrar(s);
}
async function empezarPartida() {
  const nuevo = empezando(op.conquista) && !op.conquista.pruebas && !op.sitio; if (!op.yo) op.novedades = VERSION; /* a quien empieza no hay nada que contarle */
  const arrancar = async () => { if (!op.yo) { sonido.despertar(); if (dedo) pantallaCompleta(); await espera(60); telon.hidden = true; await inscribirse(true); } if (!nuevo) return volver().catch(fallo); horaCalle = 'claros'; await pasear(null, null, ['Calima', 'Una isla, doscientos pilotos y un coche prestado', 1800]); await ponerseAlDia(); };
  if (antigua) { $('#elige').hidden = false; telon.classList.add('eligiendo'); await new Promise(si => { $('#deCero').onclick = si; }); telon.classList.remove('eligiendo'); $('#elige').hidden = true; guardar(); return arrancar(); }
  telon.classList.add('lista'); const salir = e => { if (estado !== 'portada' || e.repeat) return; for (const g of ['pointerup', 'keydown']) removeEventListener(g, salir); telon.classList.remove('lista'); arrancar().catch(fallo); }; for (const g of ['pointerup', 'keydown']) addEventListener(g, salir);
}
try {
  performance.mark('menu');
  addEventListener('resize', () => { if (escena) { escena.tamano(); escena.pos.olvidar(); retro?.olvidar(); } });
  musica.volumen = VOLUMENES[op.musica].v; for (const g of ['pointerdown', 'keydown']) addEventListener(g, () => sonido.despertar(), { capture: true }); document.addEventListener('visibilitychange', () => sonido.dormir(document.hidden)); const alIrse = () => { if (estado === 'juego' && enCalle()) apuntarSitio(); }; addEventListener('pagehide', alIrse); document.addEventListener('visibilitychange', () => { if (document.hidden) alIrse(); else mirarParche(); }); mirarParche(); $('#fps').hidden = op.contador !== 'si'; ajustar();
  await espera(30); const detallePiloto = op.calidad === 'maxima' || op.calidad === 'alta' && !dedo;
  const gente = traerGente(bajar, detallePiloto, null, detallePiloto ? 2 : op.calidad === 'baja' ? 0 : 1).catch(e => console.warn('Sin los cuerpos detallados', e)); escena = await crearEscena($('#lienzo'), { calidad: op.calidad, calma, reducidas: op.calidad === 'baja' || (navigator.deviceMemory || 8) <= 3, progreso: avance }); await gente; ponerGente();
  await prepararCircuito(PASEO, horaCalle); await respiro(); await escena.traerCoches([miCoche(), ...TRAFICO]); if (escena.calidad !== op.calidad) escena.ponerCalidad(op.calidad); nuevoRitmo();
  for (const k in CIRCUITOS) { bosquejo(k); if (apurado()) await respiro(); } sonido.cargar(); musica.cargar(); listo = true; performance.mark('mundo'); avance(1, ' '); requestAnimationFrame(a => { previo = a; bucle(a); });
  addEventListener('pointerup', q => { if (fiesta.en) return fiesta.acabar(); if (['habla', 'cine', 'final'].includes(estado) && !caja.contains(q.target) && charla.habla) charla.saltar(); });
  globalThis.calima = { escena, entrada, op, musica, charla, mostrador, pausa, cartel, get radio() { return radio; }, get t() { return t; }, get linea() { return linea; }, get carrera() { return carrera; }, get estado() { return estado; }, get listo() { return listo; }, get ritmo() { return ritmo; }, correr, pasear, entrar, ir: id => elegirRumbo(sitioA(id)), inscribirse, editor, irEscuela, contarEnCalle, abrirGps, pausar, get vida() { return vida; }, get escuela() { return escuela; } };
  await empezarPartida();
} catch (e) {
  averia = true; console.error(e); estado = 'carga'; telon.classList.add('averia'); telon.hidden = false; $('#cargaTexto').textContent = 'No se ha podido iniciar el juego. Hace falta conexión la primera vez y un navegador con WebGL 2 y aceleración gráfica.';
}
if ('serviceWorker' in navigator && location.protocol === 'https:' && !location.hostname.endsWith('androidplatform.net')) navigator.serviceWorker.register('trabajador.js').catch(() => { /* sin instalación */ });
