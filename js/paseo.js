// Ciudad abierta sin carrera: conduces por donde quieras, con algo de tráfico y sitios marcados a los que ir.
// Se maneja igual que una carrera (coches, jugador, avanzar, sucesos), así que el dibujo y el sonido no notan la diferencia.
import { resbala } from './firme.js';
import { avanzarCoche, chocar, crearCoche } from './fisica.js';
import { crearDestrozos } from './destruccion.js';
import { caja } from './callejero.js';
import { rejilla } from './cierre.js';
import { obrasDeSitios } from './obras.js';
import { tapiasDe } from './tapias.js';
import { crearDano, pasarDano, remendar } from './danos.js';
import { GOTEO, rellenar } from './turbo.js';
import { afinar } from './garaje.js';
import { mejorar } from './economia.js';
import { azar } from './ruido.js';
import { BARRIOS } from './rutas.js';
import { crearTrazado } from './trazado.js';
import { PASO } from './carrera.js';
import { crearTrato } from './lugares.js';
import { perseguir } from './perseguir.js';
import { hipo } from './hipo.js';

const acotar = (v, a, b) => Math.min(b, Math.max(a, v)), envolver = a => Math.atan2(Math.sin(a), Math.cos(a));
// Los cinco modelos que se cruzan contigo. Cada vez que se abre el juego toca una tanda: así se ven todos sin tenerlos a la vez en memoria
export const TANDAS = [['jameo', 'mencey', 'perenquen', 'guirre', 'cernicalo'], ['burgao', 'tenique', 'falua', 'tarajal', 'majorero'], ['lapa', 'faycan', 'verode', 'chacara', 'orchilla'], ['chinijo', 'bimbache', 'guayota', 'magec', 'burgao']];
export const TRAFICO = [...TANDAS[0]], cambiarTrafico = k => { TRAFICO.splice(0, 5, ...TANDAS[k % TANDAS.length]); };
let base = null;
/** Trazado que sirve de soporte al paseo: el plano es el que manda */
export function trazadoPaseo(ambiente = 'noche') { base ||= crearTrazado('flores'); return { ...base, paseo: true, cerca: null, cierre: null, rampas: null, atajos: [], /* sin carrera, las calles están abiertas */ ficha: { ...base.ficha, nombre: 'Calima', ambiente } }; }

/** sitio: { x, z, rumbo } donde aparece; con exacto, justo ahí, y con vel, ya rodando. sitios: los de lugares.js */
export function crearPaseo(t, { modelo = 'cernicalo', puesta = null, mejoras = null, sitio = null, sitios = [], desafios = [], trafico = 5, semilla = 3, soloChapa = false } = {}) {
  const P = t.plano, r = azar(semilla), coches = [], modos = [], calle = {}, fijar = c => { c.xa = c.x; c.ya = c.y; c.za = c.z; c.ra = c.rumbo; };
  const colocar = (c, x, z, rumbo) => { const m = c.modelo, { nitro, nitroSeco, nitroEspera, dano } = c; Object.assign(c, crearCoche(m.id, t, 0, 0), { modelo: m, nitro, nitroSeco, nitroEspera, dano, x, z, y: P.altura(x, z), rumbo }); fijar(c); };
  // Deja un coche en su carril de la calle más cercana
  const enCarril = (c, x, z, rumbo) => { const q = P.calleLejos(x, z, calle), sg = q.tx * Math.sin(rumbo) + q.tz * Math.cos(rumbo) < 0 ? -1 : 1, d = q.calle.w * .23; colocar(c, q.x - q.tz * sg * d, q.z + q.tx * sg * d, Math.atan2(q.tx * sg, q.tz * sg)); };
  const poner = (id, yo) => { const c = crearCoche(id, t, 0, 0); c.esJugador = yo; c.equipo = yo; c.nombre = yo ? 'Tú' : 'Tráfico'; c.fuera = 0; c.tiempoFin = c.vuelta = c.progreso = c.recorrido = 0; c.puesto = 1; c.nitro = 1; coches.push(c); return c; };
  const jugador = poner(modelo, true); jugador.modelo = afinar(mejorar(jugador.modelo, mejoras), puesta); jugador.soloChapa = soloChapa || !!jugador.modelo.entero;
  const S = sitio && P.en(sitio.x, sitio.z) ? sitio : { x: t.x[20], z: t.z[20], rumbo: Math.atan2(t.tx[20], t.tz[20]) }; if (P.en(S.x, S.z) === 1 && S.exacto) colocar(jugador, S.x, S.z, S.rumbo); else enCarril(jugador, S.x, S.z, S.rumbo); if (S.vel) { jugador.vx = Math.sin(jugador.rumbo) * S.vel; jugador.vz = Math.cos(jugador.rumbo) * S.vel; }
  const e = {
    t, linea: null, modo: 'paseo', modoInfo: {}, coches, pilotos: [], jugador, estado: 'carrera', reloj: 99, tiempo: 0, resto: 0, alfa: 0, vueltas: Infinity, sucesos: [], contramano: 0, orden: coches,
    amigo: null, apoyo: null, hilo: 0, corte: 0, derrape: { total: 0, cadena: 0, mult: 1, activo: false, pausa: 0, mejor: 0, tiempo: 0 }, destrozos: crearDestrozos(t, null), sitios, desafios, trato: crearTrato(), abierto: true, destino: null, guia: [], falta: 0,
  };
  const suceso = (tipo, datos) => e.sucesos.push({ tipo, ...datos }); e.trato.olvidar(jugador, sitios);
  // Lo de los sitios también está ahí de verdad: lo ligero se cae y vuelve a su sitio cuando te alejas
  const obras = obrasDeSitios(P, desafios.length ? [...sitios, ...desafios] : sitios, caja); t.cerca = obras.macizos.length ? rejilla(obras.macizos) : null; e.destrozos.sumar(obras.grupos.map(o => o.G)); for (const o of tapiasDe(P)) obras.grupos.push({ G: o.grupo, x: o.x, z: o.z }); /* ya las suma obrasDe */ let tObras = 0;
  const levantar = dt => { if ((tObras += dt) < 1) return; tObras = 0; for (const o of obras.grupos) if (o.G.roto && (o.x - jugador.x) ** 2 + (o.z - jugador.z) ** 2 > 230 ** 2) e.destrozos.restaurar(o.G); };

  // --- Gente con nombre: quien espera en su sitio ('quieto'), quien va a tu lado mientras habla ('escolta') y quien se marcha ('trafico') ---
  const gente = e.gente = [];
  /** ficha: { nombre, coche, pintura }. donde: { x, z, rumbo }. Devuelve su coche */
  e.traer = (ficha, donde, papel = 'quieto') => { const c = poner(ficha.coche, false); c.nombre = ficha.nombre; c.pintura = ficha.pintura; c.soloChapa = true; colocar(c, donde.x, donde.z, donde.rumbo); gente.push({ c, papel, ficha, quieto: 0, casa: { x: donde.x, z: donde.z, rumbo: donde.rumbo }, mandos: { gas: 0, freno: 1, giro: 0, mano: false, nitro: false, firme: true } }); return c; };
  e.echar = c => { const i = coches.indexOf(c); if (i < 0 || c.esJugador) return; coches.splice(i, 1); const k = gente.findIndex(g => g.c === c); if (k >= 0) gente.splice(k, 1); const m = modos.findIndex(q => q.c === c); if (m >= 0) modos.splice(m, 1); };
  e.papel = (c, papel) => { const g = gente.find(q => q.c === c); if (!g) return; g.papel = papel; g.quieto = 0; };
  // Por dónde vienes, cada ocho metros: quien sale detrás de ti aparece en tu propio rastro, en la calle y mirando hacia ti
  const rastro = []; const apuntarRastro = () => { const u = rastro[0]; if (jugador.vel < 2 || u && hipo(u.x - jugador.x, u.z - jugador.z) < 8) return; rastro.unshift({ x: jugador.x, z: jugador.z, rumbo: Math.atan2(jugador.vx, jugador.vz) }); if (rastro.length > 24) rastro.pop(); };
  const enRastro = m => { let s = 0, a = jugador; for (const q of rastro) { const l = hipo(q.x - a.x, q.z - a.z); if (l > 40) return null; s += l; a = q; if (s >= m && hipo(q.x - jugador.x, q.z - jugador.z) > m * .55 && P.en(q.x, q.z) === 1 && Math.abs(P.altura(q.x, q.z) - P.altura(jugador.x, jugador.z)) < 25) return q; } return null; };
  const detras = m => { const s = Math.sin(jugador.rumbo), q = Math.cos(jugador.rumbo); return { x: jugador.x - s * m, z: jugador.z - q * m, rumbo: jugador.rumbo }; };
  e.junto = (ficha, m = 24, lado = 1) => { const d = enRastro(m) || detras(m), c = e.traer(ficha, d, 'escolta'); gente[gente.length - 1].lado = lado; enCarril(c, d.x, d.z, d.rumbo); c.vx = Math.sin(c.rumbo) * jugador.vel; c.vz = Math.cos(c.rumbo) * jugador.vel; return c; };
  /** Llega por detrás, ya rodando, a `m` metros. papel: 'caza', 'escolta' */
  e.aparecer = (ficha, papel, m, lado = 1) => { const c = e.junto(ficha, m, lado), g = gente[gente.length - 1]; g.papel = papel; g.t = 0; c.soloChapa = papel === 'escolta'; if (papel === 'caza') { c.modelo = { ...c.modelo, masa: c.modelo.masa * 1.18, potencia: c.modelo.potencia * 1.12, punta: c.modelo.punta * 1.06, agarre: c.modelo.agarre * 1.06 }; c.fragil = .8; } return c; };
  /** Cambia lo que hace alguien. con: a dónde va; nivel: cómo conduce */
  e.encargar = (c, papel, con = null, nivel = .9) => { const g = gente.find(q => q.c === c); if (!g) return; Object.assign(g, { papel, con, nivel, t: 0, quieto: 0, camino: null }); c.soloChapa = true; };
  // Quien te persigue aprieta más cuanto más lejos te tiene, pero se cansa
  function acosar(g, dt) {
    const c = g.c, d = hipo(jugador.x - c.x, jugador.z - c.z), caza = g.papel === 'caza'; g.t += dt; g.lejos = d > 135 && g.t < 40 ? (g.lejos || 0) + dt : 0; if (g.lejos > 2.5) { const q = enRastro(80); g.lejos = 0; if (q && !coches.some(o => o !== c && hipo(o.x - q.x, o.z - q.z) < 9)) { colocar(c, q.x, q.z, q.rumbo); c.vx = Math.sin(q.rumbo) * 20; c.vz = Math.cos(q.rumbo) * 20; g.camino = null; } } const f = acotar(1.5 - g.t / (caza ? 60 : 85 + 30 * (g.ficha.grado || 1)), 0, 1), tope = !caza && d < 7 && jugador.vel < 4 ? 0 : Math.min(66, Math.max(jugador.vel < 6 ? 6 : 13, jugador.vel + acotar((d - (caza ? 2 : 9)) * .24, -4, 12) * f - (1 - f) * 6 + (d < 30 ? caza ? 3 : (g.ficha.grado || 1) - 1 : 0)));
    const M = perseguir(P, g, c, jugador, dt, { tope, carril: 1.4, embiste: caza || g.ficha.grado > 1 }); c.meVe = !!g.ve && d < 60; return M;
  }
  // Quien corre contra ti hasta un sitio: no se deja ganar, pero tampoco vuela
  function competir(g, dt) {
    const c = g.c; if ((g.mide = (g.mide || 0) - dt) <= 0) { g.mide = .6; const L = P.camino(c.x, c.z, g.con.x, g.con.z); let l = 0; for (let i = 1; i < L.length; i++) l += hipo(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); g.va = e.falta - l; }
    return perseguir(P, g, c, g.con, dt, { tope: 26 + g.nivel * 20 - acotar((g.va || 0) * .10, -7, 9), carril: 1.2, agarre: 11.5 + g.nivel * 3.5 });
  }
  /** Menos tráfico mientras haya más gente en la calle, para que el móvil no note la diferencia. Devuelven los coches que entran o salen */
  e.quitarTrafico = () => { let k = -1, m = 55; modos.forEach((q, i) => { const d = hipo(q.c.x - jugador.x, q.c.z - jugador.z); if (d > m) { m = d; k = i; } }); if (k < 0) return null; const c = modos[k].c; modos.splice(k, 1); coches.splice(coches.indexOf(c), 1); return c; };
  e.faltaTrafico = () => modos.length < trafico;
  e.ponerTrafico = () => { if (modos.length >= trafico) return null; const k = modos.length, c = poner(TRAFICO[k % 5], false), m = { c, T: null, quieto: 0, crucero: 10.5 + r() * 3.5, mandos: { gas: 0, freno: 0, giro: 0, mano: false, nitro: false, firme: true } }; c.pintura = ['plata', 'salitre', 'noche', 'basalto', 'tierra'][k % 5]; modos.push(m); nacer(m, 150); return c; };
  function escoltar(g, dt) { // rueda a tu izquierda, algo por detrás, y si se queda atrás vuelve a salir a tu espalda
    const c = g.c, M = g.mandos, s = Math.sin(jugador.rumbo), q = Math.cos(jugador.rumbo), dx = jugador.x - c.x, dz = jugador.z - c.z, d = hipo(dx, dz), hueco = dx * s + dz * q - 2.5;
    g.quieto = c.vel < 1.5 && d > 16 ? g.quieto + dt : 0; if (d > 80 || g.quieto > 2.5) { const p = detras(26); enCarril(c, p.x, p.z, p.rumbo); c.vx = Math.sin(c.rumbo) * jugador.vel; c.vz = Math.cos(c.rumbo) * jugador.vel; g.quieto = 0; }
    const mira = Math.max(5, 5 + c.vel * .5) - Math.max(0, hueco) * .6, w = 3.4 * (g.lado || 1), x = jugador.x + s * mira + q * w, z = jugador.z + q * mira - s * w, tope = jugador.vel < 4 ? d < 13 ? 0 : 5 : /* con el tuyo parado, espera a un par de coches */ Math.max(0, jugador.vel + acotar(hueco * .5, -9, 12)), ex = c.vel - tope;
    M.giro = acotar(-envolver(Math.atan2(x - c.x, z - c.z) - c.rumbo) * 2.4, -1, 1); M.gas = ex < 0 ? acotar(-ex * .3, .1, 1) : 0; M.freno = ex > 1 ? acotar(ex / 5, .1, 1) : tope < .5 ? .5 : 0; M.nitro = hueco > 24 && c.vel > 20; return M;
  }
  const guiarGente = (g, dt) => {
    if (g.papel === 'escolta') return escoltar(g, dt); if (g.papel === 'caza') return acosar(g, dt); if (g.papel === 'meta') return competir(g, dt); const M = g.mandos;
    if (g.papel === 'huye') { const c = g.c, q = P.calleLejos(c.x, c.z, calle), sg = q.tx * Math.sin(c.rumbo) + q.tz * Math.cos(c.rumbo) < 0 ? -1 : 1, w = q.calle.w * .2, m = 6 + c.vel * .5; M.giro = acotar(-envolver(Math.atan2(q.x + q.tx * sg * m - q.tz * sg * w - c.x, q.z + q.tz * sg * m + q.tx * sg * w - c.z) - c.rumbo) * 2.4, -1, 1); M.gas = 1; M.freno = 0; return M; }
    M.gas = M.giro = M.freno = 0; M.mano = true; return M; }; // con el freno pisado y parado, el coche iría marcha atrás
  // Quien espera no se mueve de su sitio: si le empujan, vuelve en cuanto le dejan hueco
  function aguantar(g, dt) {
    const c = g.c, H = g.casa, dx = H.x - c.x, dz = H.z - c.z, d = hipo(dx, dz), gira = envolver(H.rumbo - c.rumbo), libre = hipo(jugador.x - H.x, jugador.z - H.z) > 5.2;
    c.vx *= .9; c.vz *= .9; if (c.vel > .4 || (d < .02 && Math.abs(gira) < .01)) return; if (d > 14) { if (libre) colocar(c, H.x, H.z, H.rumbo); return; } if (!libre && d > .8) return;
    const k = Math.min(1, dt * 2.2 / Math.max(d, .02)); c.x += dx * k; c.z += dz * k; c.y = P.altura(c.x, c.z); c.rumbo += acotar(gira, -dt * 1.2, dt * 1.2); c.vx = c.vz = 0;
  }

  // --- Tráfico: cada coche sigue su carril y en cada cruce elige por dónde seguir -------------
  const nodos = [...P.nodos.values()].filter(n => /^\d/.test(n.id));
  const tramo = (n, v) => ({ v, P: v.P, k: 0, de: n });
  // Fuera de la ciudad las carreteras son largas: se elige un punto cualquiera de la que haya cerca, no un cruce
  function nacerFuera(m, lejos) {
    const a = r() * 6.283, d = lejos + r() * (290 - lejos), q = P.calleEn(jugador.x + Math.cos(a) * d, jugador.z + Math.sin(a) * d, calle); if (!q || !q.calle.fuera || q.calle.tierra || q.calle.zona === 'circuito' || q.k < 6 || q.k > q.calle.P.length - 8 || hipo(q.x - jugador.x, q.z - jugador.z) < lejos) return false;
    const c = q.calle, ida = r() < .5, n = P.nodos.get(ida ? c.a : c.b), v = n.vecinos.find(o => o.calle === c && o.a.id === (ida ? c.b : c.a)), sg = ida ? 1 : -1, w = c.w * .23, x = q.x - q.tz * sg * w, z = q.z + q.tx * sg * w; if (coches.some(o => o !== m.c && hipo(o.x - x, o.z - z) < 16)) return false;
    m.T = tramo(n, v); m.T.k = Math.floor(ida ? q.k : c.P.length - 1 - q.k); m.quieto = 0; colocar(m.c, x, z, Math.atan2(q.tx * sg, q.tz * sg)); m.c.vx = q.tx * sg * 13; m.c.vz = q.tz * sg * 13; return true;
  }
  function nacer(m, lejos) {
    for (let q = 0; q < 12; q++) if (nacerFuera(m, lejos)) return;
    for (let q = 0; q < 40; q++) {
      const n = nodos[Math.floor(r() * nodos.length)], d = hipo(n.x - jugador.x, n.z - jugador.z); if (d < lejos || d > 290) continue; const salidas = n.vecinos.filter(v => !v.calle.callejon && !v.calle.fuera && v.l > 60); if (!salidas.length) continue; const T = tramo(n, salidas[Math.floor(r() * salidas.length)]), k = Math.floor(T.P.length * .45), a = T.P[k], b = T.P[k + 1], l = hipo(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l, w = T.v.calle.w * .23;
      const x = a[0] - tz * w, z = a[1] + tx * w; if (hipo(x - jugador.x, z - jugador.z) < lejos || coches.some(o => o !== m.c && hipo(o.x - x, o.z - z) < 16)) continue; T.k = k; m.T = T; m.quieto = 0; colocar(m.c, x, z, Math.atan2(tx, tz)); m.c.vx = tx * 9; m.c.vz = tz * 9; return;
    }
  }
  for (let k = 0; k < trafico; k++) { const c = poner(TRAFICO[k % 5], false), m = { c, T: null, quieto: 0, crucero: 10.5 + r() * 3.5, mandos: { gas: 0, freno: 0, giro: 0, mano: false, nitro: false, firme: true } }; modos.push(m); c.pintura = ['plata', 'salitre', 'noche', 'basalto', 'tierra'][k]; nacer(m, 70); }
  // Si vas derecho hacia un coche, se arrima al lado por el que no pasas; si no le da tiempo, además frena
  function apartar(m, dt) {
    const c = m.c, J = jugador, dx = J.x - c.x, dz = J.z - c.z; let meta = 0; m.susto = 0; m.quiebro = 0;
    if (dx * dx + dz * dz < 80 * 80) {
      const vx = J.vx - c.vx, vz = J.vz - c.vz, v2 = vx * vx + vz * vz, T = v2 > 49 ? -(dx * vx + dz * vz) / v2 : -1;
      if (T > 0 && T < 2.3) { const px = dx + vx * T, pz = dz + vz * T, sn = Math.sin(c.rumbo), co = Math.cos(c.rumbo), lado = -px * co + pz * sn; /* por qué costado pasaría: + derecha */ if (hipo(px, pz) < 3) { const l = lado > .25 ? -1 : lado < -.25 ? 1 : 1; meta = l * (l > 0 ? 1.9 : 2.3); m.quiebro = l * (T < 1.7 ? .42 : .2); m.susto = dx * sn + dz * co > 0 ? 1 : 0; } }
    }
    m.arrima = (m.arrima || 0) + (meta - (m.arrima || 0)) * Math.min(1, dt * (meta ? 6 : 1.2)); return m.arrima;
  }
  function conducir(m, dt) {
    const c = m.c, M = m.mandos; if (!m.T) { nacer(m, 130); if (!m.T) return M; } if (hipo(c.x - jugador.x, c.z - jugador.z) > 330 || m.quieto > 6) { m.T = null; nacer(m, 140); if (!m.T) return M; }
    const arrima = apartar(m, dt), mira = 6 + c.vel * .55; let T = m.T, tope = m.crucero * (T.v.calle.zona === 'autopista' ? 1.9 : T.v.calle.fuera ? 1.25 : 1);
    for (let v = 0; v < 60; v++) { // avanza por la línea hasta dejar atrás lo que ya ha pasado
      if (T.k >= T.P.length - 2) { const n = T.v.a, op = n.vecinos.filter(q => q.a !== T.de && !q.calle.callejon && !q.calle.tierra && q.calle.zona !== 'circuito'), sig = op.length ? op[Math.floor(r() * op.length)] : n.vecinos[0]; T = m.T = tramo(n, sig); continue; }
      const a = T.P[T.k + 1], b = T.P[Math.min(T.P.length - 1, T.k + 2)]; if ((a[0] - c.x) * (b[0] - a[0]) + (a[1] - c.z) * (b[1] - a[1]) < mira * hipo(b[0] - a[0], b[1] - a[1])) T.k++; else break;
    }
    const a = T.P[Math.min(T.P.length - 1, T.k + 1)], b = T.P[Math.min(T.P.length - 1, T.k + 2)], p = T.P[T.k], ux = b === a ? a[0] - p[0] : b[0] - a[0], uz = b === a ? a[1] - p[1] : b[1] - a[1], l = hipo(ux, uz) || 1, w = T.v.calle.w * .23 + arrima, x = a[0] - uz / l * w, z = a[1] + ux / l * w;
    const error = -envolver(Math.atan2(x - c.x, z - c.z) - c.rumbo) + acotar(m.quiebro, -.42, .42), sn = Math.sin(c.rumbo), co = Math.cos(c.rumbo); if (Math.abs(error) > .22 && !m.quiebro) tope = 6.5; if (T.k > T.P.length - (T.v.calle.fuera ? 9 : 6) || T.k < 3) tope = Math.min(tope, 8.5); if (m.susto) tope = Math.min(tope, 9);
    const mojado = resbala(t);
    for (const o of coches) {
      if (o === c) continue;
      const dx = o.x - c.x, dz = o.z - c.z, d = dx * sn + dz * co, lateral = Math.abs(dz * sn - dx * co);
      if (d <= 0 || lateral >= 2.2) continue;
      const avanza = o.vx * sn + o.vz * co;
      if (d < 7 + c.vel * 1.1) tope = Math.min(tope, Math.max(0, avanza) * (d < 8 ? .5 : .95));
      // El tráfico anticipa la frenada de quien va delante y deja más espacio con lluvia.
      if (o.freno >= .1 && avanza >= 0 && d <= 9 + c.vel * (1.45 + .6 * mojado)) {
        tope = Math.min(tope, avanza + Math.max(0, d - 6 - c.vel * (.65 + mojado * .45)) * .45);
      }
    }
    const ex = c.vel - tope; M.giro = acotar(error * 2.4, -1, 1); M.gas = ex < 0 ? acotar(-ex * .3, .08, .55) : 0; M.freno = ex > 1 ? acotar(ex / 6, .1, .8) : tope < .5 && c.vel < 2 ? .3 : 0; m.quieto = c.vel < 1 ? m.quieto + dt : 0; return M;
  }

  // --- A dónde ir ---------------------------------------------------------------
  let reloj = 0; e.ir = s => { e.destino = s; reloj = 0; if (!s) e.guia = []; };
  const deSitio = s => { const g = gente.find(q => q.papel === 'quieto' && q.sitio === s); return g ? g.c : null; }; e.anfitrion = (c, s) => { const g = gente.find(q => q.c === c); if (g) g.sitio = s; };
  function guiar(dt) {
    if ((reloj -= dt) > 0) return; reloj = .5; const d = e.destino; if (d) { e.guia = P.camino(jugador.x, jugador.z, d.x, d.z); let l = 0; for (let i = 1; i < e.guia.length; i++) l += hipo(e.guia[i][0] - e.guia[i - 1][0], e.guia[i][1] - e.guia[i - 1][1]); e.falta = l; }
  }
  function derrapar(dt) { const c = jugador, D = e.derrape; if (c.derrapando && Math.abs(c.angulo) > .14 && c.vel > 14) { rellenar(c, dt * Math.min(.06, Math.abs(c.angulo) * c.vel * .0024)); D.activo = true; } else D.activo = false; }

  // Encajado entre casas: si aprieta un pedal tres segundos y no se mueve ni metro y medio, vuelve a la calle
  const clavo = { x: 0, z: 0, t: 0 };
  function desencajar(m, dt) { const c = jugador; if (hipo(c.x - clavo.x, c.z - clavo.z) > 1.5 || c.dano.roto || e.trato.avance > 0 || !(m.gas > .5 || m.freno > .5)) { clavo.x = c.x; clavo.z = c.z; clavo.t = 0; return; } if ((clavo.t += dt) > 3) { clavo.t = 0; enCarril(c, c.x, c.z, c.rumbo); suceso('repuesto', { coche: c }); } }

  function paso(mandos) {
    const dt = PASO; e.tiempo += dt; guiar(dt);
    for (const c of coches) {
      const g = c.esJugador ? null : gente.find(q => q.c === c), m = c.esJugador ? mandos : g ? guiarGente(g, dt) : conducir(modos.find(q => q.c === c), dt); avanzarCoche(c, m, dt, t, false); if (g?.papel === 'quieto') aguantar(g, dt); if (c.esJugador) rellenar(c, dt * GOTEO * 1.5);
      if (c.caido) { suceso('agua', { coche: c, x: c.x, y: c.y, z: c.z }); if (c.esJugador || g) enCarril(c, c.x, c.z, c.rumbo); else modos.find(q => q.c === c).T = null; }
      const q = pasarDano(c, dt); if (q === 'roto') suceso('roto', { coche: c }); else if (q) { remendar(c); if (c.esJugador) { enCarril(c, c.x, c.z, c.rumbo); suceso('repuesto', { coche: c }); } else if (!g) { c.dano = crearDano(); modos.find(o => o.c === c).T = null; } }
      if (c.golpe > 1.2) suceso('muro', { coche: c, fuerza: c.golpe, lado: c.golpeLado }); if (c.aterriza > 2) suceso('aterriza', { coche: c, fuerza: c.aterriza });
    }
    for (let a = 0; a < coches.length; a++) for (let b = a + 1; b < coches.length; b++) { if (Math.abs(coches[a].x - coches[b].x) > 8 || Math.abs(coches[a].z - coches[b].z) > 8) continue; if (coches[a] === jugador && jugador.vel < 5 && gente.some(g => g.c === coches[b] && g.papel === 'escolta')) continue; const f = chocar(coches[a], coches[b]); if (f > 1) suceso('choque', { a: coches[a], b: coches[b], fuerza: f }); }
    e.destrozos.paso(coches, dt, suceso); levantar(dt); derrapar(dt); desencajar(mandos, dt);
    const s = e.trato.sitio, h = e.trato.paso(dt, jugador, sitios, e.destino, mandos, s && deSitio(s), e.abierto && !jugador.dano.roto); if (h) suceso('entra', { sitio: h });
  }
  e.avanzar = (dt, mandos) => { apuntarRastro(); e.resto += Math.min(dt, .1); while (e.resto >= PASO) { coches.forEach(fijar); paso(mandos); e.resto -= PASO; } e.alfa = e.resto / PASO; };
  e.reponer = () => enCarril(jugador, jugador.x, jugador.z, jugador.rumbo);
  e.barrio = () => BARRIOS[P.calleEn(jugador.x, jugador.z, calle)?.calle.barrio] || 'Calima';
  e.zona = () => 'ciudad';
  return e;
}
