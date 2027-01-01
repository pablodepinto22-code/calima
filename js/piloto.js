// Pilotos rivales: siguen su propia trazada con el mismo coche y la misma física que el jugador.
import { curvaturaLinea, indiceDe, localizar } from './trazado.js';
import { resbala } from './firme.js';
import { VIVO, VIVO_DEPRISA } from './fisica.js';
import { suave } from './ruido.js';
import { MAESTRIA } from './maestria.js';

const ESE = .96; // lo que se levanta el pie en una ese cerrada
const acotar = (v, a, b) => Math.min(b, Math.max(a, v));
const envolver = a => Math.atan2(Math.sin(a), Math.cos(a));

export const crearPiloto = (destreza, carril = 0, arrojo = .5) =>
  ({ destreza, carril, arrojo, desvio: carril, salida: null, atajo: null, ia: -1, visto: '', grandes: [], atasco: 0, nitro: false, mandos: { gas: 0, freno: 0, giro: 0, mano: false, nitro: false, firme: true } });

// RESPETO: lo que levanta en las curvas quien no sabe nada, frente a un maestro. PISA: cuánto motor deja sin usar. TRAMO: metros de cada tramo aprendido en maestria.js
const RESPETO = .13, PISA = .35; export const TRAMO = 24;
// De 0 (novato) a 1 (maestro), lo bien que traza y lleva el coche quien tiene esa destreza
export const habil = d => acotar((d - .84) / .30, -.5, 1);
/**
 * Lo que un piloto sabe hacer con su coche. El coche NO cambia: potencia, tracción, punta, agarre, giro y frenos son exactamente los de su ficha.
 * Según su destreza calcula su propia trazada (p.d): un novato va más centrado, deja mucho margen y gira tarde; un maestro aprovecha todo el ancho fuera-dentro-fuera.
 * Sobre la curvatura real de SU trazada (p.k) calcula p.v: la velocidad límite y el punto de frenada con la física real del coche (aerodinámica, peralte, cuesta y círculo de agarre).
 */
export function aprender(p, m, linea, t) {
  p.pasajes = new Map(); p.pisa = 1 - PISA * acotar(.6 - habil(p.destreza), 0, 1.1);
  const h = p.habil = habil(p.destreza), q = Math.max(0, h), n = t.n;
  // 1. Trazada propia: cuanto mejor es el piloto, más aprovecha la trazada ideal fuera-dentro-fuera y menos margen desperdicia
  const fino = .5 + .5 * q, usoLinea = .16 + .84 * (fino ** .85), margenP = 2.95 - 1.15 * fino, desfase = Math.round((1 - fino) * 3.5);
  const pd = p.d = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const mg = margenP + (t.plano ? acotar((Math.abs(t.curva[i]) - .025) / .04, 0, 1) * .30 : .35);
    pd[i] = acotar(linea.d[(i - desfase + n) % n] * usoLinea, Math.min(0, mg - t.izq[i]), Math.max(0, t.der[i] - mg));
  }
  const pk = p.k = curvaturaLinea(t, pd);

  // 2. Perfil de velocidad sobre SU trazada usando la física exacta del coche (sin tocar ni un dato de m)
  // Todos frenan como quien sabe: fuerte y solo donde hace falta. Lo que separa a un piloto de otro es a qué paso entra en cada curva (`paso`)
  const usoLat = .96, paso = 1 - RESPETO * (1 - h), S = p.saber || MAESTRIA[t.clave] || null, sabe = i => S ? S[Math.floor(i * t.paso / TRAMO) % S.length] / 100 : 1.04;
  const extraFreno = p.firma?.frena ? 1 + (p.firma.frena - 8.5) * .014 : 1;
  const usoFren = Math.min(.98, (.80 + .15 * fino) * extraFreno);
  const frBase = p.fren = m.frenada * usoFren, resist = m.potencia / (m.punta ** 3);
  p.lat = m.agarre * m.giro * VIVO * usoLat;
  const v = p.v = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let c = Math.abs(pk[i]);
    for (let r = -2; r <= 2; r++) c = Math.max(c, Math.abs(pk[(i + r + n) % n]) * (1 - Math.abs(r) * .06));
    if (c < 1e-5) { v[i] = 130; continue; }
    const banco = 9.81 * Math.tan(t.peralte[i]) * Math.sign(pk[i]) * .70;
    let vi = Math.min(130, Math.sqrt(Math.max(4, (p.lat + banco) / c)));
    for (let it = 0; it < 3; it++) {
      const rap = suave(16, 62, vi), aero = Math.min(5, vi * vi * .0011);
      const latMax = (m.agarre + aero) * m.giro * (VIVO + VIVO_DEPRISA * rap) * .98;
      vi = Math.min(130, Math.sqrt(Math.max(4, latMax * usoLat + banco) / c));
    }
    vi = Math.min(vi, 2 / c);
    if (c > .05) vi *= 1 - .03 * Math.min(1, (c - .05) / .05);
    v[i] = vi * sabe(i) * paso;
  }
  for (let w = 0; w < 2; w++) for (let i = n - 1; i >= 0; i--) {
    const s = v[(i + 1) % n], rap = suave(16, 62, s), aeroS = Math.min(5, s * s * .0011);
    const latMax = (m.agarre + aeroS) * m.giro * (VIVO + VIVO_DEPRISA * rap) * .98 * usoLat;
    const u = Math.min(.95, s * s * Math.abs(pk[i]) / Math.max(1, latMax));
    const reserva = Math.max(.28, (1 - fino) * (1 - .80 * u) + fino * Math.sqrt(Math.max(.12, 1 - .72 * u * u)));
    const cuesta = 9.81 * (t.pend?.[i] || 0) * .85, aire = resist * s * s * .85;
    const decel = Math.max(3, frBase * reserva + cuesta + aire);
    v[i] = Math.min(v[i], Math.sqrt(s * s + 2 * decel * t.paso));
  }
  // Misma física de conducción que el jugador (con optimización de suspensión por paso en fisica.js)
  Object.assign(p.mandos, { firme: false, directo: true, asistido: true, rival: true });
  return m;
}

// Lo mismo para un atajo: los recodos de entrada son de ocho metros de radio, y ahí manda lo que gira el coche, no lo que pone en la señal
const DENTRO = .83, RADIO = 3, CAE = 9.81;
function pasaje(p, A, t) {
  let v = p.pasajes?.get(A); if (v) return v; const n = A.n, lat = (p.lat || 15) * DENTRO, fr = p.fren || 11; v = new Float64Array(n);
  for (let i = 0; i < n; i++) { let k = 0; for (let j = -RADIO; j <= RADIO; j++) k += Math.abs(A.curva[acotar(i + j, 1, n - 2)]) / (2 * RADIO + 1); v[i] = Math.min(A.tierra ? 52 : 62, Math.sqrt(lat / Math.max(k, 1e-4))); }
  // Girando se frena menos, igual que en la pista: hay que llegar ya frenado. Y en el aire no se frena nada: antes de una rampa, como mucho lo que pide el sitio donde se cae
  const freno = () => { for (let i = n - 2; i >= 0; i--) { const s = v[i + 1], u = Math.min(1, s * s * Math.abs(A.curva[i]) / lat); v[i] = Math.min(v[i], Math.sqrt(s * s + 2 * fr * .7 * Math.max(.3, 1 - .7 * u) * A.paso)); } }; if (p.v && t) for (let i = A.sale; i < n; i++) v[i] = Math.min(v[i], p.v[indiceDe(t, A.sm[i])]); /* al salir manda la calle a la que se sale */ freno();
  if (A.alto) for (let w = 0; w < 3; w++) { for (let i = 1; i < n - 2; i++) { const cae = V => { const m = (A.y[i] - A.y[i - 1]) / A.paso; let j = i + 1; for (; j < n - 1; j++) { const x = (j - i) * A.paso; if (A.y[i] + m * x - CAE * x * x / (2 * V * V) <= A.y[j] + .05) break; } return j; }; let j = cae(v[i]); while ((j - i) * A.paso > 7 && v[i] > v[j] + .5 && v[i] > 8) { v[i] *= .96; j = cae(v[i]); } } freno(); }
  p.pasajes?.set(A, v); return v;
}

// ¿Se gana algo yendo por ahí? Hace la cuenta de los dos caminos con su coche, desde antes de la boca hasta después de la salida: hay atajos más cortos que salen más lentos
function rinde(p, A, t, m) {
  if (!p.v) return true; let q = p.rinden?.get(A); if (q !== undefined) return q; const tarda = L => { let v = 1e9, T = 0; for (let k = L.length - 1; k > 0; k--) L[k - 1][0] = Math.min(L[k - 1][0], Math.sqrt(L[k][0] ** 2 + 2 * p.fren * .6 * L[k - 1][1])); for (const [tope, d] of L) { v = Math.min(v, tope, m.punta * .92); T += d / v; const da = Math.min(m.traccion, m.potencia / Math.max(v, 5)) * (1 - (v / m.punta) ** 3); v = Math.sqrt(v * v + 2 * Math.max(0, da) * d); } return T; };
  const pista = (de, a) => { const L = []; for (let s = de; s < a; s += t.paso) L.push([p.v[indiceDe(t, s)], t.paso]); return L; }, sale = A.sm[A.n - 1] < A.de ? A.sm[A.n - 1] + t.largo : A.sm[A.n - 1], VA = pasaje(p, A, t);
  q = tarda([...pista(A.de - 140, A.de), ...Array.from(VA, v => [v * .97, A.paso]), ...pista(sale, sale + 140)]) < tarda(pista(A.de - 140, sale + 140)) - .15; (p.rinden ||= new Map()).set(A, q); return q;
}

// La manera de correr de cada jefe. Todos siguen la misma física: lo que cambia es qué hacen con ella.
// defiende: cuánto cierra la puerta. empuja: se echa encima de quien va a su lado. frena: deceleración con la que apura (8,5 es lo normal). fino: cuánto se aparta de la trazada. rebufo: cuánto busca la estela
// cuesta: turbo al subir. atajos: los coge todos. temple: no falla aunque le aprietes
export const FIRMAS = {
  yaiza: { cuesta: 1.05, defiende: .8, empuja: .5, rebufo: .6 },
  mateo: { cuesta: 1.05, defiende: .85, empuja: .65, rebufo: .6 },
  doramas: { defiende: 1, empuja: .8, temple: true },
  tino: { frena: 11.5, empuja: 1, defiende: .5 },
  nira: { fino: .35, rebufo: 1, defiende: 1, temple: true },
  ubay: { atajos: true, rebufo: .5, defiende: .6, empuja: .4, temple: true },
  arminda: { defiende: .9, empuja: .6, rebufo: .8, temple: true },
  bruno: { fino: .4, defiende: .95, empuja: .55, rebufo: .9, frena: 10.2, temple: true },
  polvo: { fino: .5, defiende: 1, empuja: .8, rebufo: 1, cuesta: 1.03, atajos: true, frena: 9.5, temple: true },
  vargas: { fino: .45, defiende: 1, empuja: .9, rebufo: 1, cuesta: 1.04, atajos: true, frena: 10.5, temple: true },
  maton: { defiende: .9, empuja: 1, rebufo: .4, temple: true }, // el guardaespaldas de un rival: no quiere ganar, quiere que no ganes tú
};
const NADIE = {};
// ¿Coge el próximo atajo? Lo decide una vez por vuelta, unos metros antes; quienes mejor conocen la isla lo aprovechan más.
const PROBAR = {};
function elegirAtajo(p, c, t, ventaja) {
  if (p.atajo && !c.via) { const r = lejos(t, c.s, p.atajo.sm[p.atajo.n - 1]); if (r > -4) { p.salida = { d: p.atajo.d1, desde: c.recorrido - 35 }; p.atajo = null; } else if (t.plano && lejos(t, c.s, p.atajo.de) > p.atajo.entra * p.atajo.paso + 16) p.atajo = null; } // se le ha pasado la entrada
  // Si llega pasado de velocidad o ya se ha dado contra la esquina, renuncia y sigue por la pista: insistir era embestir la pared una y otra vez
  if (p.atajo && !c.via) { const A = p.atajo, f = -lejos(t, c.s, A.de), vEnt = pasaje(p, A, t)[0]; if (f < 14 && f > 0 && c.vel > Math.sqrt((vEnt * 1.2) ** 2 + 24 * f) || f < 6 && (c.golpe > 2.5 || c.roce > .8)) p.atajo = null; }
  if (c.via) { p.atajo = c.via; return; } // mientras está dentro de uno, ese es el que sigue: el siguiente ya lo pensará al salir
  const q = Math.max(0, p.habil ?? 0);
  for (const a of t.atajos) {
    const falta = -lejos(t, c.s, a.de); if (falta < 70 || falta > 190) continue;
    const clave = a.indice + ':' + Math.floor((c.recorrido + falta) / t.largo); if (p.visto === clave) continue;
    p.visto = clave; const az = Math.sin((p.destreza * 7919 + a.indice * 31.7 + Math.floor(c.recorrido / t.largo) * 17.3) * 12.9898) * 43758.5453;
    const prob = p.v ? .10 + .42 * q + p.arrojo * .36 : .22 + p.arrojo * .55;
    p.atajo = p.noble && !p.siempre && ventaja > -6 ? null /* a solas, el atajo se guarda para cuando va perdiendo */ : (p.siempre ?? (p.firma?.atajos || p.noble && p.firma || q >= .90 ? true : undefined) ?? az - Math.floor(az) < prob) && rinde(p, a, t, c.modelo) ? a : null;
  }
}
const lejos = (t, s, s0) => { let q = (s - s0) % t.largo; if (q < -t.largo / 2) q += t.largo; else if (q > t.largo / 2) q -= t.largo; return q; }; // metros pasados desde s0

// --- Ver venir el golpe. Con quien va delante se calcula cuánto falta para tocarse y si, al llegar, seguirán en la misma línea.
// Si es así, se busca hueco por el lado que esté libre de verdad (pista, otros coches y trazada) y, si no lo hay, se frena a tiempo.
const ANCHO = 2.5, LARGO = 4.7, PREVE = 1.9; // metros entre centros para no tocarse, de lado y a lo largo, y segundos que se mira por delante
const deLado = (t, o) => -o.vx * t.tz[o.i] + o.vz * t.tx[o.i];
// Con alguien al costado: cuánto volante hace falta para no cerrarse sobre él, contando con lo deprisa que se acercan
function apartarse(p, c, coches, t) {
  let g = 0; const vd = deLado(t, c);
  for (const o of coches) {
    if (o === c || o.fuera || o.via !== c.via || c.via) continue; let ds = o.s - c.s; if (ds < -t.largo / 2) ds += t.largo; else if (ds > t.largo / 2) ds -= t.largo; if (Math.abs(ds) > 5.4) continue;
    const dd = o.d - c.d, l = Math.sign(dd) || 1; if (p.hace === 'empuja' && o.esJugador) continue;
    const queda = Math.abs(dd) - (c.modelo.semi + o.modelo.semi) - Math.max(0, (vd - deLado(t, o)) * l) * .55; if (queda < .7) g -= l * acotar((.7 - queda) * .34, 0, .38);
  }
  return acotar(g, -.42, .42);
}
const esquiva = { d: 0, prisa: 0 };
function preverGolpe(c, coches, t, D, i) {
  let peor = null, falta = PREVE; const vd = deLado(t, c);
  for (const o of coches) {
    if (o === c || o.fuera || o.via) continue; let ds = o.s - c.s; if (ds < -t.largo / 2) ds += t.largo; else if (ds > t.largo / 2) ds -= t.largo; if (ds < 1.5 || ds > 70) continue;
    const cierra = c.vF - (o.vx * t.tx[o.i] + o.vz * t.tz[o.i]); if (cierra < 1.5) continue; const T = Math.max(0, ds - LARGO) / cierra; if (T > falta) continue;
    const q = Math.min(T, .7); if (Math.abs(o.d - c.d + (deLado(t, o) - vd) * q) < ANCHO - .2 || Math.abs(o.d - c.d) < 1.7 && T < .8) { falta = T; peor = o; }
  }
  if (!peor) return null;
  const lim = t.ancho[i] / 2 - 1.7, od = peor.d + deLado(t, peor) * Math.min(falta, .8); let mejor = null, coste = Infinity;
  for (const l of [-1, 1]) {
    const d = od + l * (ANCHO + .55); let k = Math.abs(d - c.d) + Math.abs(d - D[i]) * .25; if (Math.abs(d) > lim) k += 6 + (Math.abs(d) - lim) * 8;
    for (const o of coches) if (o !== c && o !== peor && !o.fuera && !o.via) { let ds = o.s - c.s; if (ds < -t.largo / 2) ds += t.largo; else if (ds > t.largo / 2) ds -= t.largo; if (ds > -6 && ds < 16 && Math.abs(o.d - d) < ANCHO) k += 9; }
    if (k < coste) { coste = k; mejor = d; }
  }
  esquiva.d = acotar(mejor, -lim, lim); esquiva.prisa = 1 - falta / PREVE; esquiva.libre = coste < 6; esquiva.falta = falta; esquiva.o = peor; return esquiva;
}

// ventaja: metros que lleva sobre el jugador (negativo si va por detrás)
export function decidir(p, c, coches, t, linea, ventaja, dt) {
  const n = t.n, vel = Math.max(c.vel, 1), i = indiceDe(t, c.s), mojado = resbala(t), F = p.firma || NADIE;
  const D = p.d || linea.d, K = p.k || linea.curva, V = p.v || linea.v, q = Math.max(0, p.habil ?? 0); p.hace = '';
  let estela = null, dEstela = 26, acoso = null, dAcoso = 20, lado = null; // a quien le coge el rebufo, quien le viene encima y quien tiene al lado

  // Adelantamientos: si hay un coche lento delante, cambia de lado.
  let meta = 0, tope = Infinity, min = -Infinity, max = Infinity;
  for (const o of coches) {
    if (o === c || o.fuera) continue;
    // En el desvío, s mide el progreso equivalente, no la separación física.
    if (o.via !== c.via) continue;
    let ds = c.via ? o.sv - c.sv : o.s - c.s;
    if (ds < -t.largo / 2) ds += t.largo; else if (ds > t.largo / 2) ds -= t.largo;
    const dd = o.d - c.d; if (!c.via) { if (ds > 6 && ds < dEstela && Math.abs(dd) < 4.5 && o.vel > c.vel - 4) { dEstela = ds; estela = o; } if (!o.equipo === !!c.equipo && ds < -3.5 && -ds < dAcoso && o.vel > c.vel - 2) { dAcoso = -ds; acoso = o; } if (!o.equipo === !!c.equipo && Math.abs(ds) < 3.6 && Math.abs(dd) < 3.6 && Math.abs(dd) > 1.6) lado = o; }
    // Al lado: no se cierra sobre él. Justo delante: no lo embiste
    if (Math.abs(ds) < 5.6 && Math.abs(dd) > 1.2) { if (dd > 0) max = Math.min(max, o.d - 2.5); else min = Math.max(min, o.d + 2.5); }
    if (ds > 1.5 && Math.abs(dd) < 2.2 && ds < 6.1 + mojado + Math.max(0, c.vel - o.vel) * (p.v ? .42 + mojado * .18 : 1 + mojado * .32)) tope = Math.min(tope, Math.max(3.5, o.vel - (ds < 6 ? 1.5 : 0)));
    const alcance = p.v ? Math.min(7 + vel * .32, 7 + Math.max(0, c.vel - o.vel) * 1.5 + 3) : 7 + vel * .45;
    if (ds > -3.5 && ds < alcance && Math.abs(dd) < 2.7 && ((p.v ? o.vel < c.vel - .3 : o.vel < c.vel + 1.5) || ds < 6)) {
      const lim = t.ancho[i] / 2 - 2, derecha = lim - o.d, izquierda = o.d + lim;
      const l = Math.abs(dd) > .5 ? -Math.sign(dd) : (D[i] > o.d && derecha > 2.4) ? 1 : (D[i] < o.d && izquierda > 2.4) ? -1 : derecha > izquierda ? 1 : -1;
      const cabe = l > 0 ? derecha > 2.4 : izquierda > 2.4;
      meta += (cabe ? l : -l) * 2.9 * (1 - Math.max(0, ds) / (alcance + 2));
    }
  }
  const abierta = V[(i + Math.round(vel * 1.5 / t.paso)) % n] > vel * .98, lim = t.ancho[i] / 2 - 2.2;
  // Rebufo solo en rectas de verdad (sin romper la trazada en curvas rápidas): los mejores buscan la estela y salen al tenerlo a tiro
  const suelto = t.plano ? 1 : .35; // con muros a los dos lados se arriesga menos
  const sale = !!p.salida; // mientras se abre la parrilla, cada uno por su carril
  const tramoRecto = Math.abs(K[i]) < .0045 && Math.abs(K[(i + Math.round(vel * .55 / t.paso)) % n]) < .0065;
  const larga = abierta && tramoRecto && V[(i + Math.round(vel * 2.4 / t.paso)) % n] > vel * .94;
  if (!sale && estela && larga && dEstela > 9 && (dEstela > 14 || estela.vel >= c.vel - 2) && vel > 28) { const w = (F.rebufo ?? .2 + .4 * q + p.arrojo * .35) * .8 * suelto; meta += acotar(estela.d - D[i], -lim, lim) * w; }
  // Puerta: cierra el lado por el que le vienen, una vez en cada recta. No zigzaguea
  if (!sale && acoso && !lado && vel > 16) { const w = (F.defiende ?? p.arrojo * .45) * (p.puerta ?? 1) * suelto; if (p.cierra === undefined || c.recorrido > p.hasta) { p.cierra = Math.sign(acoso.d - c.d) || 1; p.hasta = c.recorrido + 140; if (w > .45 && Math.abs(acoso.d - c.d) > .8) p.hace = 'cierra'; } if (!meta && abierta) meta += p.cierra * /* en plena curva manda la trazada */ Math.min(1.9, Math.abs(acoso.d - c.d)) * w; }
  const empuja = F.empuja ?? (t.plano && lado?.esJugador && p.arrojo > .5 ? (p.arrojo - .3) * (p.puerta ?? 1) : 0); /* los más lanzados de cada banda también meten el codo, pero solo a ti */
  if (!sale && abierta && lado && empuja > .1 && vel > 14) { meta += Math.sign(lado.d - c.d) * 1.7 * empuja; if (lado.d > c.d) max = Infinity; else min = -Infinity; if (Math.abs(lado.d - c.d) < 2.6) p.hace = 'empuja'; }
  // Fallos: quien tiene poca experiencia o sin temple apura de más cuando le aprietan y se abre
  if (!F.temple && acoso && dAcoso < 9 && !(p.fallo > 0) && c.recorrido > (p.siguiente ?? 0)) {
    p.siguiente = c.recorrido + 260; const az = Math.sin((c.recorrido + p.destreza * 971) * 12.9898) * 43758.5453;
    const probFallo = p.v ? (1 - q) * .55 * (p.nervios ?? 1) : (1.02 - p.destreza) * 1.7 * (p.nervios ?? 1);
    if (az - Math.floor(az) < probFallo) p.fallo = 1.5;
  }
  if (p.fallo > 0) p.fallo -= dt;
  const E = !c.via && !sale ? preverGolpe(c, coches, t, D, i) : null; if (E) meta = E.d - D[i];
  elegirAtajo(p, c, t, ventaja); const A = p.atajo || c.via, falta = A ? -lejos(t, c.s, A.de) : 0;
  // Un novato conserva desvío de carril; un maestro clava su trazada óptima
  const holguraCarril = p.carril * .5 * (p.v ? 1 - .88 * q : 1) * (F.fino ?? 1);
  p.desvio += (meta + holguraCarril - p.desvio) * Math.min(1, (E ? (p.v ? 4.2 + 5.8 * E.prisa : 3.2 + 4.5 * E.prisa) : 2.6 + 1.4 * q) * dt);

  // Punto de persecución sobre la trazada propia
  // En la salida guarda su carril de parrilla y se acerca a la trazada poco a poco
  const S = p.salida, k = S ? acotar((c.recorrido - S.desde - 35) / 150, 0, 1) : 1, f = k * k * (3 - 2 * k); if (k >= 1) p.salida = null;
  const mira = p.v ? 5.4 + vel * (.37 - .14 * q) + 9 * (1 - f) : 7 + vel * .42 + 9 * (1 - f);
  const j = indiceDe(t, c.s + mira), mgBorde = p.v ? 1.85 + .40 * (1 - q) : 2.25, tI = Math.min(0, mgBorde - t.izq[j]), tD = Math.max(0, t.der[j] - mgBorde);
  let d = acotar((S ? S.d + (D[j] - S.d) * f : D[j]) + p.desvio * (S ? Math.max(f, Math.min(1, Math.abs(meta))) : 1), tI, tD);
  for (const G of p.grandes) if (!G.roto) { // no se acerca a una estructura en pie
    const libre = t.ancho[i] / 2 - 4; for (const [s, l] of [[G.s, G.lado], [G.ancla, G.ladoAncla]]) { const ds = -lejos(t, c.s, s); if (ds < -4 || ds > 50) continue; if (l >= 0) max = Math.min(max, libre); if (l <= 0) min = Math.max(min, -libre); }
  }
  if (p.dMeta !== undefined && !A) d = acotar(p.dMeta, tI, tD); // el compañero se coloca donde hace falta
  if (min <= max) d = acotar(acotar(d, min, max), tI, tD);
  let x = t.x[j] - t.tz[j] * d, z = t.z[j] + t.tx[j] * d, vAtajo = Infinity;
  if (A) { // en un atajo persigue su eje; antes de entrar se arrima a la boca
    if (!c.via && falta <= 0) { localizar(A, c.x, c.z, p.ia, PROBAR); p.ia = PROBAR.i; } else p.ia = c.via ? c.iv : -1;
    const VA = pasaje(p, A, t), u = c.via ? c.sv : falta > 0 ? -falta : PROBAR.s, qr = u + mira;
    if (qr >= 0) { const ka = indiceDe(A, qr), l = acotar(p.desvio * .4, -A.ancho[ka] / 2 + 1.7, A.ancho[ka] / 2 - 1.7); x = A.x[ka] - A.tz[ka] * l; z = A.z[ka] + A.tx[ka] * l; if (qr > A.largo) { x += A.tx[ka] * (qr - A.largo); z += A.tz[ka] * (qr - A.largo); } }
    else { const g = acotar(1 + qr / 110, 0, 1), dd = d + (A.d0 - d) * g * g * (3 - 2 * g); x = t.x[j] - t.tz[j] * dd; z = t.z[j] + t.tx[j] * dd; }
    vAtajo = u >= 0 ? VA[Math.min(A.n - 1, Math.round((u + vel * .24) / A.paso))] : Math.sqrt((VA[0] * .94) ** 2 + 2 * 8 * -u);
  }
  const error = -envolver(Math.atan2(x - c.x, z - c.z) - c.rumbo);
  let giro;
  if (p.v) {
    const kPrev = !A && !S ? K[(i + Math.round(vel * .11 / t.paso)) % n] : 0;
    const aero = Math.min(5, vel * vel * .0011), rap = suave(16, 62, vel);
    const limYaw = Math.min(vel * .40 / c.modelo.batalla, (c.modelo.agarre + aero) * c.modelo.giro * (VIVO + VIVO_DEPRISA * rap) * .98 / vel, 2.1);
    const ff = acotar(kPrev * vel / Math.max(.4, limYaw), -.88, .88) * (.20 * q);
    const gain = (2.10 + 1.00 * q) + vel * (.030 + .016 * q);
    giro = acotar(error * gain / Math.max(.74, c.adherencia) + ff, -1, 1);
  } else giro = acotar(error * (2.25 + vel * .035) / Math.max(.74, c.adherencia), -1, 1);

  // Ritmo: sin empujar por encima de lo que sabe hacer el piloto ni de lo que da el coche (salvo el aliado cuando acude a ayudarte)
  const goma = p.presa ? acotar(1 - Math.max(0, ventaja) / 2200, .95, 1) : p.elastico ? acotar(1 - Math.max(0, ventaja) / 900, .94, 1) : p.v ? 1 : acotar(1 - ventaja / 1500, .93, 1.07);
  // En mojado anticipa la frenada y deja margen para girar sin bloquear ruedas.
  const precaucion = 1 - .10 * mojado, subida = t.pend?.[i] > .025, falla = p.fallo > 0 ? 1 + .045 * suelto : 1;
  let ritmo;
  if (p.v) {
    const emp = p.empeno || 0, ajuste = emp < 0 ? 1 + emp * (p.dura?.relaja ?? .025) : 1 + emp * (p.dura?.empuja ?? 0);
    const topeRitmo = c.equipo ? 1.24 : 1;
    ritmo = Math.min(topeRitmo, goma * ajuste * (p.extra ?? 1)) * falla * precaucion;
  } else { // sin aprender su coche, como los pilotos de prueba: la trazada tal cual y su destreza
    const enlazada = !t.plano && Math.max(Math.abs(t.curva[i]), Math.abs(t.curva[(i + Math.round(vel * .5 / t.paso)) % n])) > .0045;
    const techo = t.plano || abierta && !enlazada || p.firma ? Infinity : (enlazada ? 1.004 : .998) * precaucion;
    ritmo = Math.min(techo, falla * p.destreza * (t.plano ? 1 : .988) * goma * (p.extra ?? 1) * precaucion);
  }
  const adelante = Math.round(vel * (p.v ? .19 - .09 * q + .12 * mojado : .21 + .12 * mojado) / t.paso);
  let vMeta = Math.min(A && falta < 0 ? 90 : V[(i + adelante) % n], vAtajo) * ritmo;
  if (!A && !p.v) {
    const cerca = (i + Math.round(vel * .68 / t.paso)) % n;
    vMeta = Math.min(vMeta, Math.sqrt((V[cerca] * ritmo) ** 2 + 2 * (F.frena ?? 8.5) * vel * .48));
  }
  if (!A && Math.abs(c.d - D[i]) > 3.5) vMeta *= Math.abs(t.curva[i]) > .012 ? .95 : .97;
  // Ese cerrada: en circuitos sin plano la pista cambia de mano rápido; novatos levantan algo más
  if (!A && !t.plano) { let a = 0, b = 0; for (let s = 0, hasta = Math.max(24, vel * 1.1); s < hasta; s += 8) { const kc = t.curva[(i + Math.round(s / t.paso)) % n]; if (kc > a) a = kc; if (kc < b) b = kc; } if (a > .0085 && b < -.0070) vMeta *= p.v ? ESE + (1 - ESE) * q * .6 : ESE; }
  // Si se está abriendo hacia el borde, levanta antes de tocarlo
  if (!A && !t.plano) { const abre = -c.vx * t.tz[i] + c.vz * t.tx[i], sitio = t.ancho[i] / 2 - 1.05 - c.d * Math.sign(abre); if (abre * Math.sign(abre) * .62 > sitio) vMeta *= abre * Math.sign(abre) * .40 > sitio ? .85 : .93; }
  // Tras un golpe, primero enderezar: a fondo y cruzado se acaba contra la pared
  const torcido = Math.abs(error); if (torcido > .3 && vel > 9 && (c.derrapando || Math.abs(c.angulo) > .17)) vMeta = Math.min(vMeta, Math.max(9, vel * (1.12 - torcido * .55)));
  if (E) { const dd = Math.abs(E.o.d - c.d), hueco = dd > ANCHO - .3; if (!hueco && (!E.libre || E.falta < (p.v && E.o.vF > 8 ? .38 : .75))) tope = Math.min(tope, Math.sqrt(Math.max(3, E.o.vF) ** 2 + 2 * 9 * Math.max(0, E.falta * (c.vel - E.o.vel) - .4))); }
  // En la ciudad la acera no para a nadie, pero la fachada sí: si va camino de ella, levanta
  if (t.plano && !A) { const abre = deLado(t, c), va = Math.sign(abre), sitio = (va > 0 ? t.der[i] : t.izq[i]) + .25 - c.d * va; if (Math.abs(abre) * .65 > sitio && Math.abs(abre) > 1.7) vMeta = Math.min(vMeta, vel * .82); }
  vMeta = Math.min(vMeta, tope, p.tope ?? Infinity);
  const exceso = c.vel - vMeta;
  const m = p.mandos;
  const giroObj = acotar(giro + (vel > 8 ? apartarse(p, c, coches, t) : 0), -1, 1);
  if (p.v) {
    // Manos al volante: un novato mueve el volante más lento; un maestro corrige al instante
    m.giro += (giroObj - m.giro) * Math.min(1, (10 + 26 * q) * dt);
    const deadFreno = 1.4 - 1.05 * q, rampaFreno = 4.8 - 2.9 * q, corteGiro = (.45 - .37 * q) * (m.giro ** 4);
    m.gas = exceso > deadFreno * .55 ? 0 : acotar((1 - exceso) * (.55 + 1.15 * q), 0, 1) * (1 - corteGiro) * (vel > 8 ? p.pisa : 1);
    m.freno = exceso > deadFreno ? acotar((exceso - deadFreno * .25) / rampaFreno, .18, 1 - (.36 - .24 * q) * (m.giro ** 4)) : 0;
  } else {
    m.giro = giroObj; m.gas = acotar((1 - exceso) * .55, 0, 1) * (1 - .45 * giro ** 4); m.freno = exceso > 1.5 ? acotar(exceso / 5, .15, 1 - .42 * giro ** 4) : 0;
  }
  m.mano = false;

  // Nitro solo en zonas rápidas y con el coche recto; los mejores lo sueltan al salir de la curva sin secar el depósito
  const recta = !A && V[(i + Math.round(vel * 2.2 / t.paso)) % n] > vel * 1.05;
  const pica = t.plano && ventaja < -4 && ventaja > -160 || subida && F.cuesta;
  if (p.v && !p.nitro) {
    let s = Infinity; const W = A ? pasaje(p, A, t) : V, b = A ? c.sv / A.paso : i, pa = A ? A.paso : t.paso, nt = 1.35 - .25 * q;
    for (let xr = .25; xr < nt; xr += .25) { const qr = Math.round(b + vel * xr / pa); s = Math.min(s, A ? W[Math.min(A.n - 1, qr)] : W[qr % n] * precaucion); }
    if (s > vel * (1.18 - .14 * q) && vel > 9 && Math.abs(m.giro) < .22 + .16 * q && (!A || c.via) && c.nitro > (pica ? .14 : .62 - .46 * q)) p.nitro = true;
  }
  if (!p.nitro && c.nitro > (pica ? .22 : .75 - p.arrojo * .4) && (recta || subida && F.cuesta && !A) && vel > (subida ? 14 : 25) && Math.abs(m.giro) < .25) { p.nitro = true; if (F.cuesta && subida) p.hace = 'turbo'; }
  if (p.nitro && (c.nitro < .06 || p.v && (vMeta < vel + .7 || m.freno > .05) || !p.v && !recta && !(subida && F.cuesta))) p.nitro = false;
  if (p.arranca && (p.corre = (p.corre || 0) + dt) < 4 && Math.abs(m.giro) < .35 && c.nitro > .1 && c.vel > 3) m.nitro = true; else m.nitro = p.nitro; // te han visto salir con turbo: hacen lo mismo

  // Donde se ha dado contra la pared, la próxima vez levanta antes
  if (p.v && !A && !c.via && c.golpe > 4 && vel > 6 && c.recorrido > (p.escarmienta ?? -1)) { p.escarmienta = c.recorrido + 60; const N = Math.round(46 / t.paso); for (let k = -N; k <= 4; k++) { const q = (i + k + n) % n; p.v[q] = Math.max(9, p.v[q] * (1 - .10 * (k > 0 ? 1 : 1 + k / N * .6))); } }
  if (p.v && c.via && c.golpe > 4 && c.recorrido > (p.escarmienta ?? -1)) { p.escarmienta = c.recorrido + 60; const W = pasaje(p, c.via, t); for (let k = Math.max(0, c.iv - 26); k <= Math.min(c.via.n - 1, c.iv + 2); k++) W[k] = Math.max(8, W[k] * .86); }

  // Atascado: parado, o moviéndose sin avanzar
  if (Math.abs(c.recorrido - (p.marca ?? -99)) > 9) { p.marca = c.recorrido; p.quieto = 0; } else p.quieto += dt;
  p.atasco = c.vel < 3 ? p.atasco + dt : 0; if (p.quieto > 4) { p.quieto = 0; p.atasco = 9; }
  return m;
}
