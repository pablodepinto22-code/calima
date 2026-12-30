// Ciudad Circuito: lo que rodea a sus pistas. Gradas, boxes, torre de control, torres de luz, pasarelas y la verja de las seis llaves. Todo inventado.
// `montarAutodromo` decide los sitios y es puro cálculo; `vestirAutodromo` los dibuja. Las cajas macizas y lo que se ve salen de las mismas fichas.
import { azar } from './ruido.js';
import { hipo } from './hipo.js';

export const ESCAPE = 9; // metros entre el borde de la pista y el muro cuando se corre
const TRAS = ESCAPE + 3, hip = hipo;
// Gradas: cerca de dónde van, metros de largo y filas. Se arriman por fuera al tramo de pista más cercano
const GRADAS = [[3080, -540, 170, 13], [3300, -540, 120, 13], [3480, -545, 80, 9], [3745, -930, 110, 11], [3340, -1100, 100, 9], [2700, -960, 80, 9], [3080, -780, 60, 8], [2690, -620, 70, 8], [2950, -365, 120, 10], [2900, -30, 130, 10], [3225, -190, 70, 9], [3735, -230, 60, 9], [3440, -190, 60, 8], [3770, -20, 90, 10], [3390, 95, 80, 9]];
// Pasarelas con rótulo: cerca de dónde cruzan
const PASARELAS = [[3250, -500], [3480, -1050], [2850, -72], [3560, -388], [2660, -200]];

/** plano: lo que ya hay montado. Guarda las cajas macizas y devuelve las fichas para dibujar */
export function montarAutodromo(P, A, { caja, guardar }) {
  const V = A.calles.filter(c => c.zona === 'circuito'), pistas = V.filter(c => !['dique', 'boxes'].includes(c.via)), macizos = [];
  const cerca = (x, z, L = pistas) => { let m = Infinity, q = null; for (const c of L) for (let k = 1; k < c.P.length - 1; k++) { const d = hip(c.P[k][0] - x, c.P[k][1] - z); if (d < m) { m = d; q = { c, s: c.acum[k], d }; } } return q; };
  const libre = (x, z, m) => { const q = cerca(x, z, V); return !q || q.d - q.c.w / 2 > m; }, solida = b => { macizos.push(b); guardar(b); return b; };
  const gradas = []; for (const [x, z, largo, filas] of GRADAS) {
    const { c, s } = cerca(x, z), p = P.puntoCalle(c, s), l = -(x - p.x) * p.tz + (z - p.z) * p.tx > 0 ? 1 : -1, fondo = filas * .92 + 1.6, d = c.w / 2 + TRAS + 1 + fondo / 2;
    // Se parte en módulos que siguen la curva; el que pisaría otra pista no se pone
    const n = Math.max(1, Math.round(largo / 19)); for (let k = 0; k < n; k++) { const e = s + (k - (n - 1) / 2) * 20; if (e < 12 || e > c.largo - 12) continue; const o = P.puntoCalle(c, e, l * d), g = Math.atan2(-l * -o.tz, -l * o.tx); /* mira a la pista */ if (![[-9, 0], [9, 0], [0, fondo / 2], [0, -fondo / 2]].every(([u, v]) => { const x = o.x + u * o.tx + v * l * -o.tz, z = o.z + u * o.tz + v * l * o.tx; return libre(x, z, 8) && P.en(x, z) === 4; }) || gradas.some(q => hip(q.x - o.x, q.z - o.z) < 17)) continue; gradas.push({ x: o.x, z: o.z, g, w: 19.4, fondo, filas, k: gradas.length }); solida({ ...caja(o.x, o.z, g, 19.4, fondo), marca: true, fuera: true, m: -1 }); }
  }
  // Boxes, a la derecha de la recta de salida, y la torre de control en su punta
  const recta = V.find(c => c.id === 'r-salitre0'), boxes = []; for (let k = 0; k < 11; k++) { const o = P.puntoCalle(recta, 100 + k * 18, recta.w / 2 + 34); boxes.push({ x: o.x, z: o.z, g: o.rumbo + Math.PI / 2, w: 18, fondo: 13, k }); solida({ ...caja(o.x, o.z, o.rumbo + Math.PI / 2, 18.1, 13), marca: true, fuera: true, m: -1 }); }
  const t = P.puntoCalle(recta, 322, recta.w / 2 + 34), torre = { x: t.x, z: t.z, g: t.rumbo }; solida({ ...caja(t.x, t.z, t.rumbo, 9, 9), marca: true, fuera: true, m: -1 });
  // Torres de luz, a un lado y a otro
  const mastiles = []; for (const c of pistas) for (let s = 38, k = 0; s < c.largo - 20; s += 66, k++) for (const l of k % 2 ? [1, -1] : [-1, 1]) { const o = P.puntoCalle(c, s, l * (c.w / 2 + TRAS)); if (P.en(o.x, o.z) !== 4 || !libre(o.x, o.z, TRAS - .8) || macizos.some(b => hip(b.x - o.x, b.z - o.z) < hip(b.hx, b.hz) + 2)) continue; mastiles.push({ x: o.x, z: o.z, tx: -l * -o.tz, tz: -l * o.tx, lejos: c.w / 2 + TRAS }); solida({ ...caja(o.x, o.z, 0, .6, .6), marca: true, fuera: true, m: -1 }); break; }
  const pasarelas = PASARELAS.map(([x, z], k) => { const { c, s } = cerca(x, z, V), o = P.puntoCalle(c, s), w = c.w / 2 + (c.via === 'boxes' ? 4 : TRAS + 1); for (const l of [-1, 1]) solida({ ...caja(o.x - o.tz * l * w, o.z + o.tx * l * w, o.rumbo, 1.6, 3), marca: true, fuera: true, m: -1 }); return { x: o.x, z: o.z, g: o.rumbo, tx: o.tx, tz: o.tz, w, k }; });
  // La verja corta el dique de agua a agua. Sus dos hojas son lo único que se quita del medio
  const dique = V.find(c => c.via === 'dique'), sV = dique.largo - 96, q = P.puntoCalle(dique, sV), verja = { x: q.x, z: q.z, g: q.rumbo, tx: q.tx, tz: q.tz, w: dique.w / 2 + .6, hojas: [] };
  for (const l of [-1, 1]) { verja.hojas.push({ ...caja(q.x - q.tz * l * verja.w / 2, q.z + q.tx * l * verja.w / 2, q.rumbo, verja.w, 1.1), verja: true, fuera: true, m: -1 }); guardar(verja.hojas.at(-1)); solida({ ...caja(q.x - q.tz * l * (verja.w + 21), q.z + q.tx * l * (verja.w + 21), q.rumbo, 42, 2.4), marca: true, fuera: true, m: -1 }); }
  /** Con todas las llaves, las hojas dejan de estorbar */
  verja.abrir = si => { verja.abierta = si; for (const h of verja.hojas) h.suelto = si; }; verja.abrir(false);
  return { gradas, boxes, torre, mastiles, pasarelas, verja, macizos, pistas };
}

const por = (c, k) => [c[0] * k, c[1] * k, c[2] * k, c[3] || 0], HORMIGON = [.36, .35, .33], ACERO = [.42, .43, .45, .75], NEGRO = [.035, .036, .04, .4], BLANCO = [.66, .65, .62], ROJO = [.55, .045, .03], AZUL = [.03, .17, .26], CRISTAL = [.05, .07, .09, .85], FRIA = [.86, .94, 1], CALIDA = [1, .82, .55];

/** Dibuja todo lo anterior y pinta los pianos y las escapatorias. Devuelve cómo está la verja */
export function vestirAutodromo(plano, { trozo, luzDe, halo, letrero }) {
  const Z = plano.autodromo, Y = (x, z) => plano.altura(x, z), r = azar(4411), marco = (o, y = Y(o.x, o.z)) => { const c = Math.cos(o.g), s = Math.sin(o.g); return (u, h, v) => [o.x + u * c + v * s, y + h, o.z - u * s + v * c]; }, S = o => trozo(o.x, o.z).gen;
  const ASIENTO = [[.05, .22, .32], [.58, .56, .52], [.52, .06, .04]];

  // Pianos rojos y blancos por dentro y por fuera de cada curva, y escapatoria pintada por fuera
  for (const c of Z.pistas) {
    const a = c.corte[0] + 1, b = c.largo - c.corte[1] - 1, D = 2.4, n = Math.floor((b - a) / D), G = Array.from({ length: n + 1 }, (_, i) => plano.puntoCalle(c, a + i * D)), giro = i => { const p = G[Math.max(0, i - 4)], q = G[Math.min(n, i + 4)]; return Math.asin(Math.max(-1, Math.min(1, p.tx * q.tz - p.tz * q.tx))) / (Math.min(n, i + 4) - Math.max(0, i - 4)) / D; }, W = c.w / 2;
    for (let i = 0; i < n; i++) {
      const k = giro(i); if (Math.abs(k) < 1 / 140) continue; const p = G[i], q = G[i + 1], M = trozo(p.x, p.z).gen, fuera = -Math.sign(k), en = (o, d, h) => { const x = o.x - o.tz * d, z = o.z + o.tx * d; return [x, Y(x, z) + h, z]; }, tira = (l, d0, h0, d1, h1, col) => { const A = en(p, l * d0, h0), B = en(q, l * d0, h0), C = en(q, l * d1, h1), E = en(p, l * d1, h1); if (l > 0) M.cara(A, E, C, B, col); else M.cara(A, B, C, E, col); };
      for (const l of [-1, 1]) { const col = i % 2 ? ROJO : BLANCO; tira(l, W - .1, .02, W + .55, .075, col); tira(l, W + .55, .075, W + 1.15, .03, col); }
      if (Math.abs(k) > 1 / 95) { const col = Math.floor(i / 3) % 2 ? AZUL : [.30, .31, .31]; tira(fuera, W + 1.15, .03, W + 4.2, .035, [.085, .087, .09]); tira(fuera, W + 4.2, .035, W + 7.4, .035, col); }
    }
  }

  // Quien mira: piernas, torso, cabeza y pelo. De vez en cuando, alguien de pie o con los brazos en alto
  const PIEL = [[.42, .25, .17], [.30, .16, .10], [.15, .08, .05], [.48, .31, .23]], PELO = [[.02, .016, .014], [.07, .04, .02], [.20, .13, .06], [.16, .16, .17]];
  const persona = (M, Q, u, h, v, g) => { const t = .04 + r() ** 2 * .30, ropa = [t * (.6 + r()), t * (.6 + r() * .7), t * (.6 + r())], piel = PIEL[Math.floor(r() * 4)], pie = r() < .22, y = h + (pie ? .42 : .02), giro = g + (r() - .5) * .7; M.caja(...Q(u, h - (pie ? .3 : .02), v + (pie ? 0 : .2)), .34, pie ? .74 : .15, pie ? .22 : .44, giro, [.03, .035, .05]); M.caja(...Q(u, y, v), .37, .34, .23, giro, por(ropa, .8)); M.caja(...Q(u, y + .32, v), .44, .20, .24, giro, ropa); M.caja(...Q(u, y + .55, v + .015), .165, .20, .185, giro, piel); M.caja(...Q(u, y + .67, v - .02), .19, .115, .20, giro, PELO[Math.floor(r() * 4)]);
    if (r() < .16) for (const l of [-1, 1]) M.caja(...Q(u + l * .27, y + .42, v + .05), .085, .50, .10, giro, ropa); };

  // Gradas: escalones, asientos de color, gente en sombra y una cubierta con sus tirantes
  for (const o of Z.gradas) {
    const M = S(o), y = Math.max(...[[-9, 0], [9, 0], [0, 0], [-9, o.fondo / 2], [9, o.fondo / 2]].map(([u, v]) => { const p = marco(o)(u, 0, v); return Y(p[0], p[2]); })), Q = marco(o, y), H = o.w / 2 - .2, F = o.fondo / 2, alto = f => 1.3 + f * .46, col = ASIENTO[(o.k * 2) % 3], otro = ASIENTO[(o.k * 2 + 1) % 3];
    M.cara(Q(-H, -2, F), Q(H, -2, F), Q(H, alto(0), F), Q(-H, alto(0), F), por(HORMIGON, .9));
    for (let f = 0; f < o.filas; f++) { const v = F - .3 - f * .92, h = alto(f); M.cara(Q(-H, h, v), Q(H, h, v), Q(H, h, v - .92), Q(-H, h, v - .92), por(HORMIGON, .7)); M.cara(Q(-H, h, v - .92), Q(H, h, v - .92), Q(H, h + .46, v - .92), Q(-H, h + .46, v - .92), por(HORMIGON, .55));
      for (let q = 0; q < 3; q++) { const u = (q - 1) * (H * 2 / 3), w = H * 2 / 3 - 1.1; M.caja(...Q(u, h, v - .62), w, .40, .44, o.g, (f + q) % 5 === 2 ? otro : col); for (let j = 0; j < 5; j++) if (r() < .5) persona(M, Q, u + (j - 2 + (r() - .5) * .7) * (w - .6) / 5, h + .38, v - .6, o.g); } }
    const alta = alto(o.filas) + 3.3; for (const u of [-H, 0, H]) { M.tubo(Q(u, -2, -F), Q(u, alta + 1.7, -F), .17, .14, 6, ACERO); M.tubo(Q(u, alta + 1.6, -F), Q(u, alta + .25, F * .55), .08, .08, 4, ACERO); }
    M.cara(Q(-H - .3, -2, -F - .02), Q(-H - .3, alta, -F - .02), Q(H + .3, alta, -F - .02), Q(H + .3, -2, -F - .02), por(AZUL, .8)); M.cara(Q(-H, -2, -F), Q(-H, -2, F), Q(-H, alto(0), F), Q(-H, alto(o.filas), -F), por(HORMIGON, .6)); M.cara(Q(H, -2, F), Q(H, -2, -F), Q(H, alto(o.filas), -F), Q(H, alto(0), F), por(HORMIGON, .6));
    M.cara(Q(-H - .4, alta + .7, -F - .4), Q(-H - .4, alta - .1, F * .7), Q(H + .4, alta - .1, F * .7), Q(H + .4, alta + .7, -F - .4), BLANCO); M.cara(Q(-H - .4, alta - .3, F * .7), Q(-H - .4, alta + .5, -F - .4), Q(H + .4, alta + .5, -F - .4), Q(H + .4, alta - .3, F * .7), por(HORMIGON, .6)); M.cara(Q(-H - .4, alta - .3, F * .7), Q(H + .4, alta - .3, F * .7), Q(H + .4, alta - .1, F * .7), Q(-H - .4, alta - .1, F * .7), [0, 0, 0], { emi: [1.4, 2.4, 2.8] });
    luzDe(...Q(0, alta - 1, 0), CALIDA, 260, 22); if (o.filas > 9) { const u = letrero.h((o.k * 5 + 3) % 12), N = trozo(o.x, o.z).neo; N.cara(Q(-H + 1, .05, F + .06), Q(H - 1, .05, F + .06), Q(H - 1, 1.25, F + .06), Q(-H + 1, 1.25, F + .06), [.22, 0, .4], { uv: u }); }
  }

  // Boxes: persianas numeradas abajo, palcos de cristal arriba y visera con luz
  for (const o of Z.boxes) {
    const M = S(o), Q = marco(o), H = o.w / 2, F = o.fondo / 2; M.caja(...Q(0, -2, 0), o.w, 6.6, o.fondo, o.g, BLANCO); M.caja(...Q(0, 4.6, -.9), o.w, 4, o.fondo - 1.8, o.g, por(HORMIGON, .8)); M.caja(...Q(0, 8.6, .9), o.w, .45, o.fondo + 3.2, o.g, BLANCO, { base: true }); M.caja(...Q(0, 8.42, F + 2.3), o.w - .3, .12, .2, o.g, [0, 0, 0], { emi: FRIA.map(v => v * 7), base: true });
    for (let k = 0; k < 3; k++) { const u = (k - 1) * 5.9, abierto = (o.k * 3 + k) % 4 === 1; M.cara(Q(u - 2.4, 0, F + .03), Q(u + 2.4, 0, F + .03), Q(u + 2.4, 3.5, F + .03), Q(u - 2.4, 3.5, F + .03), abierto ? [.30, .26, .20] : por(ACERO, .55), abierto ? { emi: [.9, .74, .5] } : {}); M.caja(...Q(u, 3.55, F + .1), 4.8, .5, .12, o.g, k % 2 ? AZUL : ROJO); if (abierto) luzDe(...Q(u, 2.4, F + 2), CALIDA, 150, 16); }
    M.cara(Q(-H + .2, 5.1, F - 1.76), Q(H - .2, 5.1, F - 1.76), Q(H - .2, 8.1, F - 1.76), Q(-H + .2, 8.1, F - 1.76), CRISTAL, { emi: o.k % 3 ? [.42, .34, .20] : null }); M.tubo(Q(-H, 5.7, F - .1), Q(H, 5.7, F - .1), .05, .05, 4, ACERO); M.tubo(Q(-H, 5.2, F - .1), Q(H, 5.2, F - .1), .04, .04, 4, ACERO); for (const u of [-H + .3, 0]) M.tubo(Q(u, 4.6, F - .1), Q(u, 8.6, F + 1.6), .09, .09, 5, ACERO);
    for (let q = 0; q < 4; q++) if ((o.k + q) % 3) M.cara(Q(H - 2 - q * 4.4, .8, -F - .03), Q(H - 4.6 - q * 4.4, .8, -F - .03), Q(H - 4.6 - q * 4.4, 3.2, -F - .03), Q(H - 2 - q * 4.4, 3.2, -F - .03), CRISTAL, { emi: q % 2 ? [.5, .4, .24] : null }); luzDe(...Q(0, 7.6, F + 2.5), FRIA, 420, 26);
  }
  { // Torre de control: fuste estrecho y una cabina acristalada que se ve desde toda la pista
    const o = Z.torre, M = S(o), Q = marco(o), y = Q(0, 0, 0)[1]; M.caja(...Q(0, -2, 0), 8.6, 26, 8.6, o.g, BLANCO); for (const l of [-1, 1]) for (const [u, v] of [[l * 4.34, 0], [0, l * 4.34]]) M.caja(...Q(u, 1, v), u ? .1 : 1.6, 21, u ? 1.6 : .1, o.g, CRISTAL, { emi: [.10, .34, .44] }); M.tubo([o.x, y + 24, o.z], [o.x, y + 25.4, o.z], 4.4, 8, 16, HORMIGON); M.tubo([o.x, y + 25.4, o.z], [o.x, y + 29, o.z], 7.6, 8.3, 16, [.02, .03, .04, .8], [.34, .50, .52]); M.tubo([o.x, y + 29, o.z], [o.x, y + 29.8, o.z], 8.9, 8.6, 16, BLANCO); M.tubo([o.x, y + 29.8, o.z], [o.x, y + 29.85, o.z], 8.6, .1, 16, BLANCO); M.tubo([o.x, y + 29.8, o.z], [o.x, y + 41, o.z], .22, .06, 6, ROJO); halo(o.x, y + 41, o.z, 6, [1, .08, .04], 1.4); halo(o.x, y + 27, o.z, 24, [.5, .8, 1], .22); luzDe(o.x, y + 23, o.z, FRIA, 700, 40);
    const N = trozo(o.x, o.z).neo, u = letrero.v(4); for (const l of [-1, 1]) { const a = Q(-1.35, 3, l * 4.44), b = Q(1.35, 3, l * 4.44), p = l > 0 ? a : b, q = l > 0 ? b : a; N.cara(p, q, [q[0], q[1] + 18, q[2]], [p[0], p[1] + 18, p[2]], [.34, 0, .4], { uv: u }); } }
  // Torres de luz
  for (const o of Z.mastiles) { const M = S(o), y = Y(o.x, o.z), g = Math.atan2(o.tx, o.tz), h = 21; M.tubo([o.x, y - 1, o.z], [o.x, y + h, o.z], .30, .16, 7, ACERO); M.caja(o.x, y - .3, o.z, 1.1, 1, 1.1, g, por(HORMIGON, .8)); const c = Math.cos(g), s = Math.sin(g); for (const f of [0, 1]) { M.caja(o.x + s * .3, y + h - 1.3 + f * 1.1, o.z + c * .3, 3.6, .8, .28, g, NEGRO, { base: true }); for (let k = 0; k < 4; k++) M.caja(o.x + s * .47 + c * (k - 1.5) * .86, y + h - 1.18 + f * 1.1, o.z + c * .47 - s * (k - 1.5) * .86, .66, .56, .06, g, [0, 0, 0], { emi: FRIA.map(v => v * 13), base: true }); } halo(o.x + s * .9, y + h - .3, o.z + c * .9, 9, FRIA, .75); luzDe(o.x + s * o.lejos * .8, y + 11, o.z + c * o.lejos * .8, FRIA, 2100, 52); }
  // Pasarelas de lado a lado, con el nombre de la ciudad por las dos caras
  for (const o of Z.pasarelas) { const M = S(o), Q = marco(o), h = 7, w = o.w; for (const l of [-1, 1]) { M.caja(...Q(l * w, -1.5, 0), 1.6, h + 4.4, 3, o.g, BLANCO); M.caja(...Q(l * w, 1, 0), 1.7, .5, 3.1, o.g, ROJO, { base: true }); } M.caja(...Q(0, h, 0), w * 2, 2.6, 2.6, o.g, NEGRO, { base: true }); M.caja(...Q(0, h - .1, 1.4), w * 2, .1, .12, o.g, [0, 0, 0], { emi: [.8, 5, 5.6], base: true }); M.caja(...Q(0, h - .1, -1.4), w * 2, .1, .12, o.g, [0, 0, 0], { emi: [.8, 5, 5.6], base: true });
    const N = trozo(o.x, o.z).neo, u = letrero.h(6), e = Math.min(w - 1, 9.6); for (const l of [-1, 1]) N.cara(Q(-l * e, h + .1, l * 1.34), Q(l * e, h + .1, l * 1.34), Q(l * e, h + 2.5, l * 1.34), Q(-l * e, h + 2.5, l * 1.34), [.44, 0, .3], { uv: u }); luzDe(...Q(0, h - 1, 0), [.5, .9, 1], 420, 24); }
  { // La verja: dos torres, los muros que bajan al agua y el nombre arriba. Las hojas se mueven y van aparte
    const o = Z.verja, M = S(o), Q = marco(o), w = o.w; for (const l of [-1, 1]) { M.caja(...Q(l * (w + 1.1), -4, 0), 2.2, 15, 3, o.g, [.13, .13, .14, .3]); M.caja(...Q(l * (w + 1.1), 10.6, 0), 2.7, .5, 3.5, o.g, ACERO, { base: true }); M.caja(...Q(l * (w + 1.1), 2, 1.55), .5, 7, .08, o.g, [0, 0, 0], { emi: [5.6, .9, .4], base: true }); M.caja(...Q(l * (w + 1.1), 2, -1.55), .5, 7, .08, o.g, [0, 0, 0], { emi: [5.6, .9, .4], base: true });
      const y0 = Q(0, 0, 0)[1]; M.caja(...Q(l * (w + 22), -y0 - 9, 0), 39.6, y0 + 13.2, 1.4, o.g, [.19, .185, .18]); for (let k = 0; k < 13; k++) M.tubo(Q(l * (w + 3 + k * 3.2), 4, 0), Q(l * (w + 3 + k * 3.2), 6.2, 0), .08, .02, 4, ACERO); luzDe(...Q(l * (w - 2), 6, 6), [1, .5, .3], 420, 28); luzDe(...Q(l * (w - 2), 6, -6), FRIA, 420, 28); }
    M.caja(...Q(0, 8.3, 0), w * 2, 2.3, 1.4, o.g, NEGRO, { base: true }); const N = trozo(o.x, o.z).neo, u = letrero.h(6); for (const l of [-1, 1]) N.cara(Q(-l * 7.6, 8.45, l * .78), Q(l * 7.6, 8.45, l * .78), Q(l * 7.6, 10.4, l * .78), Q(-l * 7.6, 10.4, l * .78), [.5, 0, .3], { uv: u }); halo(...Q(0, 9.6, 0), 16, [1, .4, .2], .25); }
  return Z.verja;
}

/** Una hoja de la verja, centrada en su sitio: marco, barrotes y una franja de aviso */
export function hojaDeVerja(M, w) {
  const G = [.10, .10, .11, .7]; for (const h of [.25, 3.4, 6.6]) M.caja(0, h, 0, w, .26, .2, 0, G, { base: true }); for (const u of [-w / 2 + .1, w / 2 - .1]) M.caja(u, .1, 0, .24, 6.9, .24, 0, G, { base: true }); for (let k = 1; k < 16; k++) { const u = -w / 2 + w * k / 16; M.tubo([u, .2, 0], [u, 7.4, 0], .055, .02, 5, G); }
  for (const v of [-1, 1]) { for (let k = 0; k < 7; k++) M.caja(-w / 2 + w * (k + .5) / 7, .9, v * .12, w / 14, .5, .05, 0, k % 2 ? [.6, .42, .03, .2] : [.03, .03, .03], { base: true }); }
}
