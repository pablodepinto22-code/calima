// Daños del coche: cada golpe abolla donde pega y se suma; con demasiados, el coche se rompe. Solo reglas, sin gráficos.
import { hipo } from './hipo.js';
const acotar = (v, a, b) => Math.min(b, Math.max(a, v));
export const ABOLLADURAS = 8, FLOJO = 3.2; // cuántas se recuerdan, y golpe (m/s) por debajo del cual no pasa nada
export const TOPE_GOLPE = .42;  // un solo golpe nunca rompe un coche sano
export const PARADO = 3.2, TREGUA = 2.5; // segundos roto en la pista, y segundos sin daños al volver
/** Volar mucho: más de `t` segundos o de `alto` metros. Sigue contando `queda` segundos después de tocar tierra */
export const VUELO = { t: .9, alto: 1.2, queda: .35, golpe: 11 /* m/s de frente que hacen estallar el coche */, suelo: 16 /* m/s contra la tierra */ };
/** Un coche que viene volando y se da de frente a `v` m/s revienta, esté como esté. (nx, nz) empuja hacia dentro del coche */
export function estrellarse(c, v, nx, nz) {
  const D = c.dano; if (!(c.vuela > 0) || v < VUELO.golpe || !D || D.roto || D.tregua > 0 || c.soloChapa || -(nx * Math.sin(c.rumbo) + nz * Math.cos(c.rumbo)) < .62) return false;
  D.total = 1; D.zonas = D.zonas.map((z, i) => Math.max(z, i ? .6 : 1)); D.roto = PARADO; D.nuevo = D.estalla = D.reventado = true; D.version++; c.vuela = 0; return true;
}
const HONDO = { z: .36, x: .17, y: .11 }; // lo que se puede hundir el morro o la cola, y un costado

// zonas: morro, cola, izquierda, derecha. version: cambia con cada golpe, para que el dibujo sepa cuándo mirar
export const crearDano = () => ({ total: 0, zonas: [0, 0, 0, 0], golpes: [], roto: 0, tregua: 0, espera: 0, version: 0, nuevo: false, estalla: false /* aún por hacer: lo recoge destruccion.js */, reventado: false });

/** forma: 'poste' (estrecho y hondo), 'muro' (ancho y plano) o nada, otro coche. Golpe de `v` m/s en el punto (x, z) del mundo; (nx, nz) empuja hacia dentro del coche. Devuelve el daño sumado */
export function danar(c, v, x, z, nx, nz, k = 1, forma = '') {
  const D = c.dano, m = c.modelo; if (!D || v < FLOJO || D.roto || D.tregua > 0) return 0; const peor = estrellarse(c, v, nx, nz);
  // Un mismo choque dura varios pasos: solo cuenta lo que empeore
  const pega = Math.max(0, v - Math.max(FLOJO, D.espera)); D.espera = Math.max(D.espera, v); if (pega < .4) return 0;
  const f = Math.min(TOPE_GOLPE, (pega / 34) ** 1.15 * .5 * (1370 / m.masa) ** .4) * k * (c.fragil ?? 1), dx = x - c.x, dz = z - c.z, sn = Math.sin(c.rumbo), co = Math.cos(c.rumbo);
  // Ejes del coche: x a la izquierda, z hacia el morro
  const lx = acotar(dx * co - dz * sn, -m.semi, m.semi), lz = acotar(dx * sn + dz * co, -m.largo / 2, m.largo / 2), ax = nx * co - nz * sn, az = nx * sn + nz * co;
  const frente = Math.abs(az) > .62 || Math.abs(lz) > m.largo * .44, zona = frente ? lz > 0 ? 0 : 1 : lx > 0 ? 2 : 3;
  D.total = Math.min(1, D.total + f); D.zonas[zona] = Math.min(1, D.zonas[zona] + f * 1.9); D.version++;
  const poste = forma === 'poste', ancho = poste ? .55 : forma === 'muro' ? 1.2 : 1, hunde = Math.min(1, (.16 + f * 2.6) * (poste ? 1.5 : forma === 'muro' ? .9 : 1)), G = { x: lx, y: .42 + (D.version * .37 % 1) * .26, z: lz, r: Math.min(1.5, (frente ? .75 + f * 1.5 : .6 + f * 1.6) * ancho), dx: ax * (Math.abs(ax) > .5 ? HONDO.x : HONDO.z * .5) * hunde, dz: az * HONDO.z * hunde, dy: frente && f > .06 ? HONDO.y * Math.min(1, (f - .06) * 4) : 0, f }; // de frente, el capó se levanta en pliegues
  // Cerca de otra se hunde más la misma; si no caben, cae la más leve
  const igual = D.golpes.find(q => hipo(q.x - lx, q.z - lz) < .45);
  if (igual) { igual.dx = acotar(igual.dx + G.dx * .6, -HONDO.x, HONDO.x); igual.dz = acotar(igual.dz + G.dz * .6, -HONDO.z, HONDO.z); igual.dy = Math.min(HONDO.y, igual.dy + G.dy * .6); igual.r = Math.min(1.5, Math.max(igual.r, G.r) + .06); igual.f += f; }
  else { if (D.golpes.length >= ABOLLADURAS) { let k = 0; D.golpes.forEach((q, i) => { if (q.f < D.golpes[k].f) k = i; }); D.golpes.splice(k, 1); } D.golpes.push(G); }
  if (peor) return 1; if (D.total >= 1 && !c.soloChapa) { D.roto = PARADO; D.nuevo = true; }
  return f;
}
/** Paso del tiempo. Devuelve 'roto' al romperse y 'listo' cuando toca devolverlo a la pista */
export function pasarDano(c, dt) {
  const D = c.dano; D.espera = Math.max(0, D.espera - dt * 26); D.tregua = Math.max(0, D.tregua - dt);
  if (D.nuevo) { D.nuevo = false; return 'roto'; }
  return D.roto && (D.roto = Math.max(0, D.roto - dt)) === 0 ? 'listo' : '';
}
/** Arreglo de urgencia tras romperse: vuelve a correr, pero con la chapa tocada */
export function remendar(c) {
  const D = c.dano; D.total = .3; D.roto = 0; D.nuevo = D.estalla = D.reventado = false; D.tregua = TREGUA; D.version++; D.zonas = D.zonas.map(z => Math.min(.45, z * .45));
  for (const q of D.golpes) { q.dx *= .55; q.dz *= .55; q.dy *= .4; }
}
/** Un repaso en marcha: quita más de la mitad de los daños */
export function enderezar(c) { const D = c.dano; if (D.roto) return; D.total *= .35; D.zonas = D.zonas.map(z => z * .35); for (const q of D.golpes) { q.dx *= .35; q.dz *= .35; q.dy *= .3; } D.version++; }
/** Un coche tocado empuja algo menos; hasta la mitad del daño no se nota */
export const merma = c => c.dano && !c.soloChapa ? 1 - .14 * acotar((c.dano.total - .5) / .5, 0, 1) : 1;
