// Qué piezas lleva cada edificio y dónde: el aparejador de la ciudad. Lee el proyecto que deja `edificio` (ciudad.js) y coloca las piezas de kit.js.
// Los huecos los dibuja el material (fachadas.js): las medidas de aquí son las suyas. Si cambias unas, cambia las otras.
import { FACHADA as F } from './fachadas.js';
import { azar } from './ruido.js';

/** Módulo de cada tipo de fachada, en metros: ancho y alto de planta */
export const MODULO = [[1.5, 3.7], [3, 3.5], [3.2, 3.1], [5, 5], [5, 7], [2.9, 3], [1.8, 3.6], [8, 3]];
/** Cuántos huecos caben enteros en una pared: la fachada se ajusta a ellos y ninguno queda cortado en la esquina */
export const columnas = (ancho, tipo) => Math.max(1, Math.round(ancho / MODULO[tipo][0]));
/** La semilla tal como la lee el material */
export const semillaDe = codigo => 255 - Math.floor(255 * (1 - codigo));
/** Columnas con balcón y columnas ciegas. La misma cuenta está en fachadas.js */
export const conBalcon = (tipo, S, col, fila) => fila > 0 && (tipo === F.viviendas ? [col % 2 === 0, col % 3 === 1, true, false, false, col % 4 < 2][S % 6] : tipo === F.casa && [(col + S) % 3 === 0, false, col % 2 === 0, (col + S) % 4 === 1, false][S % 5]);
export const ciega = (tipo, S, col) => tipo === F.viviendas && S % 6 === 4 && col % 4 === 2;

const mez = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), CAL = [.74, .72, .66], PIEDRA = [.44, .41, .36], NEGRA = [.16, .15, .145], OSCURO = [.075, .078, .085];
const LONAS = [[.46, .055, .030], [.020, .14, .13], [.55, .27, .020], [.035, .075, .19], [.10, .030, .085], [.055, .14, .040]], POSTIGOS = [[.030, .12, .085], [.040, .10, .20], [.20, .060, .030], [.13, .070, .030], [.42, .40, .36]], FLORES = [[.60, .05, .10], [.62, .30, .03], [.55, .10, .35], [.66, .62, .56]];
const LOCAL = [[.030, .032, .036], [.10, .030, .024], [.020, .060, .055], [.16, .095, .045], [.028, .042, .080], [.30, .28, .25], [.055, .070, .040]];

/**
 * pon(pieza, x, y, z, giro, sx, sy, sz, tono, azar): apunta una pieza.
 * D: { b, y0, PB, tipo, S, tono, cuerpos: [{ hx, hz, v, h0, pl }], vuelos: [{ c0, n, f0, f1, sale }], techo, barrio, alto } — b centro y giro; v cuánto se retranquea el cuerpo; vuelos: columnas del cuerpo 0 que salen de la fachada
 * libre(n): si se ve el costado n (1 derecha, 3 izquierda)
 */
export function vestir(pon, D, libre = () => false) {
  const { b, y0, PB, tipo, S, tono, cuerpos, vuelos = [], barrio } = D, z = azar(Math.abs(Math.round(b.x * 7.3 + b.z * 131.7)) + 5), [MX, MY] = MODULO[tipo], pobre = barrio === 'darsena' || barrio === 'hangares', c0 = b.c, s0 = b.s;
  const noble = tipo === F.casa || tipo === F.viviendas, piedra = barrio === 'picon' ? NEGRA : PIEDRA, remate = noble ? z() < .5 ? CAL : mez(tono, z() < .5 ? CAL : piedra, .6) : mez(tono, [.5, .5, .5], .4), estilo = Math.floor(z() * 3), flor = FLORES[Math.floor(z() * 4)], hoja = POSTIGOS[Math.floor(z() * 5)];
  // Marco de una pared: u a lo ancho desde su centro, h cota, v lo que sale
  const pared = (n, hx, hz, v0) => { const lado = n % 2, W = lado ? hz * 2 : hx * 2, a = b.giro + [0, Math.PI / 2, Math.PI, -Math.PI / 2][n], q = (u, v) => n === 0 ? [u, hz + v + v0] : n === 1 ? [hx + v, v0 - u] : n === 2 ? [-u, v0 - hz - v] : [-hx - v, v0 + u]; return { W, g: a, P: (u, h, v) => { const [x, y] = q(u, v); return [b.x + x * c0 + y * s0, h, b.z - x * s0 + y * c0]; } }; };
  const poner = (w, k, u, h, v, sx, sy, sz, t, giro = 0) => { const p = w.P(u, h, v); pon(k, p[0], p[1], p[2], w.g + giro, sx, sy, sz, t, z()); };

  cuerpos.forEach((C, ic) => { for (const n of [0, 1, 3]) {
    if (n && !libre(n)) continue; const w = pared(n, C.hx, C.hz, C.v || 0), N = columnas(w.W, tipo), m = w.W / N, sx = m / MX, alto = C.pl * MY, fin = C.h0 + alto, tope = Math.min(C.pl, Math.ceil((26 - (C.h0 - y0)) / MY)), U = c => (c + .5) * m - w.W / 2;
    const sale = (c, f) => { if (n || ic) return 0; for (const q of vuelos) if (c >= q.c0 && c < q.c0 + q.n && f >= q.f0 && f < q.f1) return q.sale; return 0; };
    if (noble) {
      const casa = tipo === F.casa, hw = (casa ? .46 : .60) * m, hh = (casa ? .52 : .54) * MY, hy = (casa ? .28 : .30) * MY, bw = (casa ? .52 : .66) * m, bh = (casa ? .78 : .82) * MY, by = .02 * MY, clase = estilo === 0 ? 'marco' : estilo === 1 ? 'marcoB' : casa ? 'marco' : 'cajon', canario = casa && (barrio === 'riscos' || barrio === 'brezal') && S % 3 !== 1, puerta = !PB && !ic && !n ? S % N : -1, tipoB = canario ? 'balconC' : casa || S % 2 ? 'balcon' : 'balconB', conPostigo = casa ? z() < .55 : z() < .16;
      for (let f = 0; f < tope; f++) for (let c = 0; c < N; c++) {
        const u = U(c), h = C.h0 + f * MY, v = sale(c, f); if (ciega(tipo, S, c)) continue; if (f === 0 && c === puerta) { poner(w, 'portal', u, y0, 0, 1, 1, 1, remate); continue; }
        if (conBalcon(tipo, S, c, f)) { // la puerta al balcón llega hasta el suelo
          poner(w, clase === 'cajon' ? 'cajon' : 'marco', u, h + by, v, bw, bh, 1, remate); if (n && f > 3) continue; const k = tipoB === 'balconC' ? (f === 1 || (c + f) % 2 ? 'balconC' : 'balcon') : tipoB; poner(w, k, u, h + .02, v, Math.min(1.08, m * .94 / 2.6), 1, 1, k === 'balconB' ? mez(tono, CAL, .5) : remate); if (k === 'balcon') poner(w, 'balconL', u, h + .02, v, Math.min(1.08, m * .94 / 2.6), 1, 1, remate);
          const q = z(); if (q < .30 && k !== 'balconC') poner(w, 'macetas', u + (z() - .5) * .6, h + .55, v + (k === 'balconB' ? 1.1 : .92), .8, 1, 1, flor); else if (q < .42) poner(w, 'aire', u + m * .40, h + 1.9, v, 1, 1, 1, tono); continue;
        }
        poner(w, clase, u, h + hy, v, hw, hh, 1, remate); const q = z(); if (conPostigo) poner(w, 'postigos', u, h + hy, v, hw, hh, 1, hoja);
        if (q < .17) poner(w, 'macetas', u, h + hy - .06, v + .10, hw / 1.5, 1, 1, flor); else if (q < .30 && !conPostigo && f) poner(w, 'aire', u + m * .43, h + .2, v, 1, 1, 1, tono); else if (q < .37 && f && casa) poner(w, 'tendedero', u, h + hy - 1.0, v, Math.min(1, hw / 1.7), 1, 1, tono); else if (q < .41 && f) poner(w, 'parabolica', u + m * .42, h + 1.5, v, 1, 1, 1, tono);
      }
      if (!PB && !ic) poner(w, 'zocalo', 0, y0 - .02, 0, w.W + .06, 1, 1, piedra);
      if (casa && S % 7 < 4) for (let f = 0; f < tope; f++) { poner(w, 'sillares', -w.W / 2, C.h0 + f * MY, 0, 1, 1, 1, piedra); poner(w, 'sillaresD', w.W / 2, C.h0 + f * MY, 0, 1, 1, 1, piedra); } else if (!casa) for (const l of [-1, 1]) poner(w, 'pilastra', l * (w.W / 2 - .29), C.h0, 0, 1, alto - .2, 1, mez(tono, remate, .45));
      for (let f = PB || ic ? 0 : 1; f < Math.min(tope, 6); f += casa ? 2 : S % 3 ? 3 : 1) if (f || PB) poner(w, 'imposta', 0, C.h0 + f * MY - .14, 0, w.W + .10, 1, 1, remate);
      if (D.techo === 'tejas') poner(w, 'alero', 0, fin - .02, 0, w.W + .5, 1, 1, remate); else { poner(w, 'cornisa', 0, fin - .30, 0, w.W + .16, 1, 1, remate); if (estilo) for (let k = 0, t = Math.max(1, Math.round(w.W / 3)); k < t; k++) poner(w, 'dentellon', ((k + .5) / t - .5) * w.W, fin - .30, 0, w.W / t / 3, 1, 1, remate); }
      for (const l of z() < .5 ? [-1] : [1]) for (let k = 0; k * 3 < Math.min(alto, 24); k++) if (!n) poner(w, 'bajante', l * (w.W / 2 - (casa ? .62 : .66)), C.h0 + k * 3, 0, 1, Math.min(1, (alto - k * 3) / 3), 1, tono);
    } else if (tipo === F.cristal) { // muro cortina: montantes de abajo arriba y un paño entre plantas
      const metal = mez(tono, OSCURO, .55); for (let c = 0; c <= N; c++) poner(w, 'montante', c * m - w.W / 2, C.h0, 0, c % 4 ? 1 : 1.7, alto, c % 4 ? .8 : 1.5, metal); for (let f = 0; f < Math.min(C.pl, 12); f++) poner(w, 'chapa', 0, C.h0 + f * MY, 0, w.W, .20 * MY, .07, mez(tono, OSCURO, .25)); poner(w, 'bloque', 0, fin - .35, 0, w.W + .5, .95, .42, remate);
    } else if (tipo === F.bandas) { // oficinas: vuelos corridos y parteluces
      for (let f = 0; f < Math.min(C.pl, 12); f++) { poner(w, 'repisa', 0, C.h0 + (f + .34) * MY - .20, 0, w.W + .2, 1, 1.15, remate); poner(w, 'repisa', 0, C.h0 + (f + .90) * MY, 0, w.W + .2, .6, 2.1, remate); } if (S % 2) for (let c = 0; c <= N; c++) poner(w, 'chapa', Math.min(w.W / 2 - .06, Math.max(-w.W / 2 + .06, c * m - w.W / 2)), C.h0, 0, .12, alto, .34, mez(tono, OSCURO, .6)); poner(w, 'cornisa', 0, fin - .25, 0, w.W + .2, 1.6, .8, remate);
    } else if (tipo === F.lamas) { for (let c = 0; c < N; c++) poner(w, 'lama', (c + .15) * m - w.W / 2, C.h0, 0, .30 * m, alto, c % 5 ? .42 : .70, mez(tono, CAL, .15)); poner(w, 'bloque', 0, fin - .3, 0, w.W + .3, 1.0, .85, remate); poner(w, 'bloque', 0, C.h0 - .1, 0, w.W + .2, .45, .62, remate); if (C.pl > 6) poner(w, 'bloque', 0, C.h0 + Math.round(C.pl / 2) * MY - .3, 0, w.W + .2, .5, .72, remate);
    } else if (tipo === F.nave) { const abierta = Math.floor(z() * N); for (let c = 0; c <= N; c++) poner(w, 'pilar', Math.min(w.W / 2 - .3, Math.max(-w.W / 2 + .3, c * m - w.W / 2)), C.h0, 0, 1, alto, 1, mez(tono, OSCURO, .35)); for (let c = 0; c < N; c++) { if (!ic) { if (c === abierta || z() < .45) poner(w, 'cierre', U(c), y0, 0, Math.min(1.05, m / 4.7), 1, 1, z() < .5 ? [.30, .31, .32] : LONAS[Math.floor(z() * 6)]); else if (z() < .5) poner(w, 'aire', U(c), y0 + 2.6, 0, 1.5, 1.5, 1.3, tono); } for (let f = 0; f < C.pl; f++) poner(w, 'cajon', U(c), C.h0 + (f + .70) * MY, 0, .72 * m, .16 * MY, 1, remate); } poner(w, 'bloque', 0, fin - .4, 0, w.W + .24, .8, .18, mez(tono, OSCURO, .3)); poner(w, 'bloque', 0, C.h0 + 4.35, 0, w.W, .28, .12, mez(tono, OSCURO, .45));
    } else { for (let f = 0; f < C.pl; f++) { poner(w, 'repisa', 0, C.h0 + f * MY - .1, 0, w.W + .2, 1.7, 1, remate); for (let k = 0, t = Math.round(w.W / 3); k < t; k++) poner(w, 'baranda', ((k + .5) / t - .5) * w.W, C.h0 + f * MY + .2, .1, w.W / t / 3, 1, 1, tono); } for (let c = 0; c <= N; c++) poner(w, 'bloque', Math.min(w.W / 2 - .2, Math.max(-w.W / 2 + .2, c * m - w.W / 2)), C.h0, 0, .4, alto, .3, remate); }
    // Bajos comerciales: un escaparate por módulo y, en uno, la entrada del edificio
    if (PB && !ic) {
      const T = columnas(w.W, F.tienda), t = w.W / T, color = LOCAL[Math.floor(z() * 7)], en = T > 1 && !n ? S % T : -1; for (let k = 0; k < T; k++) { const u = (k + .5) * t - w.W / 2; if (k === en) { poner(w, 'bloque', u, y0, 0, t, PB, .10, mez(tono, noble ? piedra : OSCURO, .5)); poner(w, noble ? 'portal' : 'portalB', u, y0, .10, 1, 1, 1, remate); continue; } poner(w, 'escaparate', u, y0, 0, t / 5, 1, 1, z() < .6 ? color : LOCAL[Math.floor(z() * 7)]); if (!n && z() < .48) poner(w, 'toldo', u, y0 + .02, .05, t / 5, 1, 1, LONAS[Math.floor(z() * 6)]); } poner(w, 'imposta', 0, y0 + PB - .16, 0, w.W + .12, 1.4, 2.2, remate);
    }
    // En cuesta, la casa se apoya en un muro de piedra, y a la puerta se sube por una escalera pegada a la pared
    const suelo = (u, v = .5) => { const p = w.P(u, 0, v); return D.suelo(p[0], p[2]); }, tapado = []; if (D.suelo && !ic && tipo !== F.nave && tipo !== F.garaje) {
      const lo = Math.min(...[-.5, -.25, 0, .25, .5].map(k => suelo(k * w.W))), cae = y0 - lo, obra = noble ? piedra : mez(tono, [.42, .41, .39], .7), pieza = (k, u, h, v, sx = 1, sy = 1, sz = 1, t = obra) => { const p = w.P(u, h, v); pon(k, p[0], p[1], p[2], w.g, sx, sy, sz, t, .5); };
      if (cae > .3) { pieza('muro', 0, lo - .25, .04, w.W + .12, cae + .25, .06); pieza('bloque', 0, y0 - .13, .04, w.W + .16, .15, .13); }
      if (!n) { // varias puertas seguidas comparten el andén, con una sola escalera en la punta que esté más arriba
        const T = PB ? columnas(w.W, F.tienda) : N, t = w.W / T, en = PB ? T > 1 ? S % T : -1 : -2, L = (PB ? Array.from({ length: T }, (_, k) => (k + .5) * t - w.W / 2 + (k === en ? 0 : 1.085 * t / 5)) : noble ? [U(S % N)] : [0]).filter(u => y0 - suelo(u, .9) > .2);
        if (L.length) {
          const a = L[0], c = L.at(-1), q = Math.max(1, Math.round((c - a) / 1.84) + (c > a ? 1 : 0)), an = (c - a + 1.84) / q; for (let k = 0; k < q; k++) pieza('rellano', a - .92 + (k + .5) * an, y0, .10, an / 1.84);
          const punta = s => s > 0 ? c : a, largo = s => { let j = 0; while (j < 5 && y0 - j * .68 > suelo(punta(s) + s * (.92 + j * 1.2), .9) + .06) j++; return j; }, cabe = s => Math.abs(punta(s) + s * (.92 + largo(s) * 1.2)) < w.W / 2 + .3, sube = suelo(c + 1.5) > suelo(a - 1.5) ? 1 : -1, s = cabe(sube) ? sube : cabe(-sube) ? -sube : 0, j = s ? largo(s) : 0;
          for (let k = 0; k < j; k++) pieza(s > 0 ? 'peldanosD' : 'peldanosI', punta(s) + s * k * 1.2, y0 - k * .68, .10); tapado.push([Math.min(a - 1, a + Math.min(0, s) * (.92 + j * 1.2)) - .4, Math.max(c + 1, c + Math.max(0, s) * (.92 + j * 1.2)) + .4]);
        }
      }
      if (cae > 1.2) for (let k = 0, t = Math.round(w.W / 3.2); k < t; k++) { const u = ((k + .5) / t - .5) * w.W; if (y0 - suelo(u) > 1.05 && !tapado.some(([a, c]) => u + .6 > a && u - .6 < c)) pieza('tragaluz', u, y0 - .52, .10); }
    }
    if (n || ic) continue; // lo que sigue, solo en la fachada principal
    if (D.suelo) { // a pie de acera, pegado a la pared: terrazas, macetones, bancos, contadores, cubos y cajas
      const q = azar(S * 31 + Math.abs(Math.round(b.x * 3 + b.z * 5))), T = PB ? columnas(w.W, F.tienda) : Math.max(1, Math.round(w.W / 5)), t = w.W / T, e = t / 5, en = PB ? T > 1 ? S % T : -1 : -2, rico = !pobre && barrio !== 'picon', aPie = (k, u, v, g = 0, c = tono) => { const p = w.P(u, 0, v); pon(k, p[0], D.suelo(p[0], p[2]), p[2], w.g + g, 1, 1, 1, c, q()); }, lona = () => LONAS[Math.floor(q() * 6)], fl = () => FLORES[Math.floor(q() * 4)], puerta = tipo === F.casa || tipo === F.viviendas ? ((S % N) + .5) * m - w.W / 2 : 1e9;
      for (let k = 0; k < T; k++) { const u = (k + .5) * t - w.W / 2, z1 = q(), z2 = q(); if (tapado.some(([a, c]) => u + 2.4 > a && u - 2.4 < c)) continue; // ahí hay una escalera
        if (PB && k === en) { if (z1 < .6) for (const l of [-1, 1]) aPie('maceton', u + l * 1.95 * e, .16, 0, fl()); continue; }
        if (PB) { // delante de la luna, sin tapar la puerta
          if (z1 < (rico ? .24 : .08)) { const c = lona(); aPie('veladores', u - 1.35 * e, .18, 0, c); if (z2 < .5) aPie('tablon', u + 2.0 * e, .10, .2); } else if (z1 < .34) aPie('cajas', u - 1.2 * e, .16, 0, [[.55, .20, .02], [.20, .30, .04], [.50, .06, .03], [.52, .40, .05]][Math.floor(z2 * 4)]); else if (z1 < .50 && rico) aPie('maceton', u - 2.3 * e, .16, 0, fl()); else if (z1 < .58) aPie('tablon', u + 2.0 * e, .15, .15); else if (z1 < .66) aPie(z2 < .5 ? 'banco' : 'horquillas', u - .9 * e, .14); continue; }
        if (Math.abs(u - puerta) < 2.2) { if (z1 < .5 && rico) aPie('maceton', puerta + 1.75, .16, 0, fl()); continue; }
        if (tipo === F.nave || tipo === F.garaje) { if (z1 < .22) aPie('armario', u + t * .36, .05); else if (z1 < .42) aPie('cubos', u + t * .38, .12); continue; }
        if (z1 < .16) aPie('armario', u + t * .3, .03); else if (z1 < (rico ? .34 : .20)) aPie('banco', u, .16); else if (z1 < (rico ? .52 : .28)) aPie('maceton', u + t * .3, .14, 0, fl()); else if (z1 < .64) aPie('cubos', u + t * .2, .12); else if (z1 < .70 && rico) aPie('horquillas', u, .14); }
    }
    if (pobre && (tipo === F.viviendas || tipo === F.nave) && C.pl > 2 && S % 2 && !vuelos.length) { const c = (S >> 1) % N; for (let f = 1; f < Math.min(C.pl, 6); f++) poner(w, 'escala', Math.max(-w.W / 2 + 2.4, Math.min(w.W / 2 - 2.4, U(c))), C.h0 + f * MY, .02, 1, MY / 3.5, 1, tono); }
  } });

  // Azotea: junto al borde, que es lo que se ve desde la calle
  const C = cuerpos.at(-1), h = C.h0 + C.pl * MY, w = pared(0, C.hx, C.hz, C.v || 0); if (D.cubierta) { if (D.techo === 'tejas' && z() < .7) { const p = w.P((z() - .5) * C.hx, h + .4, -C.hz * (.5 + z() * .3)); pon('chimenea', p[0], p[1], p[2], w.g, 1, 1.5, 1, mez(tono, CAL, .4), z()); } return; }
  const sitio = (k, e = 1) => { const p = w.P((z() - .5) * C.hx * 1.3, h + .02, -(1.6 + z() * Math.max(.5, C.hz * 1.1))); pon(k, p[0], p[1], p[2], w.g + (z() < .5 ? 0 : Math.PI / 2), e, e, e, mez(tono, [.5, .5, .5], .4), z()); };
  if (C.pl * MY + C.h0 - y0 < 34) { if (noble || z() < .4) sitio('caseton', .9); if (z() < (noble ? .45 : .9)) sitio('clima'); if (!noble && z() < .6) sitio('clima'); if (noble) { sitio('antenas'); if (z() < .4) sitio('placas'); } if ((barrio === 'darsena' || barrio === 'picon' || barrio === 'torres') && z() < .34) sitio('deposito', 1.1); if (D.atico) for (let k = 0, t = Math.max(1, Math.round(cuerpos[0].hx * 2 / 3)); k < t; k++) { const q = pared(0, cuerpos[0].hx, cuerpos[0].hz, 0), y = cuerpos[0].h0 + cuerpos[0].pl * MY; poner(q, 'baranda', ((k + .5) / t - .5) * q.W, y + .55, -.12, q.W / t / 3, .7, 1, tono); } }
}
