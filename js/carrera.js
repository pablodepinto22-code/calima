// Reglas de la carrera: parrilla, salida, vueltas, posiciones, derrape y llegada. Sin gráficos.
import { avanzarCoche, chocar, crearCoche, recolocar } from './fisica.js';
import { crearDestrozos } from './destruccion.js';
import { arcosDePrueba } from './obras.js';
import { enderezar, pasarDano, remendar } from './danos.js';
import { GOTEO, rellenar } from './turbo.js';
import { afinar } from './garaje.js';
import { mejorar } from './economia.js';
import { crearPiloto, decidir, FIRMAS } from './piloto.js';
import { crearTrazada, nombreZona } from './trazado.js';
import { ponerPuertas, ponerRadares, salidaEn, sitioEn } from './formatos.js';

export const PASO = 1 / 120;
export const CUENTA = 3.6;
const HOLGURA = 1.17;
export const META = 60; // la línea de meta, en metros desde el origen del trazado

export const MODOS = {
  circuito: { nombre: 'Carrera', texto: 'Contra cinco rivales', rivales: 5 },
  eliminacion: { nombre: 'Último fuera', texto: 'Cada pocos segundos cae quien va en cola', rivales: 5, vueltas: 99, cortes: [46, 20] },
  crono: { nombre: 'Contrarreloj', texto: 'Una vuelta, tú solo contra el reloj', rivales: 0, vueltas: 1 },
  duelo: { nombre: 'Hilo', texto: 'Cuesta abajo contra un rival: quien va delante tira del hilo', rivales: 1, vueltas: 0, baja: true, hilo: true },
  travesia: { nombre: 'Travesía', texto: 'De un punto a otro de la isla, sin dar vueltas: gana quien llegue antes', rivales: 5, vueltas: 0, tramo: .25 },
  radares: { nombre: 'Radares', texto: 'Cada radar suma tu velocidad: gana quien acumule más, no quien llegue antes', rivales: 5, vueltas: 1, radares: true },
  puertas: { nombre: 'Puertas', texto: 'Cada puerta te da unos segundos. Llega a la última antes de que se acaben', rivales: 0, vueltas: 1, puertas: true },
  tropel: { nombre: 'Tropel', texto: 'Una vuelta con ocho coches a la vez: la banda entera va a por ti', rivales: 7, vueltas: 1 },
  caza: { nombre: 'Caza', texto: 'Tu rival sale con ventaja. Adelántalo y déjalo atrás antes de la meta', rivales: 1, vueltas: 0, tramo: .25, ventaja: 150 },
  libre: { nombre: 'Libre', texto: 'La carretera para ti, sin crono', rivales: 0, vueltas: Infinity },
};

// No hay niveles que elegir: los rivales son así de duros para todo el mundo.
// k: ritmo. espera y vuela: cuánto aflojan si van por delante y cuánto aprietan si van por detrás. puerta: cuánto cierran. acoso: cuánto más puede andar su coche para no perderte
export const DUREZA = { k: 1.034, espera: 1, vuela: 1.09, nervios: .15, puerta: 1.25, acoso: .90 };
// Metros que cada rival quiere sacarte en la salida y en la meta, del mejor al peor. Quien va peor de lo que quiere, aprieta
export const QUIERE = [[16, 50], [4, 28], [-8, 4], [-18, -14], [-28, -30]];
// Contra un jefe, los dos solos: no se escapa. Corre pegado a ti y se decide en las últimas curvas
const A_SOLAS = [16, 12], AL_HILO = [4, 0];
/** Un coche que anda más de lo suyo. b: 0, como siempre; 1, el doble de potencia */
export const conBrio = (m, b) => b > .004 ? { ...m, potencia: m.potencia * (1 + b), punta: m.punta * (1 + b * .6), agarre: m.agarre * (1 + b * .8), frenada: m.frenada * (1 + b * .8) } : m;

export const RIVALES = [
  { nombre: 'Nira', coche: 'alisio', otro: 'malpais', destreza: .99, arrojo: .9 },
  { nombre: 'Doramas', coche: 'perenquen', otro: 'jameo', destreza: .975, arrojo: .6 },
  { nombre: 'Yaiza', coche: 'mencey', otro: 'guirre', destreza: .96, arrojo: .7 },
  { nombre: 'Tino', coche: 'tabaiba', otro: 'malpais', destreza: .945, arrojo: .4 },
  { nombre: 'Guaci', coche: 'cernicalo', otro: 'guirre', destreza: .93, arrojo: .3 },
  { nombre: 'Arminda', coche: 'guirre', otro: 'malpais', destreza: .955, arrojo: .8 },
  { nombre: 'Ubay', coche: 'jameo', otro: 'malpais', destreza: .94, arrojo: .5 },
];

// Los rivales llevan coches distintos al del jugador siempre que se puede
export const cochesDe = (modo, modelo) => MODOS[modo].rivales ? RIVALES.slice(0, MODOS[modo].rivales).map(r => r.coche === modelo ? MODOS[modo].rivales > 5 ? 'malpais' : r.otro : r.coche) : [];

// El jugador gira más de lo que da el agarre (`giro` en fisica.js). Para que la carrera siga reñida, a los rivales se les da a cambio goma y ritmo.
// Con piloto automático en el puesto del jugador, como en las pruebas, nadie lleva esa ventaja
export const BREGA = { agarre: 1.20, frenada: 1.08, ritmo: 1.062 };
const bregar = m => ({ ...m, agarre: m.agarre * BREGA.agarre, frenada: m.frenada * BREGA.frenada });
const brioso = (m, k) => k ? { ...m, potencia: m.potencia * k, punta: m.punta * (1 + (k - 1) * .7), agarre: m.agarre * (1 + (k - 1) * .6) } : m;
// Según conquistas la isla, los rivales se preparan para ti: su coche se acerca al que llevas y acaba pasándolo. Sin esto, cuanto mejor era tu coche más fácil era ganar
// a: cuánta isla es tuya, de 0 a 1
const IGUALAN = ['potencia', 'punta', 'traccion', 'agarre', 'frenada', 'empuje'];
export const igualar = (m, tuyo, a) => { if (!a) return m; const o = { ...m }; for (const k of IGUALAN) { const suyo = m[k] ?? 1, meta = (tuyo[k] ?? 1) * (.97 + .06 * a); if (meta > suyo) o[k] = suyo + (meta - suyo) * (.35 + .65 * a); } return o; };
/** Cómo aprietan a esas alturas: se despegan menos, fallan menos y no se quedan sin fuelle al final */
const endurecer = (D, a) => a ? { ...D, vuela: D.vuela + .055 * a, acoso: D.acoso * (1 + .30 * a), nervios: D.nervios * (1 - .45 * a) } : D;
// Posición del paso anterior: el dibujo interpola entre las dos
const fijar = c => { c.xa = c.x; c.ya = c.y; c.za = c.z; c.ra = c.rumbo; };

export function crearCarrera(t, { modo = 'circuito', modelo = 'guirre', linea = crearTrazada(t), piloto = null, elenco = null, aliado = null, vueltas = null, puesta = null, mejoras = null, soloChapa = false, desde = null, holgura = null, ronda = 1, avance = 0 } = {}) {
  // elenco: rivales propios de la prueba. aliado: compañero con su oficio. desde: fracción de la ruta en la que se sale, para correr solo el final
  const L = t.largo, M = { ...MODOS[modo], vueltas: vueltas ?? MODOS[modo].vueltas ?? t.ficha.vueltas }; if (elenco) M.rivales = elenco.length + (aliado ? 1 : 0);
  const gente = elenco ? [...elenco, ...(aliado ? [{ ...aliado, equipo: true }] : [])] : RIVALES;
  if (t.plano && M.baja) { M.baja = false; M.vueltas = vueltas || t.ficha.largos || 1; } // en la ciudad se corre la vuelta entera
  const corta = desde ?? M.tramo; if (corta && !M.baja) { M.baja = true; M.vueltas = 0; M.sale = salidaEn(t, corta); if (M.ventaja && L - M.sale < 1000) { M.baja = false; M.sale = null; M.vueltas = Math.ceil(2600 / L); } } /* si el único sitio para salir queda pegado a la meta, la persecución se corre a vueltas */
  const inicio = M.baja ? M.sale ?? t.ficha.bajada : META;
  if (M.ventaja) M.ventaja = Math.max(65, Math.min(125, 40 + .030 * (M.baja ? L - inicio : L * M.vueltas))); /* cuanto más corta, menos ventaja */
  const coches = [], pilotos = [];
  const total = M.rivales + 1;
  // El jugador sale penúltimo: hay a quién adelantar desde el primer metro.
  const puestoJugador = M.hilo ? 0 : M.ventaja ? 1 : Math.max(0, total - 2);
  const tuyo = afinar(mejorar(crearCoche(modelo, t, 0, 0).modelo, mejoras), puesta), otros = elenco ? gente.map(q => q.coche) : cochesDe(modo, modelo); let r = 0;
  for (let p = 0; p < total; p++) {
    const esJugador = p === puestoJugador, ficha = esJugador ? null : gente[r++];
    const sale = inicio - 9 - p * 8.5 + (M.ventaja && !esJugador ? M.ventaja : 0) + (ficha?.delante || 0) /* a un teniente, su vigía le abre la salida */, c = crearCoche(esJugador ? modelo : otros[r - 1], t, sale, total === 1 ? 0 : (p % 2 ? 3 : -3));
    c.modelo = esJugador ? afinar(mejorar(c.modelo, mejoras), puesta) : igualar(brioso(mejorar(c.modelo, ficha.mejoras), ficha.brio), tuyo, piloto ? 0 : avance); if (!esJugador && !piloto) c.modelo = bregar(c.modelo); c.nombre = esJugador ? 'Tú' : ficha.nombre; c.esJugador = esJugador; c.equipo = esJugador || !!ficha.equipo; c.pintura = ficha?.pintura; c.fuera = 0;
    c.fragil = esJugador ? 1 : .6; c.soloChapa = soloChapa; c.dano.tregua = CUENTA + 2; // en el lío de la salida la chapa aguanta
    c.vuelta = 0; c.progreso = 0; c.tiempoFin = 0; c.mejorVuelta = 0; c.inicioVuelta = 0; c.puesto = p + 1;
    c.sPrev = c.s; c.recorrido = sale - META;
    if (M.baja) c.recorrido -= L;
    coches.push(c);
    pilotos.push(esJugador ? piloto : crearPiloto(ficha.destreza, p % 2 ? .8 : -.8, ficha.arrojo)); if (!esJugador) { pilotos[p].firma = FIRMAS[ficha.firma] || null; c.firma = ficha.firma || null; pilotos[p].calma = ficha.calma ?? 1; if (ficha.implacable) pilotos[p].implacable = true; if (ficha.aprendido) { /* lo que su banda ha visto en tus últimas victorias */ if (ficha.aprendido.includes('atajo')) pilotos[p].siempre = true; if (ficha.aprendido.includes('salida')) pilotos[p].arranca = true; if (ficha.aprendido.includes('golpe')) c.modelo = { ...c.modelo, masa: c.modelo.masa * 1.25 }; } if (ficha.equipo && ficha.rol === 'ariete') c.modelo = { ...c.modelo, masa: c.modelo.masa * 1.3 }; if (ficha.firma === 'maton') { pilotos[p].pegado = true; c.modelo = { ...c.modelo, masa: c.modelo.masa * 1.2 }; } if (ficha.firma === 'doramas') c.modelo = { ...c.modelo, masa: c.modelo.masa * 1.35 }; }
  }
  const otra = Math.min(4, ronda - 1), /* en cada vuelta nueva a la isla aprietan antes, más y hasta más tarde */ dura = endurecer(otra ? { ...DUREZA, vuela: DUREZA.vuela + otra * .012, acoso: DUREZA.acoso * (1 + otra * .14), nervios: DUREZA.nervios / (1 + otra * .5) } : DUREZA, piloto ? 0 : avance); for (const p of pilotos) if (p && p !== piloto) { p.nervios = dura.nervios; p.puerta = dura.puerta; if (!piloto) p.brega = BREGA.ritmo * (1 + .05 * avance); p.dura = p.implacable ? { ...dura, espera: dura.espera * .985, vuela: dura.vuela + .02 } : dura; if (M.hilo) p.elastico = 1 + (piloto ? 0 : avance); if (M.ventaja) p.presa = true; }
  const jugador = coches[puestoJugador], amigo = coches.find(c => c.equipo && !c.esJugador) || null, suPiloto = amigo && pilotos[coches.indexOf(amigo)];

  const e = {
    t, linea, modo, modoInfo: M, coches, pilotos, jugador, estado: 'cuenta', reloj: -CUENTA, tiempo: 0, resto: 0,
    vueltas: M.vueltas, sucesos: [], contramano: 0, orden: coches.slice(),
    amigo, apoyo: amigo ? { rol: aliado.rol, nombre: amigo.nombre, carga: .5, activo: 0 } : null, corte: M.cortes ? M.cortes[0] : 0, hilo: 0,
    derrape: { total: 0, cadena: 0, mult: 1, activo: false, pausa: 0, mejor: 0, tiempo: 0 },
  };
  e.meta = M.vueltas * L; const deInicio = inicio - META - (M.baja ? L : 0);
  // Radares: cada coche suma los km/h con los que pasa. Quien va por detrás cuenta con su media en los que le faltan
  if (M.radares) { e.radares = ponerRadares(t, linea, deInicio, e.meta, META).map(r => ({ r, ...sitioEn(t, r, META) })); for (const c of coches) { c.radar = 0; c.suma = 0; } }
  e.cuentaRadar = c => { const n = e.radares.length, media = c.radar ? c.suma / c.radar : 100; return c.suma + (n - c.radar) * media; };
  // Puertas: el reloj baja solo y cada una lo sube
  if (M.puertas) { e.puertas = ponerPuertas(t, linea, deInicio, e.meta, META, HOLGURA * (piloto ? 1 : .95) * (holgura ?? 1) * .715).map(q => ({ ...q, ...sitioEn(t, q.r, META) })); e.puerta = 0; e.queda = e.puertas[0].da; e.agotado = false; }
  e.destrozos = crearDestrozos(t, linea); if (t.plano && (e.radares || e.puertas)) e.destrozos.sumar(arcosDePrueba(e.radares || e.puertas).filter(Boolean).map(a => a.grupo));
  for (const p of pilotos) if (p) p.grandes = e.destrozos.grandes;
  const suceso = (tipo, datos) => e.sucesos.push({ tipo, ...datos });

  // Acoso: cada rival tiene un sitio que quiere respecto a ti, y cuanto peor va, más corre. En los últimos metros se les acaba parte del fuelle
  const acosan = piloto ? [] : coches.filter(c => !c.esJugador && !c.equipo).map(c => ({ c, base: c.modelo, p: pilotos[coches.indexOf(c)], k: 0 })).sort((a, b) => b.p.destreza - a.p.destreza), sale0 = jugador.recorrido; let tAcoso = 0;
  const av = piloto ? 0 : avance, aSolas = acosan.length === 1 && !M.ventaja && !acosan[0].p.implacable; if (aSolas) acosan[0].p.noble = true; // Polvo, ni eso
  function apretar(dt) {
    if ((tAcoso -= dt) > 0) return; tAcoso = .1; const f = M.cortes ? Math.min(1, e.tiempo / 90) : M.hilo ? .5 : Math.max(0, Math.min(1, (jugador.recorrido - sale0) / (e.meta - sale0))), fuelle = M.cortes || M.hilo || f < .9 ? 1 : Math.min(1, .75 + otra * .1 + avance * .25);
    acosan.forEach((g, i) => {
      if (g.p.calma === 0) return; // a este lo lleva otro: la primera noche
      const solo = aSolas || g.p.pegado, [a, z] = g.p.pegado ? [5, 2] : solo ? (M.hilo ? AL_HILO : A_SOLAS).map((v, j) => v + av * (M.hilo ? [10, 26] : [16, 34])[j]) : QUIERE[Math.min(i, QUIERE.length - 1)], va = g.c.recorrido - jugador.recorrido;
      const falta = M.ventaja ? M.ventaja * .7 * Math.min(1, 1.25 - f * 1.35) - va : M.radares ? (16 - i * 9 - (e.cuentaRadar(g.c) - e.cuentaRadar(jugador))) * 1.6 : a + (z - a) * f + otra * 9 * (1 - i * .15) - va;
      const corto = g.p.pegado ? 6 : (M.hilo ? 12 : 34) + av * 14, q = solo && falta < -corto ? Math.max(-1.2, (falta + corto) / 60) * (g.p.pegado ? 1 : 1 - .6 * av) : falta < -90 ? Math.max(-.6, (falta + 90) / 250) : /* con media calle de ventaja, levanta un poco */ Math.max(0, Math.min(1, falta / 45) + Math.max(0, Math.min(.7, (falta - 50) / 80))) * dura.acoso * (g.p.calma ?? 1) * (i > 2 ? .7 : 1) * fuelle; g.k += Math.max(-.04, Math.min(.08, q - g.k)); g.p.acoso = g.k; g.c.modelo = conBrio(g.base, g.k);
    });
  }

  // Devuelve un coche a la pista, en la trazada o en el hueco libre más cercano a ella
  function reponer(c) {
    const lim = t.ancho[c.i] / 2 - 1.7, libre = d => coches.every(o => { let ds = Math.abs(o.s - c.s); ds = Math.min(ds, L - ds); return o === c || ds > 6 || Math.abs(o.d - d) > 2.4; });
    const d = [0, 2.6, -2.6, 5.2, -5.2].map(q => Math.max(-lim, Math.min(lim, linea.d[c.i] + q))).find(libre) ?? linea.d[c.i];
    recolocar(c, t, c.s, d); fijar(c);
  }

  function puntuarDerrape(dt) {
    const c = jugador, D = e.derrape, fuerte = c.derrapando && Math.abs(c.angulo) > .14 && c.vel > 14;
    if (c.golpe > 5 && D.cadena > 0) { suceso('cadenaRota', { puntos: Math.round(D.cadena * D.mult) }); D.cadena = 0; D.mult = 1; D.tiempo = 0; D.activo = false; }
    if (fuerte) {
      D.activo = true; D.pausa = 0; D.tiempo += dt;
      D.cadena += Math.abs(c.angulo) * c.vel * 9 * dt;
      D.mult = 1 + Math.min(4, Math.floor(D.tiempo / 1.6));
      rellenar(c, dt * Math.min(.06, Math.abs(c.angulo) * c.vel * .0024));
    } else if (D.activo) {
      D.pausa += dt;
      if (D.pausa > 1.3) {
        const puntos = Math.round(D.cadena * D.mult);
        D.total += puntos; D.mejor = Math.max(D.mejor, puntos);
        if (puntos > 60) suceso('derrape', { puntos });
        D.activo = false; D.cadena = 0; D.mult = 1; D.tiempo = 0;
      }
    }
  }

  // Puesto contando solo a los rivales: que gane tu compañero no te quita nada
  e.puestoEquipo = () => 1 + e.orden.slice(0, e.orden.indexOf(jugador)).filter(c => !c.equipo).length;

  // El compañero: se le llama, trabaja unos segundos y descansa
  function apoyar(dt, pide) {
    const A = e.apoyo; if (!A || e.estado !== 'carrera' || amigo.fuera) return;
    if (A.activo > 0) { A.activo = Math.max(0, A.activo - dt); rellenar(jugador, dt * (A.rol === 'manitas' ? .055 : A.rol === 'estela' ? .03 : .012)); if (!A.activo) suceso('apoyoFin'); } else { A.carga = Math.min(1, A.carga + dt / 20); if (pide && A.carga >= 1) { A.carga = 0; A.activo = 8; if (A.rol === 'manitas') enderezar(jugador); suceso('apoyo', { rol: A.rol, nombre: A.nombre }); } }
    const p = suPiloto, va = amigo.recorrido - jugador.recorrido, on = A.activo > 0; p.extra = 1; p.dMeta = undefined;
    if (on && A.rol === 'estela') { p.extra = Math.max(A.clase ? .45 : .72, Math.min(1.20, 1 + (15 - va) / (A.clase ? 50 : 90))); /* en la escuela te espera */ if (va > 3 && va < 60) p.dMeta = jugador.d; }
    else if (on && A.rol === 'cierre') { let o = null, m = 45; for (const c of coches) if (!c.equipo && !c.fuera) { const d = amigo.recorrido - c.recorrido; if (d > 2 && d < m) { m = d; o = c; } } p.extra = va > 8 ? .84 : va < -30 ? 1.1 : 1; if (o) p.dMeta = o.d; }
    else if (on && A.rol === 'ariete') { let o = null, m = 70; for (const c of coches) if (!c.equipo && !c.fuera && !c.via) { const d = c.recorrido - jugador.recorrido; if (d > 0 && d < m) { m = d; o = c; } } const falta = o ? o.recorrido - amigo.recorrido : 0; p.extra = o ? Math.max(.9, Math.min(1.24, 1.03 + falta / 70)) : va < -20 ? 1.1 : 1; if (o && Math.abs(falta) < 30) p.dMeta = o.d; e.presaDe = o; }
    coches.forEach((c, k) => { if (c.equipo || !pilotos[k]) return; const d = jugador.recorrido - c.recorrido, tapado = on && A.rol === 'ariete' && c === e.presaDe && Math.abs(c.recorrido - amigo.recorrido) < 14; pilotos[k].extra = on && A.rol === 'cierre' && d > 0 && d < 90 ? .87 : tapado ? .84 : 1; });
    p.siempre = on && A.rol === 'baquiano' ? true : undefined;
  }
  // Último fuera: cada corte se lleva a quien va en cola
  function cortar(dt) {
    if (!M.cortes || e.estado !== 'carrera') return; e.corte -= dt; if (e.corte > 0) return; e.corte = M.cortes[1];
    const vivos = e.orden.filter(c => !c.fuera), c = vivos[vivos.length - 1]; c.fuera = e.tiempo; suceso('eliminado', { coche: c, nombre: c.nombre, quedan: vivos.length - 1 });
    if (c === jugador || vivos.length === 2 || vivos.slice(0, -1).every(q => q.equipo)) { for (const q of vivos) if (q !== c) q.tiempoFin = e.tiempo; e.estado = 'fin'; suceso('fin'); }
  }
  // El hilo: tira de él quien va delante, más cuanto más lejos. Entero a tu lado, ganas
  function tirar(dt) {
    if (!M.hilo || e.estado !== 'carrera') return; const o = coches.find(c => c !== jugador), g = jugador.recorrido - o.recorrido; e.hilo = Math.max(-1, Math.min(1, e.hilo + Math.sign(g) * Math.min(1, .2 + Math.abs(g) / 60) * dt / 18));
    if (Math.abs(e.hilo) >= 1) acabarHilo();
  }
  // Caza: atrapado cuando le sacas unos metros
  function atrapar() {
    if (!M.ventaja || e.estado !== 'carrera') return; const o = coches.find(c => c !== jugador); e.presa = o.recorrido - jugador.recorrido; if (e.presa > -35) return; jugador.tiempoFin = e.tiempo; e.atrapado = true; e.estado = 'fin'; suceso('atrapado', { coche: o }); suceso('fin');
  }
  function medir(c) { while (c.radar < e.radares.length && c.recorrido >= e.radares[c.radar].r) { const v = c.vel * 3.6; c.suma += v; suceso('radar', { coche: c, vel: v, n: c.radar, sitio: e.radares[c.radar] }); c.radar++; } }
  function descontar(dt) {
    if (!M.puertas || e.estado !== 'carrera') return; e.queda -= dt;
    while (e.puerta < e.puertas.length && jugador.recorrido >= e.puertas[e.puerta].r) { const p = e.puertas[e.puerta++], sig = e.puertas[e.puerta]; if (sig) { e.queda += sig.da; suceso('puerta', { da: sig.da, n: e.puerta, sitio: p }); } }
    if (e.queda <= 0 && e.puerta < e.puertas.length) { e.queda = 0; e.agotado = true; e.estado = 'fin'; suceso('fin'); }
  }
  function acabarHilo() { e.ganaHilo = e.hilo > 0; e.estado = 'fin'; jugador.tiempoFin ||= e.tiempo; suceso('fin'); }

  function paso(mandos) {
    const dt = PASO, antes = e.reloj;
    e.reloj += dt;
    if (e.estado === 'cuenta') {
      for (const seg of [3, 2, 1]) if (antes < -seg && e.reloj >= -seg) suceso('cuenta', { seg });
      if (e.reloj >= 0) { e.estado = 'carrera'; suceso('salida'); }
    }
    const bloqueado = e.estado === 'cuenta';
    if (!bloqueado) e.tiempo += dt; // sigue corriendo tras la meta para cronometrar al resto
    if (!bloqueado) apretar(dt); apoyar(dt, mandos.equipo); cortar(dt); tirar(dt); atrapar();

    for (let k = 0; k < coches.length; k++) {
      const c = coches[k];
      let m = mandos;
      if (!c.esJugador || e.estado === 'fin' || pilotos[k]) {
        const p = pilotos[k] || (pilotos[k] = crearPiloto(.72));
        if (bloqueado) { // quietos y con las ruedas rectas hasta la señal
          m = p.mandos; m.gas = .5 + .5 * Math.sin(e.reloj * 7 + k * 2); m.freno = m.giro = 0; m.nitro = m.mano = false;
          p.salida = { d: c.d, desde: c.recorrido }; p.atasco = 0;
        } else {
          m = decidir(p, c, coches, t, linea, c.esJugador ? 0 : c.recorrido - jugador.recorrido, dt);
          if (p.hace && c.firma && e.tiempo > (p.aviso ?? 0)) { p.aviso = e.tiempo + 5; suceso('firma', { coche: c, que: p.hace }); } if (c.dano.roto) p.atasco = 0; if ((p.atasco > 1.2 || c.tPerdido > 1.5) && !c.fuera) { reponer(c); p.atasco = c.tPerdido = 0; }
          if (c.fuera) { m.gas = 0; m.nitro = false; m.freno = .7; }
        }
      }
      // Rebufo: menos aire detrás de otro coche
      let reb = 0;
      if (c.esJugador && e.apoyo?.activo > 0 && e.apoyo.rol === 'estela') { const va = amigo.recorrido - c.recorrido; if (va > 3 && va < 60) reb = 1; }
      for (const o of coches) if (o !== c && !o.fuera) {
        let ds = o.s - c.s; if (ds < -L / 2) ds += L;
        if (ds > 4 && ds < 26 && Math.abs(o.d - c.d) < 1.8 && c.vel > 30) reb = 1;
      }
      c.rebufo += (reb - c.rebufo) * Math.min(1, 3 * dt);
      const antesVia = c.via; avanzarCoche(c, m, dt, t, bloqueado);
      if (c.via && c.via !== antesVia) { suceso('atajo', { coche: c, atajo: c.via }); if (c.esJugador && e.apoyo?.activo > 0 && e.apoyo.rol === 'baquiano') rellenar(c, .35, true); }
      if (!bloqueado) rellenar(c, dt * (GOTEO + c.rebufo * .02));
      c.tPerdido = c.perdido && t.plano ? (c.tPerdido || 0) + dt : 0; if (c.tPerdido > 2.5) { reponer(c); if (c.esJugador) suceso('repuesto', { coche: c }); }
      if (c.caido) { suceso('agua', { coche: c, x: c.x, y: c.y, z: c.z }); reponer(c); }
      if (c.esJugador && c.nSale > 3 && !t.paseo && !c.dano.roto) { c.nSale = 0; c.tSale = 0; reponer(c); suceso('repuesto', { coche: c }); } // ni maniobrando sale
      if (c.golpe > 1.2 && c.tSale <= 0) suceso('muro', { coche: c, fuerza: c.golpe, lado: c.golpeLado });
      const q = c.fuera ? '' : pasarDano(c, dt);
      if (q === 'roto') { const mio = c !== jugador && !c.equipo && c.tocadoPor === jugador && e.tiempo - c.tocadoEn < 1.5; if (mio) rellenar(jugador, .3, true); suceso('roto', { coche: c, mio }); }
      else if (q) { remendar(c); reponer(c); if (pilotos[k]) pilotos[k].atasco = 0; if (c.esJugador) suceso('repuesto', { coche: c }); }
      if (c.aterriza > 2) suceso('aterriza', { coche: c, fuerza: c.aterriza });
    }
    for (let a = 0; a < coches.length; a++) for (let b = a + 1; b < coches.length; b++) {
      if (coches[a].fuera || coches[b].fuera) continue; const f = chocar(coches[a], coches[b]);
      if (f > 0) { const A = coches[a], B = coches[b]; A.tocadoPor = B; B.tocadoPor = A; A.tocadoEn = B.tocadoEn = e.tiempo; }
      if (f > 1) suceso('choque', { a: coches[a], b: coches[b], fuerza: f });
    }

    if (!bloqueado) e.destrozos.paso(coches, dt, suceso);

    for (const c of coches) {
      let ds = c.s - c.sPrev;
      if (ds < -L / 2) ds += L; else if (ds > L / 2) ds -= L;
      c.sPrev = c.s; c.recorrido += ds; if (e.radares && !bloqueado) medir(c);
      const v = Math.floor(c.recorrido / L);
      if (v > c.vuelta) {
        if (!c.tiempoFin && v >= 1) {
          const tv = e.tiempo - c.inicioVuelta;
          c.mejorVuelta = c.mejorVuelta ? Math.min(c.mejorVuelta, tv) : tv; c.ultimaVuelta = tv; c.inicioVuelta = e.tiempo;
          if (c.esJugador && v < M.vueltas) suceso('vuelta', { vuelta: v + 1, tiempo: tv });
        }
        c.vuelta = v;
      }
      if (e.estado !== 'cuenta' && !c.tiempoFin && c.recorrido >= e.meta) {
        c.tiempoFin = e.tiempo;
        if (c.esJugador) {
          const D = e.derrape; D.total += Math.round(D.cadena * D.mult); D.mejor = Math.max(D.mejor, Math.round(D.cadena * D.mult)); D.cadena = 0; D.activo = false;
          if (M.hilo) acabarHilo(); else { e.estado = 'fin'; suceso('fin'); }
        }
      }
    }
    descontar(dt);
    e.orden.sort((a, b) => e.radares ? e.cuentaRadar(b) - e.cuentaRadar(a) : a.fuera || b.fuera ? (b.fuera || Infinity) - (a.fuera || Infinity) || 0 : (a.tiempoFin && b.tiempoFin) ? a.tiempoFin - b.tiempoFin : a.tiempoFin ? -1 : b.tiempoFin ? 1 : b.recorrido - a.recorrido);
    e.orden.forEach((c, i) => {
      if (c === jugador && c.puesto !== i + 1 && e.estado === 'carrera' && e.tiempo > 2) suceso('puesto', { puesto: i + 1, sube: i + 1 < c.puesto });
      c.puesto = i + 1;
    });
    if (e.estado === 'carrera') {
      puntuarDerrape(dt);
      const v = jugador.via || t, i = jugador.via ? jugador.iv : jugador.i, avance = jugador.vx * v.tx[i] + jugador.vz * v.tz[i];
      e.contramano = avance < -4 && !jugador.perdido ? e.contramano + dt : 0;
    }
  }

  // Avanza en pasos fijos. `alfa` es la fracción sobrante para interpolar el dibujo.
  e.avanzar = (dt, mandos) => {
    e.resto += Math.min(dt, .1);
    while (e.resto >= PASO) {
      coches.forEach(fijar);
      paso(mandos); e.resto -= PASO;
    }
    e.alfa = e.resto / PASO;
  };
  e.reponer = () => { if (!jugador.dano.roto) reponer(jugador); };
  e.zona = () => jugador.via ? nombreZona(jugador.via, jugador.sv) : nombreZona(t, jugador.s);
  coches.forEach(fijar);
  return e;
}
