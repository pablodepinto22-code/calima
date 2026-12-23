// Conducción arcade con derrape. Determinista y sin gráficos: metros, segundos y radianes.
import { leerFirme } from './firme.js';
import { alturaEn, localizar, valor } from './trazado.js';

// kg, metros y fracción del par en el eje delantero. Batallas y anchos según las mallas.
export const COCHES = {
  guirre: { id: 'guirre', masa: 1370, largo: 4.2, semi: 1, alto: 1.19, batalla: 2.64, cdg: 0.46, parDel: 0, nombre: 'Guirre GT', tipo: 'Equilibrado', potencia: 238, traccion: 9.8, punta: 77, agarre: 16.4, derrape: 1, frenada: 15 },
  perenquen: { id: 'perenquen', masa: 1270, largo: 3.88, semi: 1.01, alto: 1.37, batalla: 2.48, cdg: 0.5, parDel: 0.38, integral: true, nombre: 'Perenquén RS', tipo: 'Agarre y derrape', potencia: 222, traccion: 10.6, punta: 74, agarre: 17.6, derrape: 1.12, frenada: 16 },
  malpais: { id: 'malpais', masa: 1690, largo: 4.54, semi: 1.04, alto: 1.3, batalla: 2.8, cdg: 0.53, parDel: 0, nombre: 'Malpaís V8', tipo: 'Potencia', potencia: 262, traccion: 9.2, punta: 81, agarre: 15.4, derrape: .94, frenada: 14.2 },
  cernicalo: { id: 'cernicalo', masa: 1040, largo: 3.73, semi: 1.03, alto: 1.47, batalla: 2.44, cdg: 0.52, parDel: 1, nombre: 'Cernícalo 16', tipo: 'Ágil', potencia: 206, traccion: 11.2, punta: 71, agarre: 18.4, derrape: 1.05, frenada: 17 },
  tabaiba: { id: 'tabaiba', masa: 1930, largo: 4.16, semi: 1.09, alto: 1.96, batalla: 2.66, cdg: 0.68, parDel: 0.5, integral: true, nombre: 'Tabaiba 4x4', tipo: 'Salida y aplomo', potencia: 228, traccion: 12.0, punta: 72, agarre: 16.6, derrape: 1.16, frenada: 14.8 },
  alisio: { id: 'alisio', masa: 1230, largo: 4.9, semi: 1.025, alto: 1.13, batalla: 2.94, cdg: 0.39, parDel: 0, nombre: 'Alisio LM', tipo: 'Velocidad punta', potencia: 270, traccion: 9.0, punta: 85, agarre: 17.0, derrape: .84, frenada: 16.4 },
  jameo: { id: 'jameo', masa: 1120, largo: 4, semi: 1, alto: 1.09, batalla: 2.56, cdg: 0.42, parDel: 0, nombre: 'Jameo Spyder', tipo: 'Derrape', potencia: 230, traccion: 10.0, punta: 75, agarre: 16.2, derrape: 1.24, frenada: 15.6 },
  mencey: { id: 'mencey', masa: 1550, largo: 4.5, semi: 0.995, alto: 1.3, batalla: 2.82, cdg: 0.48, parDel: 0.32, integral: true, nombre: 'Mencey GT', tipo: 'Estable y rápido', potencia: 254, traccion: 9.4, punta: 82, agarre: 16.6, derrape: .90, frenada: 14.8 },
};
export const MARCHAS = [0, 13, 23, 34, 46, 60, 90];
export const RPM_MAX = 8200;
const G = 9.81;
const acotar = (v, a, b) => Math.min(b, Math.max(a, v));
const envolver = a => Math.atan2(Math.sin(a), Math.cos(a));

export function crearCoche(idModelo, t, s, d) {
  const m = COCHES[idModelo], sal = localizarInicial(t, s, d);
  return {
    modelo: m, ...sal, vx: 0, vy: 0, vz: 0, giroVel: 0, vF: 0, vL: 0, vel: 0, angulo: 0,
    derrapando: false, enSuelo: true, nitro: .5, usandoNitro: false, marcha: 1, rpm: 1000, corte: 0,
    aLong: 0, aLat: 0, volante: 0, gas: 0, freno: 0, mano: false, rebufo: 0, golpe: 0, golpeLado: 0, roce: 0, aterriza: 0,
    agua: 0, adherencia: 1, patina: 0, cargaDel: .5, apoyo: 1,
    balanceo: 0, cabeceo: 0, hunde: 0, vb: 0, vc: 0, vh: 0,
    via: null, sv: 0, dv: 0, iv: 0, // atajo por el que va, y su posición dentro de él
  };
}

function localizarInicial(t, s, d) {
  const q = ((s % t.largo) + t.largo) % t.largo;
  const x = valor(t, 'x', q), z = valor(t, 'z', q), tx = valor(t, 'tx', q), tz = valor(t, 'tz', q);
  return { x: x - tz * d, z: z + tx * d, y: alturaEn(t, q, d), rumbo: Math.atan2(tx, tz), s: q, d, i: Math.floor(q / t.paso) % t.n };
}

export function recolocar(c, t, s = c.s, d = 0) {
  // Mantiene la posición de carrera y la reserva de turbo, con la puesta a punto del garaje; resetea también suspensión y cambio.
  const nitro = c.nitro;
  Object.assign(c, crearCoche(c.modelo.id, t, s, d), { nitro, modelo: c.modelo });
}

const loc = {}, aux = {};

// Misma proyección de la carrocería al elegir vía y al resolver el muro.
// Una diferencia de centímetros aquí impediría cruzar la boca de un atajo.
function limite(c, via, i) {
  const m = c.modelo, cruzado = Math.abs(Math.sin(c.rumbo) * via.tz[i] - Math.cos(c.rumbo) * via.tx[i]);
  return via.ancho[i] / 2 - m.semi - (m.largo / 2 - m.semi) * cruzado;
}

// Un coche puede ir por la pista o por un atajo: vale cualquier punto que caiga dentro de uno de los dos.
// Deja en `loc` la posición en la vía que ocupa y devuelve esa vía.
function ubicar(c, t) {
  localizar(t, c.x, c.z, c.i, loc);
  if (Math.abs(loc.d) <= limite(c, t, loc.i)) { c.via = null; return t; }
  if (c.via) {
    const a = c.via; localizar(a, c.x, c.z, c.iv, aux);
    if (aux.i > 0 && aux.i < a.n - 1) { const fuera = Math.abs(aux.d) - limite(c, a, aux.i), pista = Math.abs(loc.d) - limite(c, t, loc.i); if (fuera <= 0 || aux.i > a.entra && aux.i < a.sale || fuera < pista) { Object.assign(loc, aux); return a; } }
    c.via = null; return t;
  }
  for (const a of t.atajos) {
    let ds = loc.s - a.de; if (ds < -t.largo / 2) ds += t.largo; else if (ds > t.largo / 2) ds -= t.largo;
    if (ds < -10 || ds > a.sm[a.n - 1] - a.de + 10) continue;
    localizar(a, c.x, c.z, -1, aux);
    if (aux.i > 0 && aux.i < a.n - 1 && Math.abs(aux.d) <= limite(c, a, aux.i)) { c.via = a; Object.assign(loc, aux); return a; }
  }
  return t;
}

// Se integra a la misma frecuencia que los neumáticos. Los baches se fijan
// a la distancia recorrida y el golpe de aterrizaje entra una sola vez.
function suspension(c, dt, via, s) {
  const m = c.modelo, rigidez = .5 / m.cdg;
  const balanceo = acotar(-c.aLat * .0035 / rigidez, -.085, .085);
  const cabeceo = acotar(-c.aLong * .003 / rigidez, -.062, .055);
  const ondula = Math.sin(s * 1.18) * Math.sin(s * .53) + .4 * Math.sin(s * 3.19);
  const bache = c.enSuelo ? (via.tierra ? .033 : .005) * ondula : .04;
  const altura = bache - (c.apoyo - 1) * .046;
  c.vb += ((balanceo - c.balanceo) * 157 * rigidez - c.vb * 15) * dt;
  c.vc += ((cabeceo - c.cabeceo) * 144 * rigidez - c.vc * 14) * dt;
  c.vh -= Math.min(1.6, c.aterriza * .22);
  c.vh += ((altura - c.hunde) * 220 * rigidez - c.vh * 16) * dt;
  c.balanceo += c.vb * dt; c.cabeceo += c.vc * dt;
  c.hunde = acotar(c.hunde + c.vh * dt, -.075, .055);
}

// Elipse de adherencia por eje. Al pedir aceleración o frenada queda menos
// fuerza lateral. El reparto de carga cambia al frenar y al acelerar.
function neumaticos(c, demanda, vel, dt) {
  const m = c.modelo;
  if (!c.enSuelo) { c.patina = 0; return { avance: 0, lateral: 0 }; }
  const apoyo = c.adherencia * Math.sqrt(c.apoyo);
  const acelera = demanda >= 0, reparto = acelera ? m.parDel : .67;
  const del = acotar(.51 - c.aLong * m.cdg / (G * m.batalla), .25, .79);
  c.cargaDel += (del - c.cargaDel) * Math.min(1, dt * 13);
  const eje = c.cargaDel, uso = Math.abs(demanda);
  const max = apoyo * (acelera ? 21 : m.frenada * 1.06);
  const fd = Math.min(uso * reparto, max * eje), ft = Math.min(uso * (1 - reparto), max * (1 - eje));
  c.patina = Math.max(0, uso - fd - ft) / Math.max(1, uso);
  // Margen del control de estabilidad y del ABS en frenada combinada.
  const reserva = x => Math.sqrt(Math.max(0, 1 - .78 * x * x));
  const libre = eje * reserva(fd / (max * eje)) + (1 - eje) * reserva(ft / (max * (1 - eje)));
  const aero = Math.min(5, vel * vel * .0011);
  return { avance: Math.sign(demanda) * (fd + ft), lateral: (m.agarre + aero) * apoyo * libre };
}

// mandos: gas 0..1, freno 0..1, giro -1..1 (derecha positivo), mano, nitro
export function avanzarCoche(c, mandos, dt, t, bloqueado = false) {
  const m = c.modelo, via = c.via || t, sVia = c.via ? c.sv : c.s, iVia = c.via ? c.iv : c.i, tierra = c.via && c.via.tierra ? 1 : 0;
  const gas = bloqueado ? 0 : acotar(mandos.gas || 0, 0, 1), freno = bloqueado ? 1 : acotar(mandos.freno || 0, 0, 1);
  const mano = !bloqueado && !!mandos.mano;
  c.gas = bloqueado ? acotar(mandos.gas || 0, 0, 1) : gas; c.freno = freno; c.mano = mano;
  // Las teclas necesitan un volante que se mueva poco a poco; el joystick ya es progresivo y responde al momento
  const respuesta = mandos.directo ? 24 : Math.abs(mandos.giro || 0) > Math.abs(c.volante) ? 7 : 11;
  c.volante += (acotar(mandos.giro || 0, -1, 1) - c.volante) * Math.min(1, respuesta * dt);

  const sen = Math.sin(c.rumbo), cos = Math.cos(c.rumbo);
  let vF = c.vx * sen + c.vz * cos, vL = -c.vx * cos + c.vz * sen;
  const vel = Math.hypot(vF, vL), psi0 = vel > .5 ? Math.atan2(c.vx, c.vz) : c.rumbo;
  const vF0 = vF, dVia = c.via ? c.dv : c.d;
  leerFirme(c, via, iVia, sVia, dVia, vel);
  const tx = valor(via, 'tx', sVia), tz = valor(via, 'tz', sVia);
  const alFrente = sen * tx + cos * tz, aDerecha = cos * tx - sen * tz;
  const pe = valor(via, 'pend', sVia), ba = Math.tan(valor(via, 'peralte', sVia));
  const pendiente = pe * alFrente - ba * aDerecha, caida = pe * aDerecha + ba * alFrente;
  const cambio = (valor(via, 'pend', sVia + 3) - valor(via, 'pend', sVia - 3)) / 6;
  c.apoyo = c.enSuelo ? acotar(1 + cambio * vel * vel / G, .62, 1.32) : 0;

  // Nitro
  c.usandoNitro = c.enSuelo && !bloqueado && !!mandos.nitro && c.nitro > 0 && vF > 4 && gas > 0;
  if (c.usandoNitro) c.nitro = Math.max(0, c.nitro - .27 * (m.gasto || 1) * dt);
  const empuje = c.usandoNitro ? 1 + .75 * (m.empuje || 1) : 1;

  // Motor, freno y resistencias
  const marcha = c.marcha, tope = MARCHAS[c.marcha];
  if (vF > tope * .985 && c.marcha < 6) { c.marcha++; c.corte = .11; }
  else if (c.marcha > 1 && vF < MARCHAS[c.marcha - 1] * .8) c.marcha--;
  if (c.marcha !== marcha && c.marcha < marcha) c.corte = 0;
  c.corte = Math.max(0, c.corte - dt);
  const resist = m.potencia / m.punta ** 3 * (1 - .22 * c.rebufo);
  let a = 0;
  if (c.enSuelo) {
    if (gas > 0 && vF > -1) a += gas * Math.min(m.traccion + (c.usandoNitro ? 4.5 * (m.empuje || 1) : 0), m.potencia * empuje / Math.max(vF, 5)) * (c.corte > 0 ? .25 : 1);
    if (freno > 0) {
      if (vF > .6) a -= freno * m.frenada;
      else if (!bloqueado) a -= freno * 5.5 * (vF > -13 ? 1 : 0);
    }
    if (gas > 0 && vF <= -1) a += gas * m.frenada;
    if (mano && vF > 1) a -= 4.2;
    if (!gas && !freno && Math.abs(vF) > .1) a -= Math.sign(vF) * 1.5;
  }
  const fuerzas = neumaticos(c, a, vel, dt);
  a = fuerzas.avance - resist * vF * Math.abs(vF);
  if (c.enSuelo) {
    a -= G * pendiente;
    a -= Math.sign(vF) * (tierra * .85 + c.agua * .00024 * vel * vel);
    // El peralte empuja al interior y la pendiente tira cuesta abajo.
    vL += G * caida * dt;
  }
  vF += a * dt;
  if (bloqueado) vF = vL = 0;
  if (!gas && !freno && Math.abs(vF) < .05) vF = 0;

  // Entrada y salida del derrape. ang: positivo si el morro apunta a la derecha de la trayectoria.
  let ang = vel > 3 && vF > 0 ? envolver(psi0 - c.rumbo) : 0;
  const curva = Math.abs(c.volante);
  if (!c.derrapando && c.enSuelo && vF > 13 && ((mano && curva > .18) || (freno > .5 && curva > (mandos.directo ? .72 : .55) && vF > 20 && !mandos.firme) || Math.abs(ang) > .2)) {
    c.derrapando = true; c.ladoDerrape = Math.sign(Math.abs(ang) > .2 ? ang : c.volante); c.tDerrape = 0;
  }
  if (c.derrapando) {
    c.tDerrape += dt;
    if (vF < 8 || (!mano && c.tDerrape > .35 && Math.abs(ang) < .07)) c.derrapando = false;
  }

  // Agarre lateral: el neumático anula la velocidad lateral hasta su límite.
  const total = fuerzas.lateral;
  const agarre = c.derrapando ? total * (.74 + .52 * Math.min(Math.abs(ang), .8)) * m.derrape * (mano ? .82 : 1) : total * 1.12;
  // Cada fotograma el giro del morro convierte parte del avance en velocidad lateral; esto la corrige.
  const quita = acotar(-vL, -agarre * dt, agarre * dt);
  vL += quita;
  c.aLat += (quita / dt - c.aLat) * Math.min(1, 9 * dt);

  c.vx = vF * sen - vL * cos; c.vz = vF * cos + vL * sen;
  const vel1 = Math.hypot(vF, vL), psi1 = vel1 > .5 ? Math.atan2(c.vx, c.vz) : c.rumbo;

  // Guiñada (derecha positiva)
  let objetivo;
  const dPsi = -envolver(psi1 - psi0) / dt;
  if (!c.enSuelo) {
    c.giroVel *= Math.exp(-dt * .55);
  } else if (c.derrapando) {
    const lado = c.ladoDerrape, meta = c.volante * lado;
    const beta = lado * (meta > 0 ? .3 + .42 * meta * (gas > .2 ? 1 : .8) : Math.max(0, .24 + .5 * meta)) * (mano ? 1.12 : 1);
    objetivo = dPsi + (beta - ang) * 3.6;
    objetivo = acotar(objetivo, -2.4, 2.4);
    c.giroVel += (objetivo - c.giroVel) * Math.min(1, 9 * dt);
  } else {
    const apoyoGiro = Math.max(0, total * .98 + G * caida * Math.sign(c.volante * vF));
    const limite = Math.min(Math.abs(vF) * .40 / m.batalla, apoyoGiro / Math.max(Math.abs(vF), 1), 1.9);
    objetivo = c.volante * limite * Math.sign(vF || 1);
    // Si aún hay deslizamiento, el coche tiende a alinearse con su trayectoria.
    objetivo -= ang * 2.2;
    if (mandos.ayuda && c.enSuelo && vF > 6) { // acompaña la curva y endereza con el volante suelto
      const dif = envolver(Math.atan2(via.tx[iVia], via.tz[iVia]) - c.rumbo), suelto = 1 - Math.min(1, curva * 1.6);
      if (Math.abs(dif) < .9) objetivo += mandos.ayuda * (acotar(via.curva[iVia] * vF, -limite, limite) * (.25 + .5 * suelto) - dif * 1.5 * suelto);
    }
    c.giroVel += (objetivo - c.giroVel) * Math.min(1, 10 * dt * 2.64 / m.batalla);
  }
  c.rumbo -= c.giroVel * dt;

  // Traslación y suelo
  c.x += c.vx * dt; c.z += c.vz * dt;
  const T = ubicar(c, t), lim = limite(c, T, loc.i);
  c.golpe = 0; c.roce = Math.max(0, c.roce - dt * 6);
  if (Math.abs(loc.d) > lim) {
    const lado = Math.sign(loc.d), nx = -T.tz[loc.i] * lado, nz = T.tx[loc.i] * lado, exceso = Math.abs(loc.d) - lim;
    c.x -= nx * exceso; c.z -= nz * exceso; loc.d = lado * lim;
    const vn = c.vx * nx + c.vz * nz;
    if (vn > 0) {
      const rebote = 1 + .26 / (1 + vn * .055);
      c.vx -= nx * vn * rebote; c.vz -= nz * vn * rebote;
      const roza = Math.max(.62, 1 - vn * .022);
      if (vn > 1.2) { c.vx *= roza; c.vz *= roza; c.golpe = vn; c.golpeLado = lado; }
      c.roce = 1; c.golpeLado = lado;
      // Endereza el morro hacia la marcha para que el muro nunca atrape al coche.
      const recto = Math.atan2(T.tx[loc.i], T.tz[loc.i]), dif = envolver(recto - c.rumbo);
      if (Math.abs(dif) < 1.5) c.rumbo += dif * Math.min(1, .1 + vn * .03);
      if (vn > 5) { c.derrapando = false; c.giroVel *= .35; }
      c.vb += lado * Math.min(.95, vn * .045);
    }
  }
  if (T === t) { c.i = loc.i; c.s = loc.s; c.d = loc.d; } else { // en el atajo, `s` es el metro equivalente del circuito y `d` queda fuera de la pista
    c.iv = loc.i; c.sv = loc.s; c.dv = loc.d; const s = valor(T, 'sm', loc.s); c.s = ((s % t.largo) + t.largo) % t.largo; c.i = Math.floor(c.s / t.paso) % t.n; c.d = T.lado * 60 + loc.d;
  }

  const suelo = alturaEn(T, loc.s, loc.d), dh = (suelo - c.y) / dt;
  const balistica = c.y + (c.vy - .5 * G * dt) * dt;
  c.aterriza = 0;
  if (c.enSuelo ? vel1 > 24 && cambio * vel1 * vel1 < -G && balistica > suelo : balistica > suelo) {
    c.enSuelo = false; c.y = balistica; c.vy -= G * dt;
  } else {
    if (!c.enSuelo) {
      // Velocidad de impacto relativa a la rampa y no al nivel del mar.
      const subida = pendiente * vF - caida * vL;
      c.aterriza = Math.max(0, subida - c.vy); c.vy = subida;
    } else c.vy = acotar(dh, -vel1 * .25, vel1 * .25);
    c.y = suelo; c.enSuelo = true;
  }

  // Magnitudes para cámara, sonido y marcador
  c.vF = c.vx * Math.sin(c.rumbo) + c.vz * Math.cos(c.rumbo);
  c.vL = -c.vx * Math.cos(c.rumbo) + c.vz * Math.sin(c.rumbo);
  c.vel = Math.hypot(c.vx, c.vz);
  c.angulo = c.vel > 3 && c.vF > 0 ? envolver(Math.atan2(c.vx, c.vz) - c.rumbo) : 0;
  c.aLong += ((c.vF - vF0) / dt - c.aLong) * Math.min(1, 8 * dt);
  suspension(c, dt, T, loc.s);
  const base = MARCHAS[c.marcha - 1] * .62, frac = acotar((Math.abs(c.vF) - base) / (MARCHAS[c.marcha] - base), 0, 1.04);
  const rpm = bloqueado ? 1100 + c.gas * 5200 : 1000 + frac * (RPM_MAX - 1000) + (c.derrapando ? 500 : 0);
  c.rpm += (Math.min(RPM_MAX, rpm) - c.rpm) * Math.min(1, 13 * dt);
}

// Cápsulas orientadas. El contacto más cercano entre los dos segmentos da un
// único impulso incluso cuando los coches se rozan de lado por ambos ejes.
export function chocar(a, b) {
  const dx = b.x - a.x, dz = b.z - a.z, A = a.modelo, B = b.modelo;
  if (dx * dx + dz * dz > 25 || a.y + A.alto < b.y || b.y + B.alto < a.y) return 0;
  const ax = Math.sin(a.rumbo), az = Math.cos(a.rumbo), bx = Math.sin(b.rumbo), bz = Math.cos(b.rumbo);
  const la = A.largo / 2 - A.semi, lb = B.largo / 2 - B.semi;
  const u = ax * dx + az * dz, v = bx * dx + bz * dz, cos = ax * bx + az * bz;
  const det = 1 - cos * cos;
  let p = acotar(det > .002 ? (u - cos * v) / det : u * .5, -la, la);
  const q = acotar(p * cos - v, -lb, lb);
  p = acotar(u + q * cos, -la, la);
  let nx = dx + bx * q - ax * p, nz = dz + bz * q - az * p;
  const dist = Math.hypot(nx, nz), pen = A.semi + B.semi - dist;
  if (pen <= 0) return 0;
  if (dist > 1e-5) { nx /= dist; nz /= dist; }
  else {
    const lado = Math.sign(-az * dx + ax * dz) || 1;
    nx = -az * lado; nz = ax * lado;
  }
  const ia = 1 / A.masa, ib = 1 / B.masa, inv = ia + ib;
  a.x -= nx * pen * ia / inv; a.z -= nz * pen * ia / inv;
  b.x += nx * pen * ib / inv; b.z += nz * pen * ib / inv;

  // Velocidades en el punto de contacto, incluyendo la rotación de cada chasis.
  const x = p * ax + nx * A.semi, z = p * az + nz * A.semi;
  const y = q * bx - nx * B.semi, w = q * bz - nz * B.semi;
  const vx = a.vx - b.vx - a.giroVel * z + b.giroVel * w;
  const vz = a.vz - b.vz + a.giroVel * x - b.giroVel * y;
  const vn = vx * nx + vz * nz;
  if (vn <= 0) return 0;
  const iiA = 12 * ia / (A.largo ** 2 + 4 * A.semi ** 2);
  const iiB = 12 * ib / (B.largo ** 2 + 4 * B.semi ** 2);
  const ra = x * nz - z * nx, rb = y * nz - w * nx;
  const ta = x * nx + z * nz, tb = y * nx + w * nz;
  const j = vn * 1.18 / (inv + ra * ra * iiA + rb * rb * iiB);
  const rozamiento = .24 - .08 * Math.max(a.agua, b.agua);
  const jt = acotar((vz * nx - vx * nz - j * (ra * ta * iiA + rb * tb * iiB)) /
    (inv + ta * ta * iiA + tb * tb * iiB), -j * rozamiento, j * rozamiento);
  const jx = j * nx - jt * nz, jz = j * nz + jt * nx;
  a.vx -= jx * ia; a.vz -= jz * ia; b.vx += jx * ib; b.vz += jz * ib;
  a.giroVel = acotar(a.giroVel - (ra * j + ta * jt) * iiA, -2.6, 2.6);
  b.giroVel = acotar(b.giroVel + (rb * j + tb * jt) * iiB, -2.6, 2.6);
  return vn;
}
