// Pilotos rivales: siguen la trazada con los mismos mandos y la misma física que el jugador.
import { indiceDe, localizar, valor } from './trazado.js';
import { humedad } from './firme.js';

const ESE = .96; // lo que se levanta el pie en una ese cerrada
const acotar = (v, a, b) => Math.min(b, Math.max(a, v));
const envolver = a => Math.atan2(Math.sin(a), Math.cos(a));

export const crearPiloto = (destreza, carril = 0, arrojo = .5) =>
  ({ destreza, carril, arrojo, desvio: carril, salida: null, atajo: null, ia: -1, visto: '', grandes: [], atasco: 0, nitro: false, mandos: { gas: 0, freno: 0, giro: 0, mano: false, nitro: false, firme: true } });

// La manera de correr de cada jefe. Todos siguen la misma física: lo que cambia es qué hacen con ella.
// defiende: cuánto cierra la puerta. empuja: se echa encima de quien va a su lado. frena: deceleración con la que apura (8,5 es lo normal). fino: cuánto se aparta de la trazada. rebufo: cuánto busca la estela
// cuesta: turbo al subir. atajos: los coge todos. recta: lo que aprieta en las rectas. temple: no falla aunque le aprietes
export const FIRMAS = {
  yaiza: { cuesta: 1.05, defiende: .8, empuja: .5, rebufo: .6 }, doramas: { defiende: 1, empuja: .8, temple: true }, tino: { frena: 11.5, empuja: 1, defiende: .5 }, nira: { fino: .35, rebufo: 1, defiende: 1, temple: true },
  ubay: { atajos: true, rebufo: .5, defiende: .6, empuja: .4, temple: true }, arminda: { recta: 1.045, defiende: .9, empuja: .6, rebufo: .8, temple: true }, polvo: { fino: .5, recta: 1.02, defiende: 1, empuja: .8, rebufo: 1, cuesta: 1.03, atajos: true, frena: 9.5, temple: true },
  maton: { defiende: .9, empuja: 1, rebufo: .4, temple: true }, // el guardaespaldas de un teniente: no quiere ganar, quiere que no ganes tú
};
const NADIE = {};
// ¿Coge el próximo atajo? Lo decide una vez por vuelta, unos metros antes; los más lanzados lo hacen más a menudo.
const PROBAR = {};
function elegirAtajo(p, c, t, ventaja) {
  if (p.atajo && !c.via) { const r = lejos(t, c.s, p.atajo.sm[p.atajo.n - 1]); if (r > -4) { p.salida = { d: p.atajo.d1, desde: c.recorrido - 35 }; p.atajo = null; } else if (t.plano && lejos(t, c.s, p.atajo.de) > p.atajo.entra * p.atajo.paso + 16) p.atajo = null; } // se le ha pasado la entrada
  // Si llega pasado de velocidad o ya se ha dado contra la esquina, renuncia y sigue por la pista: insistir era embestir la pared una y otra vez
  if (p.atajo && !c.via) { const A = p.atajo, f = -lejos(t, c.s, A.de); if (f < 14 && f > 0 && c.vel > Math.sqrt((A.v[0] * 1.3) ** 2 + 24 * f) || f < 6 && (c.golpe > 2.5 || c.roce > .8)) p.atajo = null; }
  if (c.via) { p.atajo = c.via; return; } // mientras está dentro de uno, ese es el que sigue: el siguiente ya lo pensará al salir
  for (const a of t.atajos) {
    const falta = -lejos(t, c.s, a.de); if (falta < 70 || falta > 190) continue;
    const clave = a.indice + ':' + Math.floor((c.recorrido + falta) / t.largo); if (p.visto === clave) continue;
    p.visto = clave; const az = Math.sin((p.destreza * 7919 + a.indice * 31.7 + Math.floor(c.recorrido / t.largo) * 17.3) * 12.9898) * 43758.5453;
    p.atajo = p.noble && !p.siempre && ventaja > -6 ? null /* a solas, el atajo se guarda para cuando va perdiendo */ : (p.siempre ?? (p.firma?.atajos ? true : undefined) ?? az - Math.floor(az) < .16 + p.arrojo * .5) ? a : null;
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
function preverGolpe(c, coches, t, linea, i) {
  let peor = null, falta = PREVE; const vd = deLado(t, c);
  for (const o of coches) {
    if (o === c || o.fuera || o.via) continue; let ds = o.s - c.s; if (ds < -t.largo / 2) ds += t.largo; else if (ds > t.largo / 2) ds -= t.largo; if (ds < 1.5 || ds > 70) continue;
    const cierra = c.vF - (o.vx * t.tx[o.i] + o.vz * t.tz[o.i]); if (cierra < 1.5) continue; const T = Math.max(0, ds - LARGO) / cierra; if (T > falta) continue;
    const q = Math.min(T, .7); if (Math.abs(o.d - c.d + (deLado(t, o) - vd) * q) < ANCHO - .2 || Math.abs(o.d - c.d) < 1.7 && T < .8) { falta = T; peor = o; }
  }
  if (!peor) return null;
  const lim = t.ancho[i] / 2 - 1.7, od = peor.d + deLado(t, peor) * Math.min(falta, .8); let mejor = null, coste = Infinity;
  for (const l of [-1, 1]) {
    const d = od + l * (ANCHO + .35); let k = Math.abs(d - c.d) + Math.abs(d - linea.d[i]) * .25; if (Math.abs(d) > lim) k += 6 + (Math.abs(d) - lim) * 8;
    for (const o of coches) if (o !== c && o !== peor && !o.fuera && !o.via) { let ds = o.s - c.s; if (ds < -t.largo / 2) ds += t.largo; else if (ds > t.largo / 2) ds -= t.largo; if (ds > -6 && ds < 16 && Math.abs(o.d - d) < ANCHO) k += 9; }
    if (k < coste) { coste = k; mejor = d; }
  }
  esquiva.d = acotar(mejor, -lim, lim); esquiva.prisa = 1 - falta / PREVE; esquiva.libre = coste < 6; esquiva.falta = falta; esquiva.o = peor; return esquiva;
}

// ventaja: metros que lleva sobre el jugador (negativo si va por detrás)
export function decidir(p, c, coches, t, linea, ventaja, dt) {
  const n = t.n, vel = Math.max(c.vel, 1), i = indiceDe(t, c.s), mojado = humedad(t), F = p.firma || NADIE; p.hace = '';
  let estela = null, dEstela = 32, acoso = null, dAcoso = 20, lado = null; // a quien le coge el rebufo, quien le viene encima y quien tiene al lado

  // Adelantamientos: si hay un coche lento delante, cambia de lado.
  let meta = 0, tope = Infinity, min = -Infinity, max = Infinity;
  for (const o of coches) {
    if (o === c || o.fuera) continue;
    // En el desvío, s mide el progreso equivalente, no la separación física.
    if (o.via !== c.via) continue;
    let ds = c.via ? o.sv - c.sv : o.s - c.s;
    if (ds < -t.largo / 2) ds += t.largo; else if (ds > t.largo / 2) ds -= t.largo;
    const dd = o.d - c.d; if (!c.via) { if (ds > 6 && ds < dEstela && Math.abs(dd) < 5 && o.vel > c.vel - 4) { dEstela = ds; estela = o; } if (!o.equipo === !!c.equipo && ds < -3.5 && -ds < dAcoso && o.vel > c.vel - 2) { dAcoso = -ds; acoso = o; } if (!o.equipo === !!c.equipo && Math.abs(ds) < 3.6 && Math.abs(dd) < 3.6 && Math.abs(dd) > 1.6) lado = o; }
    // Al lado: no se cierra sobre él. Justo delante: no lo embiste
    if (Math.abs(ds) < 5.6 && Math.abs(dd) > 1.2) { if (dd > 0) max = Math.min(max, o.d - 2.5); else min = Math.max(min, o.d + 2.5); }
    if (ds > 1.5 && Math.abs(dd) < 2.2 && ds < 6.1 + mojado + Math.max(0, c.vel - o.vel) * (1 + mojado * .32)) tope = Math.min(tope, Math.max(3.5, o.vel - (ds < 6 ? 1.5 : 0)));
    if (ds > -3.5 && ds < 7 + vel * .45 && Math.abs(dd) < 2.7 && (o.vel < c.vel + 1.5 || ds < 6)) {
      const lim = t.ancho[i] / 2 - 2, derecha = lim - o.d, izquierda = o.d + lim;
      const lado = Math.abs(dd) > .5 ? -Math.sign(dd) : derecha > izquierda ? 1 : -1;
      const cabe = lado > 0 ? derecha > 2.4 : izquierda > 2.4;
      meta += (cabe ? lado : -lado) * 2.9 * (1 - Math.max(0, ds) / (9 + vel * .5));
    }
  }
  const abierta = linea.v[(i + Math.round(vel * 1.5 / t.paso)) % n] > vel * .98, lim = t.ancho[i] / 2 - 2.2;
  // Rebufo en las rectas: se mete en la estela de quien lleva delante y no sale hasta tenerlo a tiro
  const suelto = t.plano ? 1 : .35; // con muros a los dos lados se arriesga menos
  const sale = !!p.salida; // mientras se abre la parrilla, cada uno por su carril
  const larga = abierta && linea.v[(i + Math.round(vel * 2.6 / t.paso)) % n] > vel * .94; if (!sale && estela && larga && dEstela > 9 && vel > 24) { const q = (F.rebufo ?? .25 + p.arrojo * .5) * .8 * suelto; meta += acotar(estela.d - linea.d[i], -lim, lim) * q; }
  // Puerta: cierra el lado por el que le vienen, una vez en cada recta. No zigzaguea
  if (!sale && acoso && !lado && vel > 16) { const q = (F.defiende ?? p.arrojo * .45) * (p.puerta ?? 1) * suelto; if (p.cierra === undefined || c.recorrido > p.hasta) { p.cierra = Math.sign(acoso.d - c.d) || 1; p.hasta = c.recorrido + 140; if (q > .45 && Math.abs(acoso.d - c.d) > .8) p.hace = 'cierra'; } if (!meta && abierta) meta += p.cierra * /* en plena curva manda la trazada */ Math.min(1.9, Math.abs(acoso.d - c.d)) * q; }
  const empuja = F.empuja ?? (t.plano && lado?.esJugador && p.arrojo > .5 ? (p.arrojo - .3) * (p.puerta ?? 1) : 0); /* los más lanzados de cada banda también meten el codo, pero solo a ti */
  if (!sale && lado && empuja > .1 && vel > 14) { meta += Math.sign(lado.d - c.d) * 1.7 * empuja; if (lado.d > c.d) max = Infinity; else min = -Infinity; if (Math.abs(lado.d - c.d) < 2.6) p.hace = 'empuja'; }
  // Fallos: quien no tiene temple apura de más cuando le aprietan, y se abre
  if (!F.temple && acoso && dAcoso < 9 && !(p.fallo > 0) && c.recorrido > (p.siguiente ?? 0)) { p.siguiente = c.recorrido + 260; const az = Math.sin((c.recorrido + p.destreza * 971) * 12.9898) * 43758.5453; if (az - Math.floor(az) < (1.02 - p.destreza) * 1.7 * (p.nervios ?? 1)) p.fallo = 1.5; } if (p.fallo > 0) p.fallo -= dt;
  const E = !c.via && !sale ? preverGolpe(c, coches, t, linea, i) : null; if (E) meta = E.d - linea.d[i];
  elegirAtajo(p, c, t, ventaja); const A = p.atajo || c.via, falta = A ? -lejos(t, c.s, A.de) : 0;
  p.desvio += (meta + p.carril * .5 * (F.fino ?? 1) - p.desvio) * Math.min(1, (E ? 3.2 + 4.5 * E.prisa : 2.6) * dt);

  // Punto de persecución sobre la trazada
  // En la salida guarda su carril de parrilla y se acerca a la trazada poco a poco
  const S = p.salida, k = S ? acotar((c.recorrido - S.desde - 35) / 150, 0, 1) : 1, f = k * k * (3 - 2 * k); if (k >= 1) p.salida = null;
  const mira = 7 + vel * .42 + 9 * (1 - f), j = indiceDe(t, c.s + mira), tI = Math.min(0, 2.25 - t.izq[j]), tD = Math.max(0, t.der[j] - 2.25);
  let d = acotar((S ? S.d + (linea.d[j] - S.d) * f : linea.d[j]) + p.desvio * (S ? Math.max(f, Math.min(1, Math.abs(meta))) : 1), tI, tD);
  for (const G of p.grandes) if (!G.roto) { // no se acerca a una estructura en pie
    const libre = t.ancho[i] / 2 - 4; for (const [s, l] of [[G.s, G.lado], [G.ancla, G.ladoAncla]]) { const ds = -lejos(t, c.s, s); if (ds < -4 || ds > 50) continue; if (l >= 0) max = Math.min(max, libre); if (l <= 0) min = Math.max(min, -libre); }
  }
  if (p.dMeta !== undefined && !A) d = acotar(p.dMeta, tI, tD); // el compañero se coloca donde hace falta
  if (min <= max) d = acotar(acotar(d, min, max), tI, tD);
  let x = t.x[j] - t.tz[j] * d, z = t.z[j] + t.tx[j] * d, vAtajo = Infinity;
  if (A) { // en un atajo persigue su eje; antes de entrar se arrima a la boca
    if (!c.via && falta <= 0) { localizar(A, c.x, c.z, p.ia, PROBAR); p.ia = PROBAR.i; } else p.ia = c.via ? c.iv : -1;
    const u = c.via ? c.sv : falta > 0 ? -falta : PROBAR.s, q = u + mira;
    if (q >= 0) { const k = indiceDe(A, q), l = acotar(p.desvio * .4, -A.ancho[k] / 2 + 1.7, A.ancho[k] / 2 - 1.7); x = A.x[k] - A.tz[k] * l; z = A.z[k] + A.tx[k] * l; if (q > A.largo) { x += A.tx[k] * (q - A.largo); z += A.tz[k] * (q - A.largo); } }
    else { const g = acotar(1 + q / 110, 0, 1), dd = d + (A.d0 - d) * g * g * (3 - 2 * g); x = t.x[j] - t.tz[j] * dd; z = t.z[j] + t.tx[j] * dd; }
    vAtajo = u >= 0 ? A.v[indiceDe(A, u + vel * .16)] * .91 : Math.sqrt((A.v[0] * .91) ** 2 + 2 * 9 * -u);
  }
  const error = -envolver(Math.atan2(x - c.x, z - c.z) - c.rumbo);
  const giro = acotar(error * (2.25 + vel * .035) / Math.max(.74, c.adherencia), -1, 1);

  // Ritmo: destreza propia más una goma suave respecto al jugador
  const goma = p.presa ? acotar(1.005 - ventaja / 1800, .955, 1.01) : p.elastico ? acotar(1 - ventaja / 520, .84 + .06 * p.elastico, 1.04 + .06 * p.elastico) : acotar(1 - ventaja / 1500, p.dura?.espera ?? .93, p.dura?.vuela ?? 1.07); // en un duelo nadie se escapa del todo; en una caza, quien huye mira atrás
  // En mojado anticipa la frenada y deja un margen para girar sin bloquear ruedas.
  const precaucion = 1 - .11 * mojado;
  const enlazada = !t.plano && Math.max(Math.abs(t.curva[i]), Math.abs(t.curva[(i + Math.round(vel * .5 / t.paso)) % n])) > .0045; // curva rápida: parece recta por la velocidad, pero ya va al límite
  const techo = t.plano || abierta && !enlazada || p.firma ? Infinity : (enlazada ? 1.004 : .998) * precaucion * (1 + (p.acoso ?? 0) * .24); // en una curva entre muros, por mucha prisa que lleve, no pasa de lo que agarra
  const subida = t.pend?.[i] > .025, ritmo = Math.min(techo, (subida && F.cuesta || 1) * (abierta && F.recta || 1) * (p.fallo > 0 ? 1 + .045 * suelto : 1) * p.destreza * (t.plano ? 1 : .988) * (p.dura?.k ?? 1) * goma * (p.extra ?? 1) * (1 + (p.acoso ?? 0) * .28) * (p.brega ?? 1) * precaucion);
  const adelante = Math.round((vel * (.21 + .12 * mojado)) / t.paso);
  let vMeta = Math.min((A && falta < 0 ? 90 : linea.v[(i + adelante) % n]), vAtajo) * ritmo;
  if (!A) {
    // Mira además la curva siguiente: la velocidad en el vértice no debe
    // depender de que el coche pueda frenar y girar al máximo a la vez.
    const cerca = (i + Math.round(vel * .68 / t.paso)) % n;
    vMeta = Math.min(vMeta, Math.sqrt((linea.v[cerca] * ritmo) ** 2 + 2 * (F.frena ?? 8.5) * vel * .48));
  }
  if (!A && Math.abs(c.d - linea.d[i]) > 3.5) vMeta *= .97;
  // Ese cerrada: la pista cambia de mano en pocos metros y no da tiempo a cruzarla de borde a borde tan deprisa como dice la trazada
  if (!A && !t.plano) { let a = 0, b = 0; for (let s = 0, hasta = Math.max(24, vel * 1.1); s < hasta; s += 8) { const k = t.curva[(i + Math.round(s / t.paso)) % n]; if (k > a) a = k; if (k < b) b = k; } if (a > .0085 && b < -.0070) vMeta *= ESE; }
  // Si se está abriendo hacia el borde, levanta antes de tocarlo
  if (!A && !t.plano) { const abre = -c.vx * t.tz[i] + c.vz * t.tx[i], sitio = t.ancho[i] / 2 - 1.1 - c.d * Math.sign(abre); if (abre * Math.sign(abre) * .7 > sitio) vMeta *= abre * Math.sign(abre) * .45 > sitio ? .86 : .93; }
  // Tras un golpe, primero enderezar: a fondo y cruzado se acaba contra la pared
  const torcido = Math.abs(error); if (torcido > .3 && vel > 9 && (c.derrapando || Math.abs(c.angulo) > .17)) vMeta = Math.min(vMeta, Math.max(9, vel * (1.12 - torcido * .55)));
  if (E) { const dd = Math.abs(E.o.d - c.d), hueco = dd > ANCHO - .3; if (!hueco && (!E.libre || E.falta < .75)) tope = Math.min(tope, Math.sqrt(Math.max(3, E.o.vF) ** 2 + 2 * 9 * Math.max(0, E.falta * (c.vel - E.o.vel) - .4))); }
  // En la ciudad la acera no para a nadie, pero la fachada sí: si va camino de ella, levanta
  if (t.plano && !A) { const abre = deLado(t, c), va = Math.sign(abre), sitio = t.ancho[i] / 2 + .4 - c.d * va; if (Math.abs(abre) * .75 > sitio && Math.abs(abre) > 1.5) vMeta = Math.min(vMeta, vel * .82); }
  vMeta = Math.min(vMeta, tope);
  const exceso = c.vel - vMeta;
  const m = p.mandos;
  m.giro = acotar(giro + (vel > 8 ? apartarse(p, c, coches, t) : 0), -1, 1); m.gas = acotar((1 - exceso) * .55, 0, 1) * (1 - .45 * giro ** 4); m.freno = exceso > 1.5 ? acotar(exceso / 5, .15, 1 - .42 * giro ** 4) : 0; m.mano = false;

  // Nitro solo en zonas rápidas y con el coche recto
  const recta = !A && linea.v[(i + Math.round(vel * 2.2 / t.paso)) % n] > vel * 1.05;
  const pica = t.plano && ventaja < -4 && ventaja > -60 || subida && F.cuesta; // si te tiene a tiro, no se guarda nada
  if (!p.nitro && c.nitro > (pica ? .22 : .75 - p.arrojo * .4) && (recta || subida && F.cuesta && !A) && vel > (subida ? 14 : 25) && Math.abs(giro) < .25) { p.nitro = true; if (F.cuesta && subida || F.recta && ventaja < 40) p.hace = 'turbo'; }
  if (p.nitro && (c.nitro < .06 || !recta && !(subida && F.cuesta))) p.nitro = false;
  if (p.arranca && (p.corre = (p.corre || 0) + dt) < 4 && Math.abs(giro) < .35 && c.nitro > .1 && c.vel > 3) m.nitro = true; else m.nitro = p.nitro; // te han visto salir con turbo: hacen lo mismo

  // Atascado: parado, o moviéndose sin avanzar
  if (Math.abs(c.recorrido - (p.marca ?? -99)) > 9) { p.marca = c.recorrido; p.quieto = 0; } else p.quieto += dt;
  p.atasco = c.vel < 3 ? p.atasco + dt : 0; if (p.quieto > 4) { p.quieto = 0; p.atasco = 9; }
  return m;
}
