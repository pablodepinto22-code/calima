// Arranque y bucle de la partida. No hay menús: se conduce por la isla y todo se hace parando, pasando o derrapando en su sitio.
import { apurado, respiro } from './ceder.js';
import { crearTrazada, crearTrazado, bosquejo } from './trazado.js';
import { COCHES, crearCoche, recolocar } from './fisica.js';
import { crearCarrera, cochesDe, DUREZAS, MODOS } from './carrera.js';
import { crearPaseo, TRAFICO, trazadoPaseo } from './paseo.js';
import { ganar, iguales, INICIAL, mejorar, premio, respetar, soloPagado } from './economia.js';
import { CIRCUITOS as MONTE } from './circuitos.js';
import { RUTAS, ruta } from './rutas.js';
import { CALIDADES, crearEscena } from './escena.js';
import { crearEntrada } from './entrada.js';
import { crearSonido } from './sonido.js';
import { crearMarcador, miles, plano, tiempo } from './marcador.js';
import { VISTAS } from './camara.js';
import { ALIADOS, BANDAS, dueloListo, medalla, POLVO, prueba, repetida, resolver, revisar, ROLES, superada } from './conquista.js';
import { contar, crearMapaIsla } from './mapa-isla.js';
import { afinar, GASTADO, revisarEstilo, revisarGaraje, SERIE } from './garaje.js';
import { apuro, asistir, FRENADAS } from './ayudas.js';
import { CALOR, crearCompas, crearRitmo, refrescos, toca } from './ritmo.js';
import { ESCENAS, GENTE, pendientes, revisarHistoria, siguiente, vista } from './historia.js';
import { crearCharla, frasesDe } from './charla.js';
import { crearMostrador } from './mostrador.js';
import { crearTiendas } from './opciones.js';
import { anfitrion, plazas, sitiosDe, TIENDAS } from './lugares.js';
import { CONDUCE, vestirJefe } from './jefes.js';
import { crearCine, giro } from './cine.js';
import { crearPiloto, decidir } from './piloto.js';
import { danar } from './danos.js';
import { crearRadio } from './radio.js';
import { crearMusica, VOLUMENES } from './musica.js';
import { crearEscuela } from './escuela.js';
import { retrato } from './retratos.js';
import { vineta } from './vinetas.js';

const CIRCUITOS = { ...RUTAS, ...MONTE };
const $ = s => document.querySelector(s), nodo = (et, txt, clase) => { const n = document.createElement(et); if (txt !== undefined) n.textContent = txt; if (clase) n.className = clase; return n; };
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches, dedo = matchMedia('(pointer: coarse)').matches, espera = ms => new Promise(r => setTimeout(r, ms));
const guardado = (() => { try { return JSON.parse(localStorage.getItem('calima') || '{}'); } catch { return {}; } })();
const guardar = () => { try { localStorage.setItem('calima', JSON.stringify(op)); } catch { /* sin almacenamiento */ } marcador.dinero(bolsa.dinero); };
const valida = (v, o, d) => Object.hasOwn(o, v) ? v : d;
const HORAS = { noche: { nombre: 'De noche', texto: 'Como se corre en Calima.' }, lluvia: { nombre: 'De noche y lloviendo', texto: 'El asfalto resbala y todo brilla.' }, propia: { nombre: 'La de cada circuito', texto: 'Alguno se corre al atardecer o con niebla.' } };
const DIRECCION = { suave: { nombre: 'Suave', recorrido: 1.35 }, normal: { nombre: 'Normal', recorrido: 1 }, rapida: { nombre: 'Rápida', recorrido: .72 } }, SINO = { si: { nombre: 'Sí' }, no: { nombre: 'No' } }, DANOS = { si: { nombre: 'Se rompe', texto: 'Muchos golpes te dejan parado unos segundos.' }, chapa: { nombre: 'Solo se abolla' } }, FLUIDEZ = { 30: { nombre: '30', texto: 'La que menos calienta el móvil.' }, 40: { nombre: '40', texto: 'En pantallas de 120 Hz, casi tan fluida como 60 y con el móvil más fresco.' }, 60: { nombre: '60', texto: 'La más equilibrada.' }, max: { nombre: 'Sin tope', texto: 'Gasta más batería y calienta el móvil.' } };
// El juego empieza sin ninguna ayuda y cada cual se pone las que quiera. Las partidas de antes las traían puestas: se quitan una vez
const ayudaDe = (k, o) => guardado.sinAyudas ? valida(guardado[k], o, 'no') : 'no';
const op = { sinAyudas: true, musica: valida(guardado.musica, VOLUMENES, 'normal'), voces: valida(guardado.voces, SINO, 'si'), circuito: valida(guardado.circuito, CIRCUITOS, 'isla'), dureza: valida(guardado.dureza, DUREZAS, 'dificil'), direccion: valida(guardado.direccion, DIRECCION, 'normal'), ayuda: ayudaDe('ayuda', SINO), frenada: ayudaDe('frenada', FRENADAS), guia: ayudaDe('guia', SINO), modo: valida(guardado.modo, MODOS, 'circuito'), hora: valida(guardado.hora, HORAS, 'noche'), calidad: valida(guardado.calidad, CALIDADES, dedo ? 'media' : 'alta'), fijada: !!guardado.fijada, conquista: revisar(guardado.conquista), garaje: revisarGaraje(guardado.garaje), fluidez: valida(guardado.fluidez, FLUIDEZ, '60'), contador: valida(guardado.contador, SINO, 'no'), danos: valida(guardado.danos, DANOS, 'si'), ritmo: guardado.ritmo && typeof guardado.ritmo === 'object' ? guardado.ritmo : {} };
op.historia = revisarHistoria(guardado.historia, op.conquista); const bolsa = op.conquista.bolsa; respetar(bolsa, op.garaje); for (const id in op.garaje) op.garaje[id] = soloPagado(bolsa, id, op.garaje[id]);
let P = null; // prueba de la conquista que se está corriendo
const miCoche = () => op.conquista.coche, miEstilo = (id = miCoche(), E = op.garaje[id]) => id === INICIAL && !bolsa.restaurado ? { ...E, ...GASTADO } : E; // el primer coche va comido por el óxido hasta que lo restauras
const PINTURA = Object.fromEntries(Object.entries(SERIE).map(([k, e]) => [k, e.color]));

const PASEO = 'paseo', trazados = new Map(); // los últimos circuitos calculados, y cada uno con las horas a las que se ha corrido
function trazado(id, hora = null) {
  let c = trazados.get(id); if (c) trazados.delete(id); else c = { horas: {}, linea: null, base: id === PASEO ? trazadoPaseo() : crearTrazado(id) }; trazados.set(id, c); for (const k of trazados.keys()) { if (trazados.size <= 8) break; if (k !== PASEO && k !== id && trazados.get(k).base.plano) trazados.delete(k); }
  const h = hora || c.base.ficha.ambiente, t = c.horas[h] ||= h === c.base.ficha.ambiente ? c.base : { ...c.base, ficha: { ...c.base.ficha, ambiente: h } }; return { t, get linea() { return c.linea ||= t.paseo ? null : crearTrazada(c.base); } };
}
const sonido = crearSonido(), musica = crearMusica(sonido), marcador = crearMarcador();
// estado: 'portada', 'carga', 'juego' (conduces, en carrera o por la calle), 'habla' (te has parado y te hablan), 'tienda', 'cine', 'final' (la carrera ha acabado), 'pausa' y 'gps'
let t = null, linea = null, escena, carrera, estado = 'portada', previo = 0, finEn = 0, ritmo = null, listo = false;
const enCalle = () => carrera?.modo === PASEO;

const entrada = crearEntrada(a => {
  if (a === 'pausa') { if (estado === 'juego') pausar(); else if (mostrador.abierto) mostrador.salir(); else if (estado === 'gps') cerrarGps(); }
  if (a === 'desenfoque' && estado === 'juego' && carrera.estado !== 'fin') pausar();
  if (estado !== 'juego') return;
  if (a === 'camara') escena.camaraJuego.vista = (escena.camaraJuego.vista + 1) % VISTAS.length;
  if (a === 'reponer' && carrera.estado === 'carrera') alaPista();
  if (a === 'sonido') { const mudo = sonido.alternar(); musica.mudo = mudo; marcador.avisar(mudo ? 'Sonido apagado' : 'Sonido encendido'); }
});
entrada.conectarTactil({ capa: $('#tactil'), palanca: $('#palanca'), pomo: $('#pomo'), botones: [...document.querySelectorAll('#pedales [data-mando]')] }); document.body.classList.toggle('dedo', dedo); document.body.classList.toggle('tactil', dedo);
const alaPista = () => { carrera.reponer(); escena.camaraJuego.saltar(carrera.jugador); escena.pos.olvidar(); };

// --- Montar una carrera o la calle ---------------------------------------------
function estilosDe(coches, mio) {
  const usadas = new Set([mio.color]), otras = [...new Set(Object.values(PINTURA)), 'jable', 'noche', 'plata'];
  return coches.map(c => { if (c.esJugador) return mio; const J = vestirJefe(c.nombre, c.modelo.id); if (J) { usadas.add(J.color); return J; } const p = c.pintura && !usadas.has(c.pintura) ? c.pintura : usadas.has(PINTURA[c.modelo.id]) ? otras.find(x => !usadas.has(x)) : PINTURA[c.modelo.id]; usadas.add(p); return { color: p }; });
}
function montarCarrera(modo, { coche = miCoche(), estilo = miEstilo(coche), mejoras = bolsa.mejoras[coche], dureza = op.dureza, ...extra } = {}) {
  const comun = { modelo: coche, puesta: estilo.puesta, mejoras, soloChapa: op.danos === 'chapa' }; carrera = modo === PASEO ? crearPaseo(t, { ...comun, ...extra }) : crearCarrera(t, { modo, linea, dureza, ...comun, ...extra });
  escena.ponerSitios(modo === PASEO ? extra.sitios : null); escena.camaraLibre = null; escena.camaraJuego.orbita = null; escena.luzTaller = 0; hueste = null; idos.length = 0;
  escena.ponerCoches(carrera, estilosDe(carrera.coches, estilo)); carrera.avanzar(1 / 120, {}); escena.camaraJuego.saltar(carrera.jugador); escena.camaraJuego.mira = dedo && innerHeight < innerWidth ? .5 : .92; // con el móvil tumbado, el velocímetro va bajo el coche
}
// Levanta el circuito elegido si no es el que ya está en pantalla
async function prepararCircuito(id, hora = null) { const c = trazado(id, hora); if (c.t === t) return; await espera(20); await escena.montar(c.t, avance, c.linea); t = c.t; linea = c.linea; }
function empezar(modo, extra = {}) {
  montarCarrera(modo, extra); document.body.classList.remove('cine'); $('#marcador').hidden = false; $('#leccion').hidden = !escuela; document.body.classList.toggle('clase', !!escuela); marcador.preparar(carrera); marcador.dinero(bolsa.dinero);
  resuelta = null; finEn = 0; charla.callar(); radio = P ? crearRadio(P, carrera) : null; ritmo.olvidar(); empolvar(0); previo = performance.now(); alVolante();
  sonido.iniciar(carrera.coches, carrera.jugador).then(() => { if (carrera.estado === 'cuenta' || enCalle()) sonido.arrancar(); }).catch(() => { /* sin sonido se corre igual */ });
}
const alVolante = () => { estado = 'juego'; entrada.activa = true; entrada.medir(); escena.pos.olvidar(); ritmo.olvidar(); };

// --- Telón: tapa los cambios de sitio -------------------------------------------
let averia = false; const telon = $('#telon'), avance = (f, txt) => { if (averia) return; $('#cargaBarra').style.width = f * 100 + '%'; if (txt) $('#cargaTexto').textContent = txt; };
function echarTelon(titulo, sub = '') { telon.classList.remove('sale', 'portada'); $('#telonTitulo').textContent = titulo; $('#telonSub').textContent = sub; $('#telonDibujo').replaceChildren(); avance(0, ' '); telon.hidden = false; }
const abrirTelon = () => { telon.classList.add('sale'); clearTimeout(abrirTelon.t); abrirTelon.t = setTimeout(() => { if (telon.classList.contains('sale')) telon.hidden = true; }, 260); };
/** Cambia de escenario con el telón echado. Devuelve false si algo falla */
async function tras(titulo, sub, f) {
  estado = 'carga'; entrada.activa = false; mostrador.cerrar(); charla.callar(); $('#parte').hidden = true; sonido.despertar(); if (dedo) pantallaCompleta(); document.activeElement?.blur(); echarTelon(titulo, sub);
  try { await espera(180); await f(); } catch (e) { fallo(e); return false; } abrirTelon(); return true;
}
function fallo(e) { averia = true; console.error(e); estado = 'carga'; telon.classList.remove('sale'); telon.classList.add('averia'); telon.hidden = false; $('#cargaTexto').textContent = 'Falta un archivo del juego. Comprueba la conexión y vuelve a abrirlo.'; }
// En el navegador del móvil, a pantalla completa y tumbado. En la aplicación ya lo está.
async function pantallaCompleta() { try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch { /* el navegador no lo permite */ } }
const vibrar = v => { if (dedo) navigator.vibrate?.(v); };
let polvareda = 0; const empolvar = v => { if (Math.abs(v - polvareda) < .015 && v !== 0) return; if (v === polvareda) return; polvareda = v; $('#polvareda').style.opacity = v.toFixed(2); $('#polvareda').hidden = v <= 0; };

// --- Carreras -------------------------------------------------------------------
let posado = null, ultima = null, horaCalle = 'noche', escuela = null, radio = null, libre = null; // posado: dónde está mi coche en la isla. libre: carrera suelta del ferri { circuito, modo }
const guardarSitio = () => { const c = carrera?.jugador; if (c && t?.plano && t.plano.en(c.x, c.z)) posado = { x: c.x, z: c.z, rumbo: c.rumbo }; };
/** id: prueba de la isla. Sin id, la carrera suelta que se haya elegido en el ferri */
async function correr(id = null) {
  if (estado === 'carga') return; escuela = null; if (id) { ultima = id; libre = null; } P = id ? prueba(op.conquista, id) : null; const Q = P || (libre ||= { circuito: op.circuito, modo: op.modo, hora: op.hora === 'propia' ? null : op.hora }); if (P && P.hora !== 'calima') horaCalle = P.hora; /* al acabar, la calle sigue a la misma hora */
  const ok = await tras(P ? P.nombre : CIRCUITOS[Q.circuito].nombre, P ? `${MODOS[P.modo].nombre}. ${P.zona ? BANDAS[P.banda].nombre : ''}` : MODOS[Q.modo].nombre, async () => {
    await prepararCircuito(Q.circuito, Q.hora); await escena.traerCoches([miCoche(), ...(P ? [...P.elenco.map(q => q.coche), ...(P.aliado ? [P.aliado.coche] : [])] : cochesDe(Q.modo, miCoche()))]);
    empezar(Q.modo, P ? { elenco: P.elenco, aliado: P.aliado, vueltas: P.vueltas, desde: P.desde, holgura: P.holgura } : {});
  }); if (ok && P?.id === 'vuelta') empolvar(.18);
}
const caja = $('#radio'), charla = crearCharla(caja, { alHablar: q => { if (q) sonido.pitido(q.quien ? 1240 : 480, .05, .04); } });
// La escuela de Candelaria: sin rivales y con Guaci de ayudante
async function irEscuela() {
  if (estado === 'carga') return; P = null; libre = null; guardarSitio(); const mio = miCoche(), G = ALIADOS.guaci, suyo = mio === G.coche ? G.otro : G.coche;
  await tras('La escuela de Candelaria', 'Cuesta de las Flores', async () => { await prepararCircuito('flores', 'noche'); await escena.traerCoches([mio, suyo]); escuela = true; empezar('libre', { elenco: [], aliado: { ...G, coche: suyo, rol: 'estela' } }); escuela = crearEscuela(carrera); escuela.quien = 'candelaria'; dictar(); });
}
function dictar(bien = false) {
  const L = escuela.leccion, c = $('#leccion'); if (!L) return; c.classList.toggle('bien', bien); c.querySelector('.cara').innerHTML = retrato(escuela.quien, bien ? 'risa' : 'normal'); c.querySelector('.nombre').textContent = `${escuela.indice + 1} de ${escuela.total}. ${L.titulo}`; c.querySelector('.pide').textContent = bien ? L.bien : L.txt; c.querySelector('.como').textContent = bien ? '' : dedo ? L.dedo : L.teclas;
}
function clase(q) { // lo que contesta la escuela en cada paso
  const m = escuela.memoria, c = $('#leccion'), ll = `${Math.round((escuela.hecha ? 1 : escuela.avance) * 50) * 2}%`; if (clase.ll !== ll) c.querySelector('.lleno u').style.width = clase.ll = ll;
  if (Number.isFinite(m.falta) && !escuela.hecha) { const x = `Próximo arco a ${Math.round(m.falta / 10) * 10} m`; if (c.querySelector('.como').textContent !== x) c.querySelector('.como').textContent = x; }
  if (q === 'bien') { dictar(true); sonido.pitido(880, .25, .2); vibrar(30); } if (q === 'otra') dictar(); if (q === 'fin') finEscuela();
}
function finEscuela() {
  if (escuela.prologo) { escuela = null; $('#leccion').hidden = true; document.body.classList.remove('clase'); return; }
  const primera = !op.historia.escuela; op.historia.escuela = true; escuela = null; if (primera) ganar(bolsa, 400); guardar(); pasear(posado).then(() => { if (enCalle()) { if (primera) marcador.avisar('+400', 'bien', 2200); contarEnCalle('escuela:fin'); } });
}
$('#leccion .pasar').onclick = () => { if (estado === 'juego' && escuela?.saltar) clase(escuela.saltar()); };

// --- La primera noche: carrera con un gran coche, clase y todo lo que se pierde -----
const REGALO = { coche: 'alisio', mejoras: iguales(3), estilo: revisarEstilo('alisio', { color: 'noche', acabado: 'perla', vinilo: 'plumas', va: 'alisio', vb: 'salitre', llanta: 'estrella', tinte: 'plata', talla: 'grande', pinza: 'azul', neon: 'agua', ala: 'alta', capo: 'toma', bajos: 'filo', altura: 'baja' }) }, CLASES = ['gas', 'giro', 'freno', 'turbo', 'derrape'];
const VOCES0 = [[.30, 'yaiza', '¿De dónde ha salido? ¡Va volando!'], [.44, 'doramas', 'Calma. La noche es larga.'], [.56, 'guaci', '¡Los seis detrás! ¡Los seis!'], [.66, 'arminda', '¿Alguien más ve ese polvo?'], [.73, 'ubay', 'Calima. Y no tocaba esta noche.'], [.79, 'guaci', 'Cuidado. Viene alguien sin luces.']];
let primera = null; // { voz, repetida }
async function prologo(repetida = false) {
  if (estado === 'carga') return; P = null; libre = null; if (repetida) guardarSitio(); const elenco = Object.values(BANDAS).map((B, k) => ({ nombre: B.jefe, coche: B.coche, pintura: B.pintura, destreza: .90 - k * .012, arrojo: .5, mejoras: iguales(1) }));
  const ok = await tras('La noche del hilo', 'Seis jefes, seis trozos y tú', async () => {
    await prepararCircuito('central', 'noche'); await escena.traerCoches([REGALO.coche, ...elenco.map(q => q.coche), POLVO.coche]); escuela = true; empezar('travesia', { ...REGALO, desde: .06, elenco, dureza: 'normal' }); for (const p of carrera.pilotos) if (p) p.elastico = true;
    primera = { voz: 0, repetida, cuenta: carrera.reloj }; escuela = crearEscuela(carrera, { lista: CLASES, plazo: 15 }); escuela.prologo = true; escuela.quien = 'guaci'; $('#leccion').hidden = true; carrera.jugador.nitro = 1; estado = 'cine';
  }); if (!ok) return;
  // En la salida, cada cual desde su coche
  document.body.classList.add('cine'); cine.rodar([{ dura: 1e4, camara: deQuienHabla({ a: .5, h: 1.0, d: 5.6 }) }]); await charla.contar(frasesDe(ESCENAS.prologo)); cine.cortar(); if (!primera || estado !== 'cine') return;
  document.body.classList.remove('cine'); escena.camaraJuego.saltar(carrera.jugador); alVolante(); $('#leccion').hidden = false; dictar();
}
const cocheDe = quien => carrera.coches.find(c => c.nombre === CONDUCE[quien]?.nombre), foco = () => cocheDe(charla.habla?.quien) || carrera.jugador;
// Toma fija que cambia con quien habla y se mueve un poco, para que no parezca una foto
const deQuienHabla = de => { let c = null, n = 0; return (cam, k, f) => { const q = foco(); if (q !== c) { c = q; n++; } const v = calma ? 0 : Math.sin(performance.now() / 2600) * .12; giro(() => q, { ...de, a: (n % 2 ? 1 : -1) * de.a + v })(cam, 0, f); }; };
const cine = crearCine(f => { if (escena) escena.camaraLibre = f; });
async function caida() {
  estado = 'cine'; entrada.activa = false; escuela = null; $('#leccion').hidden = true; charla.callar(); document.body.classList.add('cine'); const era = primera, yo = carrera.jugador, pil = crearPiloto(.9, 0, .2), q = crearCoche(POLVO.coche, t, yo.s - 34, yo.d); q.nombre = 'Polvo'; escena.sumar(q, vestirJefe('polvo', POLVO.coche));
  let va = -34, lado = 3.7, dado = false, huye = 0, d = yo.d; era.llevar = dt => { // la carrera sigue sola; Polvo va por raíles
    carrera.avanzar(dt, dado ? { freno: .25, mano: true, giro: 1 } : { ...decidir(pil, yo, carrera.coches, t, linea, 0, dt), nitro: false }); if (dado) { huye = Math.min(46, huye + dt * 24); va += huye * dt; } else d = yo.d; const v = dado ? huye + 12 : yo.vel + 6; const antes = q.rueda; recolocar(q, t, yo.s + va, Math.max(-t.ancho[yo.i] / 2 + 1.6, Math.min(t.ancho[yo.i] / 2 - 1.6, d + lado))); Object.assign(q, { xa: q.x, ya: q.y, za: q.z, ra: q.rumbo, vel: v, vF: v, rueda: antes + v * dt * 3, vx: Math.sin(q.rumbo) * v, vz: Math.cos(q.rumbo) * v });
  };
  const golpe = () => { dado = true; const s = Math.sin(yo.rumbo), c = Math.cos(yo.rumbo); yo.vx -= c * 7; yo.vz += s * 7; yo.giroVel = 5.5; yo.dano.tregua = 0; for (const k of [0, 1, 2]) { yo.dano.espera = 0; danar(yo, 40, yo.x + c * .9 + s * (1.6 - k * 1.6), yo.z - s * .9 + c * (1.6 - k * 1.6), -c, s); } yo.dano.total = 1; yo.dano.roto = 1e6; yo.dano.nuevo = false; sonido.golpe(1, {}); sonido.romper('cristal', 1); sonido.derrumbe(.9); vibrar([140, 40, 220]); };
  // Quien ha ayudado a que caiga la noche no se queda a verlo
  await cine.rodar([
    { dura: 2.6, camara: giro(() => q, { a: .35, h: .7, d: 5.4, fov: 46 }, { a: .1, h: .55, d: 4.4, fov: 40 }), paso: k => { va = -34 + 24 * k; empolvar(.12 + k * .2); } },
    { dura: 2.2, camara: giro(() => yo, { a: 2.7, h: 1.5, d: 7.5, fov: 50 }, { a: 2.35, h: 1.1, d: 6, fov: 46 }), paso: k => { va = -10 + 10.6 * Math.min(1, k / .8); lado = 3.7 - 1.9 * Math.max(0, (k - .8) / .2); empolvar(.32 + k * .1); }, alAcabar: golpe },
    { dura: 2.4, camara: giro(() => yo, { a: 1.2, h: .8, d: 6.4, fov: 52 }, { a: .5, h: 1.5, d: 8, fov: 50 }), paso: k => empolvar(.42 + k * .2) },
    { dura: 1.6, camara: giro(() => q, { a: 2.9, h: 1.2, d: 7, fov: 44 }, { a: 3.14, h: 2.2, d: 13, fov: 40 }), paso: k => empolvar(.62 + k * .38) },
  ]); if (primera !== era) return; era.llevar = null; escena.restar(q); // se han ido parando alrededor
  const S = [[-9, -3], [-9.5, 2.8], [9, 3], [9.5, -2.8], [16, .6], [-16, 0]]; carrera.coches.filter(c => c !== yo).forEach((c, k) => { const [a, b] = S[k % 6]; recolocar(c, t, yo.s + a, b); c.rumbo = Math.atan2(yo.x - c.x, yo.z - c.z); Object.assign(c, { xa: c.x, ya: c.y, za: c.z, ra: c.rumbo, fuera: 0 }); }); Object.assign(yo, { vx: 0, vz: 0, giroVel: 0, vel: 0, xa: yo.x, ya: yo.y, za: yo.z, ra: yo.rumbo });
  cine.rodar([{ dura: 1e4, camara: deQuienHabla({ a: .55, h: 1.05, d: 5.8 }), paso: (k, dt) => empolvar(Math.max(.2, polvareda - dt * .5)) }]); await charla.contar(frasesDe(ESCENAS['prologo:cae'])); if (primera !== era) return; cine.cortar(); primera = null;
  for (const k of ['prologo', 'prologo:cae']) vista(op.historia, k); horaCalle = 'noche'; guardar(); if (era.repetida) return pasear(posado);
  await pasear(null, 'flores.1'); if (enCalle()) await contarParados('prologo:taller');
}

// --- La calle ---------------------------------------------------------------------
let hueste = null; const idos = []; // hueste: quien espera en el sitio más cercano, con su coche. idos: quienes se marchan
const PARADO = { gas: 0, freno: 0, giro: 0, mano: true, nitro: false }, frenando = () => carrera.jugador.vel > .8 ? { gas: 0, freno: .9, giro: 0, mano: false, nitro: false } : PARADO;
/** sitio: dónde aparezco. Sin él, a la puerta del taller */
async function pasear(sitio = posado, destino = null) {
  if (estado === 'carga') return; P = null; libre = null; escuela = null; primera = null; cine.cortar();
  await tras('Calima', TITULOS[horaCalle] || '', async () => {
    await prepararCircuito(PASEO, horaCalle); await escena.traerCoches([miCoche(), ...TRAFICO]); const sitios = sitiosDe(t.plano, op.conquista), T = sitios.find(s => s.id === 'taller');
    empezar(PASEO, { sitio: sitio || { x: T.x, z: T.z, rumbo: T.rumbo, exacto: true }, sitios, trafico: escena.calidad === 'baja' ? 3 : 4, semilla: 1 + Math.floor(Math.random() * 1e6) });
    const va = destino || siguiente(op.historia, op.conquista).id; ponerRumbo(sitios.find(s => s.id === va) || null);
  }); cuentaAtras = 2.5;
}
const TITULOS = { noche: 'Todavía es de noche', lluvia: 'Sigue lloviendo', bruma: 'La niebla no levanta', ocaso: 'Cae la tarde' };
function ponerRumbo(s) { carrera.ir(s); if (s) marcador.avisar(`Hacia ${s.nombre}`, '', 2400); }
const lejos = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
async function traerCoche(quien, donde) { // pone a alguien en la calle con su coche. donde: f(ficha) -> coche
  const F = CONDUCE[quien], de = carrera; await escena.traerCoches([F.coche]); if (carrera !== de || !enCalle()) return null; const c = donde(F); escena.sumar(c, vestirJefe(F.nombre, F.coche) || { color: F.pintura }); return c;
}
const quitarCoche = c => { carrera.echar(c); escena.restar(c); };
let cuentaAtras = 2.5, mirando = 0;
function callejear(dt) {
  // Quien espera en el sitio más cercano sale cuando te acercas, y lo que haya que contar se cuenta en marcha
  if ((mirando -= dt) <= 0) {
    mirando = .4; const yo = carrera.jugador, d = carrera.destino, s = carrera.sitios.filter(q => q.clase === 'prueba' && lejos(q, yo) < 135 && plazas(q).length && anfitrion(q, op.conquista)).sort((a, b) => (a === d ? 0 : lejos(a, yo)) - (b === d ? 0 : lejos(b, yo)))[0];
    if (hueste && hueste.s !== s && lejos(hueste.s, yo) > 60) { if (hueste.c) quitarCoche(hueste.c); hueste = null; }
    if (!hueste && s) { const H = hueste = { s, c: null }, quien = anfitrion(s, op.conquista); traerCoche(quien, F => { const c = carrera.traer(F, plazas(s)[0]); carrera.anfitrion(c, s); return c; }).then(c => { if (hueste === H) H.c = c; else if (c) quitarCoche(c); }).catch(fallo); }
    for (let i = idos.length; i--;) { const q = idos[i]; q.t += .4; if (q.t > 9 || lejos(q.c, yo) > 90) { idos.splice(i, 1); quitarCoche(q.c); } }
  }
  // Quien venga a contarte algo espera a que estés rodando
  if (cuentaAtras > 0 && (cuentaAtras -= dt * (carrera.jugador.vel > 8 ? 1 : .2)) <= 0) { const L = pendientes(op.historia, op.conquista, 'menu'); if (L.length) contarEnCalle(L[0]).then(() => { if (enCalle()) cuentaAtras = 4; }); }
}
/** Una escena por la calle: quienes hablan salen con sus coches, van a tu lado y se marchan al acabar */
let contando = false;
async function contarEnCalle(id, apuntar = true) {
  if (contando || !enCalle()) return; contando = true; const S = ESCENAS[id], de = carrera, vienen = []; let entera = true;
  try {
    for (const quien of [...new Set(S.lineas.map(l => l[0]))].slice(0, 2)) { const c = await traerCoche(quien, F => carrera.junto(F, 22 + vienen.length * 10, vienen.length ? -1 : 1)); if (c) vienen.push(c); }
    if (carrera === de) entera = await charla.contar(frasesDe(S)); if (entera && apuntar && carrera === de) { vista(op.historia, id); guardar(); }
  } catch (e) { fallo(e); } finally { contando = false; }
  if (carrera === de) for (const c of vienen) { carrera.papel(c, 'huye'); idos.push({ c, t: 0 }); }
}

/** Una escena con el coche parado: quienes hablan están delante, junto a los suyos */
async function contarParados(id) {
  const S = ESCENAS[id], de = carrera, yo = carrera.jugador, s = Math.sin(yo.rumbo), k = Math.cos(yo.rumbo), L = [[8.5, 3.3, 2.8], [11, -2.8, 3.4]].map(([a, b, g]) => ({ x: yo.x + a * s + b * k, z: yo.z + a * k - b * s, rumbo: yo.rumbo + g })), vienen = []; estado = 'habla'; carrera.abierto = false; contando = true; document.body.classList.add('cine'); let bien = true;
  try { for (const quien of [...new Set(S.lineas.map(l => l[0]))].slice(0, L.length)) { const c = await traerCoche(quien, F => carrera.traer(F, L[vienen.length], 'quieto')); if (c) vienen.push(c); } bien = await charla.contar(frasesDe(S)); } catch (e) { fallo(e); return; } finally { contando = false; }
  if (carrera !== de || estado !== 'habla') return; if (bien) { vista(op.historia, id); guardar(); } document.body.classList.remove('cine'); carrera.abierto = true; escena.camaraJuego.saltar(carrera.jugador); alVolante(); cuentaAtras = 4; for (const c of vienen) { carrera.papel(c, 'huye'); idos.push({ c, t: 0 }); }
}

/** Ya has hecho la maniobra del sitio */
async function entrar(s) {
  if (estado !== 'juego') return; const yo = carrera.jugador; sonido.pitido(880, .2, .2); vibrar(30); escena.romperSitio(s.id);
  if (s.tienda === 'gasolina') { const D = yo.dano, sano = D.total < .02; yo.nitro = 1; yo.nitroSeco = false; Object.assign(D, { total: 0, zonas: [0, 0, 0, 0], golpes: [], roto: 0, version: D.version + 1 }); marcador.avisar(sano ? 'Turbo lleno' : 'Turbo lleno y chapa nueva', 'bien', 2000); carrera.trato.olvidar(yo, carrera.sitios); return; }
  if (s.tienda === 'escuela') return irEscuela(); if (s.clase === 'tienda') return abrirTienda(s);
  posado = { x: yo.x, z: yo.z, rumbo: yo.rumbo }; const Q = prueba(op.conquista, s.id), L = pendientes(op.historia, op.conquista, 'antes', Q); charla.callar();
  if (L.length) { P = Q; estado = 'habla'; carrera.abierto = false; document.body.classList.add('cine'); const de = carrera; for (const id of L) { const bien = await charla.contar(frasesDe(ESCENAS[id])); if (carrera !== de || estado !== 'habla') return; if (bien) vista(op.historia, id); } guardar(); }
  correr(s.id);
}

// --- Tiendas y pausa: se eligen las cosas con los mandos del coche ------------------
const mostrador = crearMostrador($('#mostrador'), { alSonar: q => sonido.pitido({ pasa: 620, si: 880, no: 240, sale: 420 }[q], q === 'no' ? .16 : .06, q === 'si' ? .16 : .08) });
const modeloMio = () => { const id = miCoche(); return afinar(mejorar(COCHES[id], bolsa.mejoras[id]), miEstilo().puesta); };
let enFoso = null, probando = 0; // coche que se está mirando
const J = {
  op, horas: HORAS, bolsa, e: op.conquista, id: miCoche, estilo: () => op.garaje[miCoche()], guardar,
  probar(E) { clearTimeout(probando); probando = setTimeout(() => { if (enCalle()) escena.vestir(miEstilo(miCoche(), revisarEstilo(miCoche(), E))); }, 70); },
  quedar(E) { op.garaje[miCoche()] = revisarEstilo(miCoche(), E); guardar(); J.probar(op.garaje[miCoche()]); },
  mirar(v, luces = false) { if (estado !== 'tienda') return; const O = escena.camaraJuego.orbita; escena.camaraJuego.orbita = { ...v, x: O?.x, y: O?.y, z: O?.z, nueva: !O }; escena.luzTaller = luces ? .85 : 0; },
  traer(id) { if (enFoso === id) return; enFoso = id; escena.traerCoches([id]).then(() => { if (enFoso === id && enCalle()) escena.vestir(miEstilo(id), id); }).catch(fallo); },
  cambiar(id) { op.conquista.coche = id; guardar(); }, cara: k => retrato(k, 'normal'),
  dibujo: id => { const Q = plano(bosquejo(id), 110); return `<svg viewBox="${Q.caja}" aria-hidden="true"><path d="${Q.d}"/></svg>`; },
  circuitos: () => Object.entries(CIRCUITOS).map(([id, C]) => ({ id, nombre: C.nombre, texto: `${(bosquejo(id).largo / 1000).toFixed(1).replace('.', ',')} km. ${C.texto}`, donde: !RUTAS[id] ? 'fuera' : RUTAS[id].isla ? 'isla' : 'ciudad' })),
  zarpar() { guardar(); mostrador.cerrar(); guardarSitio(); libre = null; correr(); },
  ajustes: f => [f('Rivales', 'dureza', DUREZAS), f('Joystick', 'direccion', DIRECCION, 'Cuánto hay que mover el pulgar para girar a fondo.'), f('Música', 'musica', VOLUMENES), f('Voces', 'voces', SINO, 'Lo que os decís por la radio durante las carreras.'), f('Ayuda en curvas', 'ayuda', SINO, 'El juego empieza sin ayudas. Pon aquí las que quieras.'), f('Ayuda al frenar', 'frenada', FRENADAS), f('Guía en el suelo', 'guia', SINO, 'Flechas que marcan la trazada y dónde frenar.'), f('Gráficos', 'calidad', CALIDADES), f('Imágenes por segundo', 'fluidez', FLUIDEZ), f('Golpes', 'danos', DANOS), f('Contador de FPS', 'contador', SINO)],
  escenas: () => { const L = Object.keys(ESCENAS).filter(k => op.historia.vistas.includes(k) && !/^(modo:|prologo:cae)/.test(k)); return L.length ? [{ nombre: 'Lo que pasó', opciones: L.map(k => ({ id: k, nombre: ESCENAS[k].titulo, dibujo: retrato(ESCENAS[k].lineas[0][0], ESCENAS[k].lineas[0][1]), verbo: k === 'prologo' ? 'Revivirla' : 'Escuchar', nota: k === 'prologo' ? 'La primera noche, otra vez. No pierdes nada.' : 'Vuelve a oírlo por la radio.' })), alAceptar: o => { if (o.id === 'prologo') { mostrador.cerrar(); prologo(true); return 'fuera'; } charla.callar(); charla.contar(frasesDe(ESCENAS[o.id])); } }] : []; },
  aplicar(k) {
    if (k === 'direccion' || k === 'ayuda') ajustar(); if (k === 'fluidez') nuevoRitmo(); if (k === 'musica') musica.volumen = VOLUMENES[op.musica].v; if (k === 'voces') charla.callar(); if (k === 'contador') $('#fps').hidden = op.contador !== 'si'; if (k === 'danos' && carrera) for (const c of carrera.coches) if (!c.firma) c.soloChapa = op.danos === 'chapa';
    if (k === 'calidad') { op.fijada = true; op.ritmo = {}; escena.reescalar(1); escena.ahorrar(0); escena.ponerCalidad(op.calidad); nuevoRitmo(); }
  },
};
const ajustar = () => entrada.ajustar({ sensible: DIRECCION[op.direccion].recorrido, ayuda: op.ayuda === 'si' ? 1 : 0 }), TIENDA = crearTiendas(J);
function abrirTienda(s) {
  const D = TIENDAS[s.id]; estado = 'tienda'; carrera.abierto = false; enFoso = miCoche(); charla.callar(); escena.camaraJuego.orbita = null; const habia = JSON.stringify([bolsa.mejoras, miCoche()]);
  const quien = !D.quien || (D.de && !op.conquista.rendidas.includes(D.de)) ? 'guaci' : D.quien; if (D.saludo) charla.decir({ quien, gesto: 'risa', txt: D.saludo[Math.floor(Math.random() * D.saludo.length)] });
  mostrador.abrir({ titulo: s.nombre, color: s.color, hacer: TIENDA[s.tienda], salida: 'Salir a la calle', alSalir: () => { // lo que te has probado sin pagar se queda dentro
    const yo = carrera.jugador; op.garaje[miCoche()] = soloPagado(bolsa, miCoche(), op.garaje[miCoche()]); yo.modelo = modeloMio(); J.traer(miCoche()); J.probar(J.estilo()); escena.camaraJuego.orbita = null; escena.luzTaller = 0; escena.camaraJuego.saltar(yo); carrera.abierto = true; carrera.trato.olvidar(yo, carrera.sitios); guardar(); if (JSON.stringify([bolsa.mejoras, miCoche()]) !== habia) sonido.iniciar(carrera.coches, yo).then(() => sonido.arrancar()).catch(() => {}); cuentaAtras = 2; alVolante(); } });
}
function pausar() {
  estado = 'pausa'; const O = [{ id: 'seguir', nombre: 'Seguir', verbo: 'Seguir' }]; if (enCalle()) O.push({ id: 'gps', nombre: 'Mapa de la isla', verbo: 'Abrir', nota: 'Elige adónde ir y el GPS te lleva. También se abre tocando el minimapa.' }); if (carrera.reponer && carrera.estado === 'carrera') O.push({ id: 'pista', nombre: 'Volver a la pista', verbo: 'Volver' }); if (!enCalle() && !primera) O.push({ id: 'repetir', nombre: 'Empezar otra vez', verbo: 'Repetir' }); if (!enCalle() && !(primera && !primera.repetida)) O.push({ id: 'dejar', nombre: 'Abandonar', verbo: 'Dejarlo', nota: 'Vuelves a la calle. La prueba no cuenta.' }); if (primera && !primera.repetida) O.push({ id: 'saltar', nombre: 'Saltar la primera noche', verbo: 'Saltar', nota: 'Podrás verla cuando quieras en Radio Rebufo.' });
  const hacer = () => [{ nombre: 'Pausa', opciones: O, alAceptar: o => { if (o.id === 'seguir') { mostrador.salir(); return 'fuera'; } mostrador.cerrar(); if (o.id === 'gps') abrirGps(); if (o.id === 'pista') { alaPista(); alVolante(); } if (o.id === 'repetir') { alVolante(); escuela ? irEscuela() : correr(P?.id); } if (o.id === 'dejar') { escuela = null; alVolante(); guardarSitio(); pasear(posado); } if (o.id === 'saltar') { alVolante(); saltarPrologo(); } return 'fuera'; } }, ...J.ajustes((nombre, clave, datos, nota) => ({ nombre, nota, actual: String(op[clave]), opciones: Object.entries(datos).map(([k, d]) => ({ id: k, nombre: d.nombre || k[0].toUpperCase() + k.slice(1), hecho: String(op[clave]) === k, precio: String(op[clave]) === k ? 'Puesto' : '', nota: d.texto || nota })), alAceptar: o => { op[clave] = o.id; J.aplicar(clave); guardar(); } }))];
  mostrador.abrir({ titulo: enCalle() ? 'Con el coche parado' : 'Pausa', hacer, salida: 'Seguir', alSalir: alVolante });
}
async function saltarPrologo() { for (const k of ['prologo', 'prologo:cae']) vista(op.historia, k); guardar(); await pasear(null, 'flores.1'); if (enCalle()) await contarParados('prologo:taller'); }
// GPS: el mapa entero de la isla, para mirar los territorios y poner rumbo
let mapa = null; function abrirGps() { estado = 'gps'; entrada.activa = false; mapa ||= crearMapaIsla($('#gpsMapa'), { dureza: () => op.dureza, alIr: id => { cerrarGps(); ponerRumbo(carrera.sitios.find(s => s.id === id) || null); } }); $('#gps').hidden = false; mapa.mostrar(op.conquista, carrera.destino?.clase === 'prueba' ? carrera.destino.id : undefined); const L = $('#gpsTiendas'); L.replaceChildren(...carrera.sitios.filter(s => s.clase === 'tienda').map(s => { const b = nodo('button', s.corto); b.type = 'button'; b.style.setProperty('--c', s.color); b.title = s.nombre; b.onclick = () => { cerrarGps(); ponerRumbo(s); }; return b; })); }
function cerrarGps() { $('#gps').hidden = true; alVolante(); }
$('#gpsCerrar').onclick = cerrarGps; $('#botonGps').onclick = () => { if (estado === 'juego' && enCalle()) { charla.callar(); abrirGps(); } }; $('#botonPausa').onclick = () => { if (estado === 'juego') pausar(); };

// --- Fin de una carrera -------------------------------------------------------------
let ultimoRoce = 0, resuelta = null; // resuelta: lo que ha movido esta prueba en la conquista. Se cuenta una sola vez
const roto = () => { const { cuenta: n, caidas: d, racha: { mejor: m } } = carrera.destrozos; return `Destrozos: ${n}${d ? `, y ${d === 1 ? 'una estructura' : d + ' estructuras'} al suelo` : ''}.${m >= 4 ? ` Mejor racha: ${m} seguidos.` : ''}`; };
function resolverPrueba() {
  const c = carrera.jugador, M = carrera.modo; if (!P || resuelta) return;
  const m = P.marcas ? medalla(P, c.tiempoFin) : 0, puesto = P.marcas ? m : M === 'puertas' ? carrera.agotado ? 4 : 1 : carrera.puestoEquipo(), gana = M === 'duelo' ? carrera.ganaHilo : M === 'puertas' ? !carrera.agotado : superada(P, puesto);
  if (P.id === 'vuelta' && gana) op.historia.vueltas++; const dinero = ganar(bolsa, premio(P, puesto, { gana, dureza: DUREZAS[op.dureza].pago, repetida: repetida(op.conquista, P) }));
  resuelta = { puesto, gana, medalla: m, dinero, frases: contar(op.conquista, resolver(op.conquista, P, { puesto, gana })) }; guardar();
}
// Primero se resuelve la prueba, después habla quien tenga algo que decir y al final salen los números
async function terminar() {
  estado = 'final'; charla.callar(); entrada.activa = true; document.body.classList.add('cine'); resolverPrueba(); const de = carrera; for (const id of P ? pendientes(op.historia, op.conquista, 'despues', P, resuelta) : []) { const bien = await charla.contar(frasesDe(ESCENAS[id])); if (carrera !== de) return; if (bien) { vista(op.historia, id); guardar(); } }
  const hilo = P && resuelta.gana && P.id.startsWith('cara:') && dueloListo(op.conquista, P.banda) ? 'duelo:' + P.banda : null, unica = resuelta?.gana && P.modo === 'duelo' && !P.final, seguir = () => { guardarSitio(); P = null; pasear(posado); };
  parte(); mostrador.abrir({ titulo: 'Fin de la prueba', salida: 'A la calle', alSalir: seguir, hacer: () => [{ nombre: 'Fin', opciones: [{ id: 'seguir', nombre: 'A la calle', verbo: 'Seguir' }, ...(hilo ? [{ id: 'hilo', nombre: 'Tirar del hilo', verbo: 'Ahora mismo' }] : []), ...(unica ? [] : [{ id: 'repetir', nombre: 'Repetir', verbo: 'Otra vez' }])], alAceptar: o => { mostrador.cerrar(); if (o.id === 'seguir') seguir(); else { guardarSitio(); correr(o.id === 'hilo' ? hilo : P?.id); } return 'fuera'; } }] });
}
function parte() { // los números, en una tarjeta que no tapa la calle
  const c = carrera.jugador, M = carrera.modo, puertas = () => nodo('b', carrera.agotado ? `${carrera.puerta} de ${carrera.puertas.length}` : tiempo(c.tiempoFin), 'grande'), R = resuelta, L = [];
  const titulo = P?.id === 'vuelta' && R.gana ? 'La Vuelta es tuya' : M === 'caza' ? (P ? R.gana : c.puesto === 1) ? 'Atrapado' : 'Se ha escapado' : M === 'puertas' ? carrera.agotado ? 'Sin tiempo' : 'Todas las puertas' : M === 'duelo' ? carrera.ganaHilo ? 'El hilo es tuyo' : 'Se rompió el hilo' : P?.marcas ? ['Sin medalla', 'Oro', 'Plata', 'Bronce'][R.medalla] : M === 'crono' ? 'Tiempo' : c.fuera ? 'Fuera' : (P ? R.gana : c.puesto === 1) ? 'Primero' : `Puesto ${P ? R.puesto : c.puesto}`;
  if (P) { const pg = nodo('p', undefined, 'paga'); pg.append(nodo('span', `Tienes ${miles(bolsa.dinero)}`), nodo('b', `+${miles(R.dinero)}`)); L.push(pg); for (const f of R.frases) { const n = nodo('p', f.txt, f.bien ? 'bien' : f.mal ? 'mal' : ''); if (f.barra) { const i = nodo('i', undefined, 'subida'), u = nodo('u'); u.style.width = f.barra[R.vista ? 1 : 0] + '%'; i.append(u); n.append(i); if (!R.vista) requestAnimationFrame(() => requestAnimationFrame(() => { u.style.width = f.barra[1] + '%'; })); } L.push(n); } R.vista = true; }
  $('#parteTitulo').textContent = titulo; $('#parteCuerpo').replaceChildren(...L, ...(M === 'puertas' ? [puertas()] : M === 'crono' ? [nodo('b', tiempo(c.tiempoFin), 'grande')] : M === 'duelo' || M === 'caza' ? [] : [listaPuestos()]), nodo('p', roto(), 'nota')); $('#parte').hidden = false;
}
function listaPuestos() {
  const ol = nodo('ol'); carrera.orden.forEach((o, i) => { const li = nodo('li', undefined, o.esJugador ? 'yo' : o.equipo ? 'eq' : ''); li.append(nodo('b', i + 1), nodo('span', o.nombre), nodo('span', carrera.radares ? `${miles(carrera.cuentaRadar(o))} km/h` : o.fuera ? 'fuera' : o.tiempoFin ? carrera.modo === 'eliminacion' ? 'aguanta' : tiempo(o.tiempoFin) : 'en pista')); ol.append(li); }); return ol;
}

function atender(x) {
  escena.suceso(x);
  if (x.tipo === 'entra') { entrar(x.sitio).catch(fallo); return; }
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
  if (x.tipo === 'fin') { finEn = 1.8; sonido.pitido(660, .9, .25); }
}

// --- Fluidez: imágenes iguales entre sí, resolución que se adapta y menos gasto cuando el móvil se calienta ---
let calor = CALOR[0], lento = false; const compas = crearCompas();
const tope = () => { const T = compas.pantalla; let f = op.fluidez === 'max' ? 0 : +op.fluidez; if (lento) f = Math.min(f || 60, T < 9.5 ? 40 : 30); return calor.fps ? Math.min(f || 1e3, calor.fps) : f; }, metaDe = () => { const T = compas.pantalla, f = tope(); return Math.max(refrescos(T, f) * T, f ? 0 : 1000 / 62); };
function nuevoRitmo() {
  if (!escena) return; const g = op.ritmo.calidad === op.calidad ? op.ritmo : {}; ritmo = crearRitmo({ meta: metaDe(), escala: Math.min(g.escala ?? 1, calor.escala), ahorro: g.ahorro || calor.ahorro, fijada: op.fijada, techo: calor.escala }); escena.reescalar(ritmo.escala); escena.ahorrar(ritmo.ahorro);
}
// La app de Android avisa de lo caliente que está el móvil: 0 frío, 3 mucho
globalThis.calimaCalor = n => { const q = CALOR[Math.max(0, Math.min(3, n | 0))]; if (q === calor) return; calor = q; nuevoRitmo(); };
function vigilar(ms) {
  if (Math.abs(ritmo.meta - metaDe()) > 1) { nuevoRitmo(); return; } const que = ritmo.paso(ms); if (ritmo.media && op.contador === 'si') { const x = `${Math.round(1000 / ritmo.media)} FPS, ${escena.medidas.join(' × ')}`; if ($('#fps').textContent !== x) $('#fps').textContent = x; } if (!que) return;
  if (que === 'lento') { lento = true; nuevoRitmo(); return; }
  if (que === 'baja') { if (escena.calidad === 'baja') return; op.calidad = { maxima: 'alta', alta: 'media' }[escena.calidad] || 'baja'; escena.ponerCalidad(op.calidad); }
  escena.reescalar(ritmo.escala); escena.ahorrar(ritmo.ahorro); if (calor === CALOR[0]) { op.ritmo = { calidad: op.calidad, escala: +ritmo.escala.toFixed(3), ahorro: ritmo.ahorro }; guardar(); }
}

let aviso = 0, gasAntes = true; const HUECO = { x: 0, y: .2, lejos: 1.12 }, HUECO_FIN = { x: .22, y: .12, lejos: 1.1 }, CENTRO = { x: 0, y: .1 };
function bucle(ahora) {
  requestAnimationFrame(bucle); compas.aviso(ahora - aviso); aviso = ahora; if (!toca(ahora - previo, tope(), compas.pantalla)) return;
  const ms = ahora - previo, dt = compas.paso(ms) / 1000; previo = ahora;
  if (document.hidden || !listo || estado === 'carga' || estado === 'gps' || estado === 'portada') return;
  const m = entrada.leer(), yo = carrera.jugador; let anda = dt;
  if (estado === 'juego') {
    escena.camaraJuego.atras = m.atras; const F = FRENADAS[op.frenada], corre = !t.paseo && carrera.estado !== 'cuenta';
    carrera.avanzar(dt, F.k && corre && !m.atras ? asistir(m, yo, apuro(yo, t, linea, F.margen), F.k) : m); const S = carrera.sucesos.splice(0); for (const x of S) atender(x); if (estado !== 'juego') return;
    if (escuela?.paso) { clase(escuela.paso(dt, m, S)); if (estado !== 'juego') return; } if (radio && op.voces === 'si') { const q = radio.paso(dt, S); if (q) charla.decir(q); }
    if (primera) { const f = 1 + yo.recorrido / (t.largo * .94); if (primera.voz < VOCES0.length && f >= VOCES0[primera.voz][0]) { const [, quien, txt] = VOCES0[primera.voz++]; charla.decir({ quien, txt, dura: 3.4 }); } if (f > .66) empolvar(Math.min(.14, (f - .66) * .8)); if (f > .82 || carrera.estado === 'fin') { caida().catch(fallo); return; } }
    if (enCalle()) callejear(dt); else { const J2 = carrera.coches.find(c => c.firma === 'polvo'); if (J2) { const va = J2.recorrido - yo.recorrido; empolvar(.10 + (va > 2 && va < 60 ? .30 * (1 - va / 60) : 0)); } } // detrás de Polvo casi no se ve
    marcador.pintar(carrera, dt); if (carrera.contramano > 1.2) marcador.avisar('Sentido contrario', 'mal', 500);
    if (finEn > 0 && (finEn -= dt) <= 0) { terminar().catch(fallo); return; } vigilar(ms);
  } else if (estado === 'final') {
    const antes = carrera.coches.filter(c => c.tiempoFin).length; carrera.avanzar(dt, {}); carrera.sucesos.length = 0;
    if (!$('#parte').hidden && ['circuito', 'travesia', 'tropel'].includes(carrera.modo) && carrera.coches.filter(c => c.tiempoFin).length !== antes) parte();
  } else if (estado === 'habla' || estado === 'tienda') { carrera.avanzar(dt, frenando()); carrera.sucesos.length = 0; if (estado === 'tienda') marcador.pintar(carrera, dt); }
  else if (estado === 'cine') { primera?.llevar?.(dt); carrera.sucesos.length = 0; cine.paso(dt, carrera.alfa || 1); if (estado !== 'cine') return; }
  else if (estado === 'pausa') anda = 0;
  if (mostrador.abierto) mostrador.paso(dt, m); else if (estado === 'habla' || estado === 'cine' || estado === 'final') { const g = m.gas > .5; if (g && !gasAntes) charla.saltar(); gasAntes = g; } if (estado !== 'pausa') charla.paso(dt); if (estado === 'carga' || estado === 'gps') return;
  const posa = estado === 'tienda' || estado === 'habla' || estado === 'final'; escena.dibujar(carrera, anda, { presentacion: posa, movimiento: estado !== 'pausa' && !(estado === 'cine' && !primera?.llevar), foco: estado === 'tienda' ? null : posa ? foco() : null, guia: op.guia === 'si' && estado === 'juego' ? linea : null, hueco: estado === 'tienda' ? HUECO : estado === 'final' && !$('#parte').hidden ? HUECO_FIN : CENTRO });
  sonido.actualizar(estado === 'juego' || estado === 'final' || !!primera?.llevar, carrera.zona(), escena.camaraJuego); musica.actualizar({ habla: 'relato', cine: 'relato', tienda: 'menu' }[estado] || estado, carrera, P);
}

// Botón Atrás de Android: devuelve true si el juego lo ha usado
globalThis.calimaAtras = () => { if (estado === 'gps') cerrarGps(); else if (mostrador.abierto) mostrador.salir(); else if (charla.habla && estado !== 'juego') charla.saltar(); else if (estado === 'juego') pausar(); else return false; return true; };

try {
  for (const p of $('#portadaDibujos').children) p.innerHTML = vineta(p.dataset.v); performance.mark('menu');
  addEventListener('resize', () => { if (escena) { escena.tamano(); escena.pos.olvidar(); } });
  // La música arranca con el primer toque, que es cuando el navegador lo permite, y calla si el juego se esconde
  musica.volumen = VOLUMENES[op.musica].v; for (const g of ['pointerdown', 'keydown']) addEventListener(g, () => sonido.despertar(), { capture: true }); document.addEventListener('visibilitychange', () => sonido.dormir(document.hidden)); $('#fps').hidden = op.contador !== 'si'; ajustar();
  await espera(30); escena = await crearEscena($('#lienzo'), { calidad: op.calidad, calma, reducidas: op.calidad === 'baja' || (navigator.deviceMemory || 8) <= 3, progreso: avance }); const nueva = !op.historia.vistas.includes('prologo');
  await prepararCircuito(nueva ? 'central' : PASEO, 'noche'); await respiro(); await escena.traerCoches(nueva ? [REGALO.coche, ...Object.values(BANDAS).map(B => B.coche)] : [miCoche(), ...TRAFICO]); if (escena.calidad !== op.calidad) escena.ponerCalidad(op.calidad); nuevoRitmo();
  for (const k in CIRCUITOS) { bosquejo(k); if (apurado()) await respiro(); } sonido.cargar(); musica.cargar(); listo = true; performance.mark('mundo'); avance(1, ' '); requestAnimationFrame(a => { previo = a; bucle(a); });
  // Con el coche parado, tocar en cualquier sitio pasa a la frase siguiente
  addEventListener('pointerup', q => { if (['habla', 'cine', 'final'].includes(estado) && charla.habla && !caja.contains(q.target)) charla.saltar(); });
  // Un toque y a la calle: así el navegador deja sonar y ponerse a pantalla completa
  telon.classList.add('lista'); const salir = e => { if (estado !== 'portada' || e.repeat) return; for (const g of ['pointerup', 'keydown']) removeEventListener(g, salir); telon.classList.remove('lista'); (nueva ? prologo() : pasear(null)).catch(fallo); }; for (const g of ['pointerup', 'keydown']) addEventListener(g, salir);
  globalThis.calima = { escena, entrada, op, musica, charla, mostrador, cine, get radio() { return radio; }, get t() { return t; }, get linea() { return linea; }, get carrera() { return carrera; }, get estado() { return estado; }, get listo() { return listo; }, get primera() { return primera; }, get ritmo() { return ritmo; }, correr, pasear, entrar, prologo, saltarPrologo, irEscuela, contarEnCalle, abrirGps, get escuela() { return escuela; } };
} catch (e) {
  averia = true; console.error(e); estado = 'carga'; telon.classList.add('averia'); telon.hidden = false; $('#cargaTexto').textContent = 'No se ha podido iniciar el juego. Hace falta conexión la primera vez y un navegador con WebGL 2 y aceleración gráfica.';
}
if ('serviceWorker' in navigator && location.protocol === 'https:' && !location.hostname.endsWith('androidplatform.net')) navigator.serviceWorker.register('trabajador.js').catch(() => { /* sin instalación */ });
