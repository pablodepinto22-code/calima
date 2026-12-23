// Reglas de la carrera: parrilla, salida, vueltas, posiciones, derrape y llegada. Sin gráficos.
import { avanzarCoche, chocar, crearCoche, recolocar } from './fisica.js';
import { crearDestrozos } from './destruccion.js';
import { crearPiloto, decidir } from './piloto.js';
import { crearTrazada, nombreZona } from './trazado.js';

export const PASO = 1 / 120;
export const CUENTA = 3.6;
export const META = 60; // la línea de meta, en metros desde el origen del trazado

export const MODOS = {
  circuito: { nombre: 'Carrera', texto: 'Contra cinco rivales', rivales: 5 },
  derrape: { nombre: 'Bajada', texto: 'Desde lo más alto hasta la meta, sumando derrapes', rivales: 0, vueltas: 0, baja: true },
  libre: { nombre: 'Libre', texto: 'La carretera para ti, sin crono', rivales: 0, vueltas: Infinity },
};

export const RIVALES = [
  { nombre: 'Nira', coche: 'alisio', otro: 'malpais', destreza: .97, arrojo: .9 },
  { nombre: 'Doramas', coche: 'perenquen', otro: 'jameo', destreza: .945, arrojo: .6 },
  { nombre: 'Yaiza', coche: 'mencey', otro: 'guirre', destreza: .92, arrojo: .7 },
  { nombre: 'Tino', coche: 'tabaiba', otro: 'malpais', destreza: .895, arrojo: .4 },
  { nombre: 'Guaci', coche: 'cernicalo', otro: 'guirre', destreza: .87, arrojo: .3 },
];

// Los rivales llevan coches distintos al del jugador siempre que se puede
export const cochesDe = (modo, modelo) => MODOS[modo].rivales ? RIVALES.map(r => r.coche === modelo ? r.otro : r.coche) : [];

// Posición del paso anterior: el dibujo interpola entre las dos
const fijar = c => { c.xa = c.x; c.ya = c.y; c.za = c.z; c.ra = c.rumbo; };

export function crearCarrera(t, { modo = 'circuito', modelo = 'guirre', linea = crearTrazada(t), piloto = null } = {}) {
  const L = t.largo, M = { ...MODOS[modo], vueltas: MODOS[modo].vueltas ?? t.ficha.vueltas };
  const inicio = M.baja ? t.ficha.bajada : META;
  const coches = [], pilotos = [];
  const total = M.rivales + 1;
  // El jugador sale penúltimo: hay a quién adelantar desde el primer metro.
  const puestoJugador = Math.max(0, total - 2);
  const otros = cochesDe(modo, modelo); let r = 0;
  for (let p = 0; p < total; p++) {
    const esJugador = p === puestoJugador, ficha = esJugador ? null : RIVALES[r++];
    const c = crearCoche(esJugador ? modelo : otros[r - 1], t, inicio - 9 - p * 8.5, total === 1 ? 0 : (p % 2 ? 3 : -3));
    c.nombre = esJugador ? 'Tú' : ficha.nombre; c.esJugador = esJugador;
    c.vuelta = 0; c.progreso = 0; c.tiempoFin = 0; c.mejorVuelta = 0; c.inicioVuelta = 0; c.puesto = p + 1;
    c.sPrev = c.s; c.recorrido = inicio - 9 - p * 8.5 - META;
    if (M.baja) c.recorrido -= L;
    coches.push(c);
    pilotos.push(esJugador ? piloto : crearPiloto(ficha.destreza, p % 2 ? .8 : -.8, ficha.arrojo));
  }
  const jugador = coches[puestoJugador];

  const e = {
    t, linea, modo, modoInfo: M, coches, pilotos, jugador, estado: 'cuenta', reloj: -CUENTA, tiempo: 0, resto: 0,
    vueltas: M.vueltas, sucesos: [], contramano: 0, orden: coches.slice(),
    derrape: { total: 0, cadena: 0, mult: 1, activo: false, pausa: 0, mejor: 0, tiempo: 0 },
  };
  e.meta = M.vueltas * L; e.destrozos = crearDestrozos(t, linea);
  for (const p of pilotos) if (p) p.grandes = e.destrozos.grandes;
  const suceso = (tipo, datos) => e.sucesos.push({ tipo, ...datos });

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
      c.nitro = Math.min(1, c.nitro + dt * Math.min(.17, Math.abs(c.angulo) * c.vel * .0065));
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

  function paso(mandos) {
    const dt = PASO, antes = e.reloj;
    e.reloj += dt;
    if (e.estado === 'cuenta') {
      for (const seg of [3, 2, 1]) if (antes < -seg && e.reloj >= -seg) suceso('cuenta', { seg });
      if (e.reloj >= 0) { e.estado = 'carrera'; suceso('salida'); }
    }
    const bloqueado = e.estado === 'cuenta';
    if (!bloqueado) e.tiempo += dt; // sigue corriendo tras la meta para cronometrar al resto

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
          if (p.atasco > 2) { reponer(c); p.atasco = 0; }
        }
      }
      // Rebufo: menos aire detrás de otro coche
      let reb = 0;
      for (const o of coches) if (o !== c) {
        let ds = o.s - c.s; if (ds < -L / 2) ds += L;
        if (ds > 4 && ds < 26 && Math.abs(o.d - c.d) < 1.8 && c.vel > 30) reb = 1;
      }
      c.rebufo += (reb - c.rebufo) * Math.min(1, 3 * dt);
      const antesVia = c.via; avanzarCoche(c, m, dt, t, bloqueado);
      if (c.via && c.via !== antesVia) suceso('atajo', { coche: c, atajo: c.via });
      if (!bloqueado) c.nitro = Math.min(1, c.nitro + dt * (.014 + (c.esJugador ? 0 : .012) + c.rebufo * .05));
      if (c.golpe > 1.2) suceso('muro', { coche: c, fuerza: c.golpe, lado: c.golpeLado });
      if (c.aterriza > 2) suceso('aterriza', { coche: c, fuerza: c.aterriza });
    }
    for (let a = 0; a < coches.length; a++) for (let b = a + 1; b < coches.length; b++) {
      const f = chocar(coches[a], coches[b]);
      if (f > 1) suceso('choque', { a: coches[a], b: coches[b], fuerza: f });
    }

    if (!bloqueado) e.destrozos.paso(coches, dt, suceso);

    for (const c of coches) {
      let ds = c.s - c.sPrev;
      if (ds < -L / 2) ds += L; else if (ds > L / 2) ds -= L;
      c.sPrev = c.s; c.recorrido += ds;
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
          e.estado = 'fin'; suceso('fin');
        }
      }
    }
    e.orden.sort((a, b) => (a.tiempoFin && b.tiempoFin) ? a.tiempoFin - b.tiempoFin : a.tiempoFin ? -1 : b.tiempoFin ? 1 : b.recorrido - a.recorrido);
    e.orden.forEach((c, i) => {
      if (c === jugador && c.puesto !== i + 1 && e.estado === 'carrera' && e.tiempo > 2) suceso('puesto', { puesto: i + 1, sube: i + 1 < c.puesto });
      c.puesto = i + 1;
    });
    if (e.estado === 'carrera') {
      puntuarDerrape(dt);
      const v = jugador.via || t, i = jugador.via ? jugador.iv : jugador.i, avance = jugador.vx * v.tx[i] + jugador.vz * v.tz[i];
      e.contramano = avance < -4 ? e.contramano + dt : 0;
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
  e.reponer = () => reponer(jugador);
  e.zona = () => jugador.via ? nombreZona(jugador.via, jugador.sv) : nombreZona(t, jugador.s);
  coches.forEach(fijar);
  return e;
}
