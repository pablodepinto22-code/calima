// Conducción arcade con derrape. Determinista y sin gráficos: metros, segundos y radianes.
import { alturaEn, localizar, valor } from './trazado.js';

export const COCHES = {
  guirre: { id: 'guirre', nombre: 'Guirre GT', tipo: 'Equilibrado', potencia: 238, traccion: 9.8, punta: 77, agarre: 16.4, derrape: 1, frenada: 15 },
  perenquen: { id: 'perenquen', nombre: 'Perenquén RS', tipo: 'Agarre y derrape', potencia: 222, traccion: 10.6, punta: 74, agarre: 17.6, derrape: 1.12, frenada: 16 },
  malpais: { id: 'malpais', nombre: 'Malpaís V8', tipo: 'Potencia', potencia: 262, traccion: 9.2, punta: 81, agarre: 15.4, derrape: .94, frenada: 14.2 },
  cernicalo: { id: 'cernicalo', nombre: 'Cernícalo 16', tipo: 'Ágil', potencia: 206, traccion: 11.2, punta: 71, agarre: 18.4, derrape: 1.05, frenada: 17 },
  tabaiba: { id: 'tabaiba', nombre: 'Tabaiba 4x4', tipo: 'Salida y aplomo', potencia: 228, traccion: 12.0, punta: 72, agarre: 16.6, derrape: 1.16, frenada: 14.8 },
  alisio: { id: 'alisio', nombre: 'Alisio LM', tipo: 'Velocidad punta', potencia: 270, traccion: 9.0, punta: 85, agarre: 17.0, derrape: .84, frenada: 16.4 },
  jameo: { id: 'jameo', nombre: 'Jameo Spyder', tipo: 'Derrape', potencia: 230, traccion: 10.0, punta: 75, agarre: 16.2, derrape: 1.24, frenada: 15.6 },
  mencey: { id: 'mencey', nombre: 'Mencey GT', tipo: 'Estable y rápido', potencia: 254, traccion: 9.4, punta: 82, agarre: 16.6, derrape: .90, frenada: 14.8 },
};
export const MARCHAS = [0, 13, 23, 34, 46, 60, 90];
export const RPM_MAX = 8200;
const G = 9.81, ANCHO_COCHE = .98;
const acotar = (v, a, b) => Math.min(b, Math.max(a, v));
const envolver = a => Math.atan2(Math.sin(a), Math.cos(a));

export function crearCoche(idModelo, t, s, d) {
  const m = COCHES[idModelo], sal = localizarInicial(t, s, d);
  return {
    modelo: m, ...sal, vx: 0, vy: 0, vz: 0, giroVel: 0, vF: 0, vL: 0, vel: 0, angulo: 0,
    derrapando: false, enSuelo: true, nitro: .5, usandoNitro: false, marcha: 1, rpm: 1000, corte: 0,
    aLong: 0, aLat: 0, volante: 0, gas: 0, freno: 0, mano: false, rebufo: 0, golpe: 0, golpeLado: 0, roce: 0, aterriza: 0,
    via: null, sv: 0, dv: 0, iv: 0, // atajo por el que va, y su posición dentro de él
  };
}

function localizarInicial(t, s, d) {
  const q = ((s % t.largo) + t.largo) % t.largo;
  const x = valor(t, 'x', q), z = valor(t, 'z', q), tx = valor(t, 'tx', q), tz = valor(t, 'tz', q);
  return { x: x - tz * d, z: z + tx * d, y: alturaEn(t, q, d), rumbo: Math.atan2(tx, tz), s: q, d, i: Math.floor(q / t.paso) % t.n };
}

export function recolocar(c, t, s = c.s, d = 0) {
  Object.assign(c, localizarInicial(t, s, d), { vx: 0, vy: 0, vz: 0, giroVel: 0, vF: 0, vL: 0, vel: 0, derrapando: false, angulo: 0, via: null });
}

const loc = {}, aux = {};

// Un coche puede ir por la pista o por un atajo: vale cualquier punto que caiga dentro de uno de los dos.
// Deja en `loc` la posición en la vía que ocupa y devuelve esa vía.
function ubicar(c, t) {
  const limite = (v, i) => v.ancho[i] / 2 - ANCHO_COCHE;
  localizar(t, c.x, c.z, c.i, loc);
  if (Math.abs(loc.d) <= limite(t, loc.i)) { c.via = null; return t; }
  if (c.via) {
    const a = c.via; localizar(a, c.x, c.z, c.iv, aux);
    if (aux.i > 0 && aux.i < a.n - 1) { const fuera = Math.abs(aux.d) - limite(a, aux.i), pista = Math.abs(loc.d) - limite(t, loc.i); if (fuera <= 0 || aux.i > a.entra && aux.i < a.sale || fuera < pista) { Object.assign(loc, aux); return a; } }
    c.via = null; return t;
  }
  for (const a of t.atajos) {
    let ds = loc.s - a.de; if (ds < -t.largo / 2) ds += t.largo; else if (ds > t.largo / 2) ds -= t.largo;
    if (ds < -10 || ds > a.sm[a.n - 1] - a.de + 10) continue;
    localizar(a, c.x, c.z, -1, aux);
    if (aux.i > 0 && aux.i < a.n - 1 && Math.abs(aux.d) <= limite(a, aux.i)) { c.via = a; Object.assign(loc, aux); return a; }
  }
  return t;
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
  const vF0 = vF;

  // Nitro
  c.usandoNitro = !bloqueado && !!mandos.nitro && c.nitro > 0 && vF > 4 && gas > 0;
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
    const pendiente = valor(via, 'pend', sVia) * (sen * valor(via, 'tx', sVia) + cos * valor(via, 'tz', sVia));
    a -= G * pendiente * .75;
  }
  a -= resist * vF * Math.abs(vF) * (1 + tierra * .35);
  vF += a * dt;
  if (bloqueado && Math.abs(vF) < .4) vF = 0;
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
  const total = (m.agarre + Math.min(5, vF * vF * .0011)) * (c.enSuelo ? 1 - tierra * .14 : .04);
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
  if (c.derrapando) {
    const lado = c.ladoDerrape, meta = c.volante * lado;
    const beta = lado * (meta > 0 ? .3 + .42 * meta * (gas > .2 ? 1 : .8) : Math.max(0, .24 + .5 * meta)) * (mano ? 1.12 : 1);
    objetivo = dPsi + (beta - ang) * 3.6;
    objetivo = acotar(objetivo, -2.4, 2.4);
    c.giroVel += (objetivo - c.giroVel) * Math.min(1, 9 * dt);
  } else {
    const limite = Math.min(Math.abs(vF) * .15, total * .97 / Math.max(Math.abs(vF), 1), 1.9);
    objetivo = c.volante * limite * Math.sign(vF || 1);
    if (!c.enSuelo) objetivo *= .25;
    // Si aún hay deslizamiento, el coche tiende a alinearse con su trayectoria.
    objetivo -= ang * 2.2;
    if (mandos.ayuda && c.enSuelo && vF > 6) { // acompaña la curva y endereza con el volante suelto
      const dif = envolver(Math.atan2(via.tx[iVia], via.tz[iVia]) - c.rumbo), suelto = 1 - Math.min(1, curva * 1.6);
      if (Math.abs(dif) < .9) objetivo += mandos.ayuda * (acotar(via.curva[iVia] * vF, -limite, limite) * (.25 + .5 * suelto) - dif * 1.5 * suelto);
    }
    c.giroVel += (objetivo - c.giroVel) * Math.min(1, 10 * dt);
  }
  c.rumbo -= c.giroVel * dt;

  // Traslación y suelo
  c.x += c.vx * dt; c.z += c.vz * dt;
  const T = ubicar(c, t), lim = T.ancho[loc.i] / 2 - ANCHO_COCHE;
  c.golpe = 0; c.roce = Math.max(0, c.roce - dt * 6);
  if (Math.abs(loc.d) > lim) {
    const lado = Math.sign(loc.d), nx = -T.tz[loc.i] * lado, nz = T.tx[loc.i] * lado, exceso = Math.abs(loc.d) - lim;
    c.x -= nx * exceso; c.z -= nz * exceso; loc.d = lado * lim;
    const vn = c.vx * nx + c.vz * nz;
    if (vn > 0) {
      c.vx -= nx * vn * 1.22; c.vz -= nz * vn * 1.22;
      const roza = Math.max(.62, 1 - vn * .022);
      if (vn > 1.2) { c.vx *= roza; c.vz *= roza; c.golpe = vn; c.golpeLado = lado; }
      c.roce = 1; c.golpeLado = lado;
      // Endereza el morro hacia la marcha para que el muro nunca atrape al coche.
      const recto = Math.atan2(T.tx[loc.i], T.tz[loc.i]), dif = envolver(recto - c.rumbo);
      if (Math.abs(dif) < 1.5) c.rumbo += dif * Math.min(1, .1 + vn * .03);
      if (vn > 5) c.derrapando = false;
    }
  }
  if (T === t) { c.i = loc.i; c.s = loc.s; c.d = loc.d; } else { // en el atajo, `s` es el metro equivalente del circuito y `d` queda fuera de la pista
    c.iv = loc.i; c.sv = loc.s; c.dv = loc.d; const s = valor(T, 'sm', loc.s); c.s = ((s % t.largo) + t.largo) % t.largo; c.i = Math.floor(c.s / t.paso) % t.n; c.d = T.lado * 60 + loc.d;
  }

  const suelo = alturaEn(T, loc.s, loc.d), prev = c.y;
  const balistica = c.y + c.vy * dt - .5 * G * 1.7 * dt * dt;
  c.aterriza = 0;
  if (c.enSuelo ? balistica > suelo + .012 && vel1 > 28 && c.vy > .5 : balistica > suelo) {
    c.enSuelo = false; c.y = balistica; c.vy -= G * 1.7 * dt;
  } else {
    if (!c.enSuelo) c.aterriza = Math.max(0, -c.vy);
    c.y = suelo; c.enSuelo = true;
    c.vy += ((suelo - prev) / dt - c.vy) * Math.min(1, 14 * dt);
  }

  // Magnitudes para cámara, sonido y marcador
  c.vF = c.vx * Math.sin(c.rumbo) + c.vz * Math.cos(c.rumbo);
  c.vL = -c.vx * Math.cos(c.rumbo) + c.vz * Math.sin(c.rumbo);
  c.vel = Math.hypot(c.vx, c.vz);
  c.angulo = c.vel > 3 && c.vF > 0 ? envolver(Math.atan2(c.vx, c.vz) - c.rumbo) : 0;
  c.aLong += ((c.vF - vF0) / dt - c.aLong) * Math.min(1, 8 * dt);
  const base = MARCHAS[c.marcha - 1] * .62, frac = acotar((Math.abs(c.vF) - base) / (MARCHAS[c.marcha] - base), 0, 1.04);
  const rpm = bloqueado ? 1100 + c.gas * 5200 : 1000 + frac * (RPM_MAX - 1000) + (c.derrapando ? 500 : 0);
  c.rpm += (Math.min(RPM_MAX, rpm) - c.rpm) * Math.min(1, 13 * dt);
}

// Choque entre dos coches: cada uno son dos círculos (morro y zaga).
export function chocar(a, b) {
  if (Math.abs(a.x - b.x) > 6 || Math.abs(a.z - b.z) > 6 || Math.abs(a.y - b.y) > 2.5) return 0;
  const R = 1.02, E = 1.15;
  let fuerza = 0;
  for (const p of [-E, E]) for (const q of [-E, E]) {
    const ax = a.x + Math.sin(a.rumbo) * p, az = a.z + Math.cos(a.rumbo) * p;
    const bx = b.x + Math.sin(b.rumbo) * q, bz = b.z + Math.cos(b.rumbo) * q;
    let nx = bx - ax, nz = bz - az;
    const dist = Math.hypot(nx, nz);
    if (dist >= 2 * R || dist < 1e-4) continue;
    nx /= dist; nz /= dist;
    const sep = (2 * R - dist) / 2;
    a.x -= nx * sep; a.z -= nz * sep; b.x += nx * sep; b.z += nz * sep;
    const vn = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
    if (vn <= 0) continue;
    const j = vn * .62;
    a.vx -= nx * j; a.vz -= nz * j; b.vx += nx * j; b.vz += nz * j;
    fuerza = Math.max(fuerza, vn);
  }
  return fuerza;
}
