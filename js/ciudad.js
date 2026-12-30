// Levanta la ciudad de un circuito urbano: fachadas pegadas a la acera, torres detrás, letreros, pantallas, viaducto y la otra orilla.
// Cada barrio tiene un estilo. Todo es inventado: ni calles ni edificios reales.
import { Color, Group, Mesh } from './three.min.js';
import { COLORES, FACHADA as T, cifrar, crearResplandores, uvLetrero } from './fachadas.js';
import { Malla } from './malla.js';
import { crearKit } from './kit.js';
import { localizar } from './trazado.js';
import { columnas, MODULO, semillaDe, vestir } from './vestido.js';
import { azar, ruido } from './ruido.js';
import { extruir, libreDe, punto, zonaEn } from './carretera.js';

const lin = c => { const q = new Color(c); return [q.r, q.g, q.b]; }, por = (c, k) => [c[0] * k, c[1] * k, c[2] * k, c[3] || 0];
const ACERO = [.30, .31, .33, .8], PIEDRA = [.20, .19, .19], NEGRO = [.035, .036, .04, .4];
// frente y fondo: [tipo de fachada, peso]. plantas: mínimo y máximo. letrero y pantalla: probabilidad por edificio. linea: luz del zócalo.
export const ESTILOS = {
  torres: {
    frente: [[T.cristal, 4], [T.bandas, 2], [T.lamas, 3], [T.viviendas, 1]], fondo: [[T.cristal, 5], [T.bandas, 2], [T.lamas, 3]], plantas: [5, 17], detras: [12, 40], ancho: [17, 31], fondoM: [15, 24], tienda: .92, letrero: .55, pantalla: .42, hueco: .06,
    tonos: [[.26, .29, .32], [.40, .38, .36], [.16, .17, .19], [.46, .42, .36], [.20, .25, .28]], linea: '#1fd8ff', denso: .92,
  },
  darsena: {
    frente: [[T.nave, 3], [T.garaje, 1], [T.bandas, 2], [T.viviendas, 4], [T.lamas, 1]], fondo: [[T.nave, 3], [T.viviendas, 3], [T.bandas, 3], [T.cristal, 1]], plantas: [2, 7], detras: [3, 15], ancho: [13, 25], fondoM: [15, 24], tienda: .62, letrero: .86, pantalla: .34, hueco: .07,
    tonos: [[.24, .29, .31], [.42, .22, .13], [.36, .35, .33], [.16, .24, .26], [.46, .36, .20]], linea: '#ff8a1e', denso: .74,
  },
  riscos: {
    frente: [[T.casa, 1]], fondo: [[T.casa, 5], [T.viviendas, 1]], plantas: [2, 5], detras: [2, 5], ancho: [7, 13], fondoM: [8, 12], tienda: .42, letrero: .40, pantalla: 0, hueco: .04,
    tonos: [[.80, .30, .16], [.86, .62, .20], [.18, .46, .50], [.74, .70, .62], [.62, .22, .32], [.26, .48, .34], [.84, .46, .30], [.30, .34, .56]], linea: '#ffb347', denso: .80,
  },
  // Barrio de piedra negra: talleres y viviendas bajas con zócalos de lava
  picon: {
    frente: [[T.viviendas, 5], [T.garaje, 1], [T.nave, 2], [T.bandas, 1], [T.casa, 2]], fondo: [[T.viviendas, 4], [T.nave, 1], [T.bandas, 1]], plantas: [2, 6], detras: [2, 9], ancho: [11, 21], fondoM: [12, 17], tienda: .66, letrero: .62, pantalla: .16, hueco: .05,
    tonos: [[.13, .115, .11], [.20, .17, .16], [.42, .20, .10], [.32, .28, .25], [.52, .34, .16], [.10, .10, .115]], linea: '#ff5a1e', denso: .80,
  },
  // Pueblo de montaña: piedra, cal y madera oscura bajo tejados a dos aguas
  brezal: {
    frente: [[T.casa, 6], [T.viviendas, 2]], fondo: [[T.casa, 5], [T.nave, 1]], plantas: [2, 3], detras: [1, 3], ancho: [9, 15], fondoM: [9, 13], tienda: .30, letrero: .22, pantalla: 0, hueco: .1, techo: 'tejas',
    tonos: [[.66, .62, .54], [.56, .50, .42], [.34, .29, .24], [.60, .56, .50], [.30, .24, .18], [.50, .44, .34]], linea: '#ffb347', denso: .70,
  },
  // Hormigón visto y chapa: hangares con bóveda y bloques de oficinas del aeropuerto
  hangares: {
    frente: [[T.nave, 5], [T.bandas, 3], [T.lamas, 2], [T.garaje, 1]], fondo: [[T.nave, 4], [T.bandas, 2]], plantas: [2, 5], detras: [2, 7], ancho: [20, 34], fondoM: [18, 28], tienda: .22, letrero: .40, pantalla: .20, hueco: .1, techo: 'boveda',
    tonos: [[.42, .42, .43], [.34, .36, .40], [.52, .51, .48], [.26, .28, .33], [.46, .40, .52]], linea: '#b592ff', denso: .66,
  },
  ensanche: {
    frente: [[T.viviendas, 6], [T.bandas, 2], [T.lamas, 1], [T.casa, 1]], fondo: [[T.viviendas, 5], [T.bandas, 2]], plantas: [3, 8], detras: [3, 12], ancho: [11, 19], fondoM: [12, 16], tienda: .82, letrero: .58, pantalla: .12, hueco: .04,
    tonos: [[.62, .52, .40], [.70, .60, .46], [.46, .30, .22], [.58, .56, .52], [.40, .44, .42], [.66, .42, .30]], linea: '#ff4f93', denso: .85,
  },
};
// De la calzada a la fachada
const ACERA = 8.4;
export const elige = (l, r) => { let s = 0; for (const [, p] of l) s += p; let q = r * s; for (const [k, p] of l) if ((q -= p) <= 0) return k; return l[0][0]; };

// Herramientas para levantar edificios y colgarles letreros. `obra.E` es el estilo del barrio y se puede cambiar sobre la marcha
export function crearObra(obra) {
  const { r, sol, luzDe, halo, noche } = obra;
  // --- Un edificio ------------------------------------------------------------
  // cerca: 2 en primera línea (con relieve y luz fina), 1 detrás, 0 lejos
  function edificio(S, b, y0, plantas, tipo, { cerca = 2, tienda = false, col = null, bajo = 7, ligero = false } = {}) {
    const se = r(), tono = (col || obra.E.tonos[Math.floor(r() * obra.E.tonos.length)]).map(v => v * (.85 + r() * .3)), [MX, alto1] = MODULO[tipo], P = (u, h, v) => [b.x + u * b.c + v * b.s, h, b.z - u * b.s + v * b.c];
    // Cuatro paredes. Los huecos caben enteros: el dibujo se estira a la medida de la pared. v0: lo que se retranquea el cuerpo
    const M = S.edi || S, cara = (hx, hz, h0, h1, tp, base0, tn = tono, v0 = 0) => [[-hx, hz + v0, hx, hz + v0], [hx, hz + v0, hx, v0 - hz], [hx, v0 - hz, -hx, v0 - hz], [-hx, v0 - hz, -hx, hz + v0]].forEach(([a, e, c, d], n) => {
      const w = Math.hypot(c - a, d - e), mx = MODULO[tp][0], N = columnas(w, tp) * mx, o = n * 64 * mx, nu = ligero ? (n ? 1 : Math.max(1, Math.round(w / 6))) : cerca === 2 && n < 2 || cerca === 2 && n === 3 ? Math.max(1, Math.round(w / 5)) : 1, C = [...tn, cifrar(tp, se)], hs = [h0]; if (cerca) for (const q of ligero && n ? [9] : [4, 9, 18, 34]) if (y0 + q > hs[hs.length - 1] + 1.5 && y0 + q < h1 - 1.5) hs.push(y0 + q); hs.push(h1);
      for (let i = 0; i < hs.length - 1; i++) for (let k = 0; k < nu; k++) { const f0 = k / nu, f1 = (k + 1) / nu, A = f => [a + (c - a) * f, e + (d - e) * f], [p, q] = [A(f0), A(f1)]; M.cara(P(p[0], hs[i], p[1]), P(q[0], hs[i], q[1]), P(q[0], hs[i + 1], q[1]), P(p[0], hs[i + 1], p[1]), C, { uv: [f0 * N + o, hs[i] - base0, f1 * N + o, hs[i + 1] - base0], pie: i === 0 && cerca ? .62 : 1 }); }
    });
    const techo = (hx, hz, h, v0 = 0) => M.cara(P(-hx, h, hz + v0), P(hx, h, hz + v0), P(hx, h, v0 - hz), P(-hx, h, v0 - hz), [.16, .155, .15, cifrar(T.garaje, se)], { uv: [0, 0, hx * 2, hz * 2] });
    if (bajo && S.gen) S.gen.caja(b.x, y0 - bajo, b.z, b.hx * 2 + .1, bajo + .02, b.hz * 2 + .1, b.giro, PIEDRA, { tapa: false });
    let h = y0; const PB = tienda ? 5 : 0; if (tienda) { cara(b.hx, b.hz, y0, y0 + 5, T.tienda, y0, [.10, .10, .11]); h += 5; }
    // El volumen: torres por escalones, áticos retranqueados y cuerpos que vuelan sobre la acera
    const n = Math.max(1, plantas), noble = tipo === T.viviendas || tipo === T.casa, primera = cerca === 2, tejado = obra.E.techo === 'tejas', escalones = tipo !== T.nave && tipo !== T.casa && n > 9 ? (n > 20 ? 3 : 2) : 1, atico = escalones === 1 && primera && !tejado && n > 2 && b.hz > 4.5 && (noble || tipo === T.bandas) && r() < .42, cuerpos = [], vuelos = [];
    { let hx = b.hx, hz = b.hz, q = n, y = h, v0 = 0; const k9 = atico ? 2 : escalones; for (let k = 0; k < k9; k++) { const pl = k === k9 - 1 ? q : atico ? n - 1 : Math.max(3, Math.round(q * (.45 + r() * .2))); cuerpos.push({ hx, hz, v: v0, h0: y, pl }); y += pl * alto1; q -= pl; if (atico) { hz -= 1.15; v0 -= 1.15; } else { hx *= .74 + r() * .12; hz *= .74 + r() * .12; } } }
    if (primera && cuerpos[0].pl > 2 && tipo !== T.nave && tipo !== T.garaje && tipo !== T.bandas && b.vuela !== false) { // miradores: columnas enteras que salen de la fachada, por encima de las cabezas
      const C = cuerpos[0], N = columnas(C.hx * 2, tipo), q = r(), f0 = PB ? 0 : tipo === T.cristal || tipo === T.lamas ? 1 : 1; if (noble ? q < .34 && N > 2 : q < .40 && N > 5) { const an = noble ? 1 + Math.floor(r() * Math.min(2, N / 3)) : Math.round(N * (.3 + r() * .3)), sale = noble ? .75 : 1.3, par = noble && N > an * 2 + 2 && r() < .55; const c0 = par ? 0 : Math.floor((N - an) * (.25 + r() * .5)); for (const c of par ? [c0, N - an] : [c0]) vuelos.push({ c0: c, n: an, f0, f1: noble ? C.pl : Math.max(2, Math.round(C.pl * (.55 + r() * .45))), sale }); }
    }
    cuerpos.forEach((C, k) => {
      const h1 = C.h0 + C.pl * alto1, peto = tipo === T.lamas || tipo === T.cristal ? .16 : k || !cuerpos[1] || !atico ? .62 : .5; cara(C.hx, C.hz, C.h0, h1 + peto, tipo, C.h0, tono, C.v); techo(C.hx, C.hz, h1, C.v); obra.tapa?.({ x: b.x + C.v * b.s, z: b.z + C.v * b.c, c: b.c, s: b.s, hx: C.hx, hz: C.hz, alto: h1 });
      if (S.gen && noche && cerca && !noble && tipo !== T.nave && k === cuerpos.length - 1 && r() < .32) { const c = por(lin(obra.E.linea), 5); for (const [u0, v0, u1, v1] of [[-C.hx, C.hz + .1, C.hx, C.hz + .1], [C.hx + .1, C.hz, C.hx + .1, -C.hz], [-C.hx - .1, -C.hz, -C.hx - .1, C.hz]]) S.gen.cara(P(u0, h1 + .34, v0 + C.v), P(u1, h1 + .34, v1 + C.v), P(u1, h1 + .48, v1 + C.v), P(u0, h1 + .48, v0 + C.v), [0, 0, 0], { emi: c }); }
      h = h1;
    });
    const L = cuerpos.at(-1), hx = L.hx, hz = L.hz, C0 = cuerpos[0], m0 = C0.hx * 2 / columnas(C0.hx * 2, tipo), tinta = [...tono, cifrar(tipo, se)];
    for (const q of vuelos) { // los mismos huecos que la pared de detrás, un paso más afuera
      const u0 = q.c0 * m0 - C0.hx, u1 = u0 + q.n * m0, a = C0.h0 + q.f0 * alto1, e = Math.min(C0.h0 + q.f1 * alto1 + (q.f1 === C0.pl ? .5 : 0), C0.h0 + C0.pl * alto1 + .5), v = C0.hz, z = v + q.sale, y1 = a - C0.h0, y2 = e - C0.h0, lado = tipo === T.cristal ? [.04, .96] : [.01, .13];
      M.cara(P(u0, a, z), P(u1, a, z), P(u1, e, z), P(u0, e, z), tinta, { uv: [q.c0 * MX, y1, (q.c0 + q.n) * MX, y2] }); for (const l of [-1, 1]) { const u = l < 0 ? u0 : u1, A = P(u, a, l < 0 ? v : z), B = P(u, a, l < 0 ? z : v); M.cara(A, B, [B[0], e, B[2]], [A[0], e, A[2]], tinta, { uv: [lado[0] * MX, y1, lado[1] * MX, y2] }); }
      M.cara(P(u0, a, v), P(u1, a, v), P(u1, a, z), P(u0, a, z), tinta, { uv: [.02, .02, .3, .1], pie: .5, cima: .5 }); M.cara(P(u0, e - .02, z), P(u1, e - .02, z), P(u1, e - .02, v), P(u0, e - .02, v), [.16, .155, .15, cifrar(T.garaje, se)], { uv: [0, 0, 1, 1] });
    }
    const cubierta = S.gen && techar(S.gen, P, b, tipo, hx, hz, h, tono, S);
    sol.edificio(b.x, b.z, b.giro, b.hx * 2, b.hz * 2, h);
    if (S.gen && cerca) obra.anota?.({ b, y0, PB, tipo, tono, cuerpos, vuelos, S: semillaDe(cifrar(tipo, se)), techo: cubierta ? obra.E.techo : null, cubierta: !!cubierta, atico, alto: h, primera });
    if (S.gen && cerca && !cubierta) { // maquinaria, depósitos y antenas
      if (!primera) { const p = P((r() - .5) * hx * 1.3, h, (r() - .5) * hz * 1.3); if (r() < .6) S.gen.caja(p[0], h, p[2], 1.6 + r() * 2.4, 1 + r() * 1.4, 1.4 + r() * 1.8, b.giro, por(ACERO, .7 + r() * .5)); else S.gen.tubo(p, [p[0], h + 1.9, p[2]], .8, .8, 9, [.30, .30, .29]); }
      if (n > 14) { const p = P(0, h, 0), al = 6 + r() * 12; S.gen.tubo(p, [p[0], h + al, p[2]], .16, .04, 5, ACERO); S.gen.caja(p[0], h + al, p[2], .3, .3, .3, 0, [0, 0, 0], { emi: [14, .5, .2], base: true }); halo(p[0], h + al, p[2], 4, [1, .06, .03], 1.2); }
    }
    return { h, P, tono, PB, tope: hx, topeZ: hz, vuelos, m0 };
  }

  // Cubierta propia de cada ciudad: tejas a dos aguas, bóveda de chapa, dientes de sierra o chimenea
  function techar(M, P, b, tipo, hx, hz, h, tono, S) {
    const E = obra.E, T1 = [[.36, .14, .07], [.30, .12, .07], [.24, .13, .09]][Math.floor(r() * 3)], CH = [[.36, .38, .40, .6], [.28, .33, .36, .6], [.40, .36, .33, .5]][Math.floor(r() * 3)];
    if (E.techo === 'tejas' && (tipo === T.casa || tipo === T.viviendas || tipo === T.nave)) { // la cumbrera, a lo largo del lado mayor
      const largo = hx > hz, A = largo ? hx : hz, B = largo ? hz : hx, al = B * .78, Q = (u, y, v) => largo ? P(u, y, v) : P(v, y, -u), v0 = B + .55, w = A + .5, L = Math.hypot(v0, al), k9 = .78 + r() * .34, tono9 = [k9 * 1.06, k9 * (.94 + r() * .08), k9 * (.86 + r() * .12)], R9 = S.tej || M;
      for (const l of [-1, 1]) { const uv = [0, 0, w * 2 / 2.6, L / 2.6], q = [Q(-l * w, h + .12, l * v0), Q(l * w, h + .12, l * v0), Q(l * w, h + .12 + al, 0), Q(-l * w, h + .12 + al, 0)]; R9.cara(...q, S.tej ? tono9 : T1, { uv });
        M.cara(Q(-l * w, h - .06, l * v0), Q(l * w, h - .06, l * v0), Q(l * w, h + .13, l * v0), Q(-l * w, h + .13, l * v0), [.13, .075, .045]); // canto del alero
        M.cara(Q(l * w, h - .06, l * v0), Q(-l * w, h - .06, l * v0), Q(-l * w, h + al - .06, 0), Q(l * w, h + al - .06, 0), [.16, .092, .055], { pie: .55, cima: .55 }); // y por debajo, tablas: sin ellas, desde la calle se veía el cielo a través del vuelo
        for (const e of [-1, 1]) { const a0 = Q(e * w, h - .06, l * v0), a1 = Q(e * w, h + .13, l * v0), c0 = Q(e * w, h + al - .06, 0), c1 = Q(e * w, h + al + .13, 0); if (e * l > 0) M.cara(a0, c0, c1, a1, [.13, .075, .045]); else M.cara(c0, a0, a1, c1, [.13, .075, .045]); } }
      for (const l of [-1, 1]) { const p = [Q(l * A, h, B), Q(l * A, h, -B), Q(l * A, h + al, 0)]; if (l > 0) M.cara(p[0], p[1], p[2], p[2], tono); else M.cara(p[1], p[0], p[2], p[2], tono); } M.tubo(Q(-A - .5, h + al + .12, 0), Q(A + .5, h + al + .12, 0), .16, .16, 6, por(T1, .8));
      if (r() < .6) { const q = Q((r() - .5) * A, 0, B * .4); M.caja(q[0], h + al * .3, q[2], .9, al * .9, .9, b.giro, [.22, .19, .17]); } return true;
    }
    if (E.techo === 'boveda' && tipo === T.nave) { const largo = hx < hz, A = largo ? hz : hx, B = largo ? hx : hz, Q = (u, y, v) => largo ? P(v, y, -u) : P(u, y, v), al = Math.min(6, B * .5), n = 8; let an = null; for (let k = 0; k <= n; k++) { const a = Math.PI * k / n, v = Math.cos(a) * (B + .2), y = h + .2 + Math.sin(a) * al, f = [Q(-A, y, v), Q(A, y, v)], c = por(CH, .85 + (k % 2) * .2); if (an) { M.cara(an[0], an[1], f[1], f[0], c); const m0 = Q(-A, h, 0), m1 = Q(A, h, 0); M.cara(an[1], m1, m1, f[1], por(tono, .8)); M.cara(f[0], m0, m0, an[0], por(tono, .8)); } an = f; } return true; }
    if (E === ESTILOS.darsena && tipo === T.nave) { const n = Math.max(2, Math.round(hx / 4)), w = hx * 2 / n; for (let k = 0; k < n; k++) { const u = -hx + k * w, e = u + w, H = Math.min(3, w * .45); M.cara(P(u, h + .1, hz), P(e, h + H, hz), P(e, h + H, -hz), P(u, h + .1, -hz), por(CH, .9)); M.cara(P(e, h + .1, hz), P(e, h + .1, -hz), P(e, h + H, -hz), P(e, h + H, hz), [.05, .06, .07, .5], { emi: r() < .5 ? [1.1, .8, .42] : null }); M.cara(P(u, h + .1, hz), P(e, h + .1, hz), P(e, h + H, hz), P(e, h + H, hz), tono); M.cara(P(e, h + .1, -hz), P(u, h + .1, -hz), P(e, h + H, -hz), P(e, h + H, -hz), tono); } return true; }
    if (E === ESTILOS.picon && r() < .34) { const p = P((r() - .5) * hx, h, (r() - .5) * hz), al = 6 + r() * 9; M.tubo(p, [p[0], h + al, p[2]], 1.05, .75, 12, [.22, .12, .09]); M.tubo([p[0], h + al, p[2]], [p[0], h + al + .5, p[2]], .95, .95, 12, [.08, .07, .07]); M.tubo([p[0], h + al + .5, p[2]], [p[0], h + al + .52, p[2]], .8, .05, 10, [0, 0, 0], [5, 1.3, .2]); halo(p[0], h + al + 1.5, p[2], 5, [1, .34, .08], .5); }
    return false;
  }

  // --- Letreros ---------------------------------------------------------------
  // Panel de cara a `n`: esquina inferior izquierda, eje horizontal (unitario) y medidas
  function panel(S, o, ux, uz, w, h, uv, fuerza, modo, sem, doble = false) {
    const A = [o[0], o[1], o[2]], B = [o[0] + ux * w, o[1], o[2] + uz * w], up = p => [p[0], p[1] + h, p[2]], c = [fuerza / 8, modo, sem];
    S.neo.cara(A, B, up(B), up(A), c, { uv }); if (doble) S.neo.cara(B, A, up(A), up(B), c, { uv });
  }
  // La luz de un rótulo tiñe la acera, pero no pinta la fachada entera: buena parte es blanca
  const tibio = c => { const m = (c[0] + c[1] + c[2]) / 3; return c.map((v, k) => v * .5 + m * [.62, .52, .40][k]); };
  // El mismo rótulo no sale dos veces en la misma manzana: se salta los siete últimos. No gasta azar, para que la ciudad siga siendo la misma
  const vistos = []; const otro = k => { let n = k % 12; while (vistos.includes(n)) n = (n + 5) % 12; vistos.push(n); if (vistos.length > 7) vistos.shift(); return n; };
  function rotular(S, b, D, plantas, tipo) {
    const ux = b.c, uz = -b.s, nx = b.s, nz = b.c, W = b.hx * 2, k = Math.floor(r() * 96), F0 = (u, h, sale) => { const p = D.P(u, h, b.hz + sale); return p; };
    if (D.PB || tipo === T.nave) { // sobre la puerta
      const w = Math.min(W * .62, 8.5), h = w / 8, y = D.y0 + (D.PB ? 3.82 : 5.2), p = F0(-w / 2 + (r() - .5) * (W - w) * .6, y, .20), kh = otro(k), c = lin(COLORES.h[kh]); panel(S, p, ux, uz, w, h, uvLetrero.h(kh), 6.5, r() < .1 ? 1 : 0, r());
      const m = [p[0] + ux * w / 2 + nx * 1.6, y - .2, p[2] + uz * w / 2 + nz * 1.6]; luzDe(...m, tibio(c), 95, 15); halo(m[0], y + .4, m[2], w * .55, c, .32);
    }
    if (r() < obra.E.letrero && plantas > 1 && tipo !== T.nave) { // bandera vertical
      const casa = tipo === T.casa, h = casa ? 4.4 : 8.5 + r() * 4, w = h / 8, y = D.y0 + (casa ? 3.4 : 6), u = (r() < .5 ? -1 : 1) * (b.hx - .6), p = F0(u, y, .35), c = lin(COLORES.v[k % 8]); if (y + h > D.h + 1) return;
      const a = [p[0] + nx * w, p[1], p[2] + nz * w]; panel(S, a, -nx, -nz, w, h, uvLetrero.v(k), 7, r() < .16 ? 1 : 0, r(), true); S.gen.caja(p[0] + nx * w / 2, y - .1, p[2] + nz * w / 2, .16, h + .2, w + .1, b.giro, NEGRO, { base: true });
      panel(S, [a[0] + ux * .1, a[1], a[2] + uz * .1], -nx, -nz, w, h, uvLetrero.v(k), 7, 0, r()); panel(S, [p[0] - ux * .1, p[1], p[2] - uz * .1], nx, nz, w, h, uvLetrero.v(k), 7, 0, r());
      const m = [p[0] + nx * (w + 1), y + h * .4, p[2] + nz * (w + 1)]; luzDe(...m, tibio(c), casa ? 95 : 170, casa ? 17 : 22); halo(m[0], y + h / 2, m[2], h * .55, c, .40);
    }
    if (r() < obra.E.pantalla && plantas > 3) { // pantalla en la fachada o en la azotea
      const w = Math.min(W * .86, 15 + r() * 5), h = w / 2, arriba = D.h - D.y0 < 26, y = arriba ? D.h + 1.4 : D.y0 + 9 + r() * Math.min(10, D.h - D.y0 - 24), p = F0(-w / 2, y, arriba ? -1.2 : .4), c = lin(COLORES.c[k % 8]);
      panel(S, p, ux, uz, w, h, uvLetrero.c(k), 3.4, .5, r()); const q = F0(0, y - .3, arriba ? -1.55 : .16); S.gen.caja(q[0], y - .3, q[2], w + .6, h + .6, .42, b.giro, NEGRO, { base: true }); if (arriba) for (const u of [-.4, 0, .4]) { const z = F0(u * w, D.h, -2); S.gen.tubo(z, [z[0], y + h * .6, z[2]], .12, .12, 5, ACERO); }
      const m = [p[0] + ux * w / 2 + nx * 3, y + 1, p[2] + uz * w / 2 + nz * 3]; luzDe(...m, tibio(c), 420, 32); halo(m[0], y + h / 2, m[2], w * .8, c, .22);
    }
  }
  return { edificio, rotular, panel };
}

/** Sitio para edificar: cajas orientadas que no pisan la calzada ni se pisan entre ellas */
export function crearSolar(t, suelo) {
  const CEL = 48, reja = new Map();
  const vecinas = (b, R) => { const s = new Set(); for (let i = Math.floor((b.x - R) / CEL); i <= Math.floor((b.x + R) / CEL); i++) for (let j = Math.floor((b.z - R) / CEL); j <= Math.floor((b.z + R) / CEL); j++) for (const o of reja.get(i + ',' + j) || []) s.add(o); return s; };
  const apuntar = b => { const R = Math.hypot(b.hx, b.hz); for (let i = Math.floor((b.x - R) / CEL); i <= Math.floor((b.x + R) / CEL); i++) for (let j = Math.floor((b.z - R) / CEL); j <= Math.floor((b.z + R) / CEL); j++) { const k = i + ',' + j; if (!reja.has(k)) reja.set(k, []); reja.get(k).push(b); } };
  const pisa = (a, b, m) => { // ejes separadores
    const dx = b.x - a.x, dz = b.z - a.z; for (const [p, q] of [[a, b], [b, a]]) for (const [ux, uz, h] of [[p.c, -p.s, p.hx], [p.s, p.c, p.hz]]) { const d = Math.abs(dx * ux + dz * uz), e = h + Math.abs(q.c * ux - q.s * uz) * q.hx + Math.abs(q.s * ux + q.c * uz) * q.hz; if (d > e + m) return false; } return true;
  };
  function libre(b, margen, junto = .25) {
    const R = Math.hypot(b.hx, b.hz), fuera = (v, k) => { const x = v.x[k] - b.x, z = v.z[k] - b.z, lx = Math.abs(x * b.c - z * b.s) - b.hx, lz = Math.abs(x * b.s + z * b.c) - b.hz; return Math.hypot(Math.max(0, lx), Math.max(0, lz)) - v.ancho[k] / 2; };
    for (const k of t.cercanos(b.x, b.z, R + 24)) if (fuera(t, k) < (zonaEn(t, k) === 'tunel' ? 5 : margen)) return false;
    for (const a of t.atajos) for (let k = 0; k < a.n; k += 2) if (Math.abs(a.x[k] - b.x) < R + 16 && Math.abs(a.z[k] - b.z) < R + 16 && fuera(a, k) < Math.min(margen, 1.5)) return false;
    for (const o of vecinas(b, R)) if (pisa(b, o, junto)) return false; return true;
  }
  const hacer = (x, z, giro, w, d) => ({ x, z, giro, c: Math.cos(giro), s: Math.sin(giro), hx: w / 2, hz: d / 2 });
  // Cota de apoyo: la más baja y la más alta de las esquinas
  const apoyo = b => { let lo = Infinity, hi = -Infinity; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) { const y = suelo.altura(b.x + u * b.hx * b.c + v * b.hz * b.s, b.z - u * b.hx * b.s + v * b.hz * b.c); lo = Math.min(lo, y); hi = Math.max(hi, y); } return [lo, hi]; };
  const ocupado = (x, z, menos) => (reja.get(Math.floor(x / CEL) + ',' + Math.floor(z / CEL)) || []).some(o => o !== menos && Math.abs((x - o.x) * o.c - (z - o.z) * o.s) < o.hx && Math.abs((x - o.x) * o.s + (z - o.z) * o.c) < o.hz);
  return { hacer, libre, apuntar, apoyo, ocupado };
}

/** Balcones, marcos, cornisas y escaparates: las mismas piezas que la ciudad abierta, alrededor de la cámara */
export function anotador(t, kit, solar, barrio) {
  const lz = {}, { ocupado } = solar;
  return D => { const { b } = D; D.barrio = barrio; if (D.primera) D.suelo = (x, z) => { localizar(t, x, z, b.i ?? -1, lz); return punto(t, lz.i, lz.d)[1] + .16; }; kit.sumar(b.x, b.z, Math.hypot(b.hx, b.hz), pon => vestir(pon, D, n => { const l = n === 1 ? 1 : -1, u = l * (b.hx + 2.6); return [.7, -.2].every(k => !ocupado(b.x + u * b.c + k * b.hz * b.s, b.z - u * b.s + k * b.hz * b.c, b)); })); };
}

/** Primera línea: solares pegados a la acera, uno tras otro, a los dos lados de la calle. vale(i, lado): si ahí se edifica. levantar(b, y0, lo, i): lo que va en cada uno */
export function alinear({ t, E, r, solar, rumbo, vale, levantar, entre = 1.4 }) {
  const { hacer, libre, apoyo } = solar;
  for (const lado of [-1, 1]) for (let s = 6; s < t.largo - 8;) {
    const i0 = Math.round(s / t.paso); if (!vale(i0, lado)) { s += 6; continue; }
    if (r() < E.hueco) { s += 7 + r() * 7; continue; }
    let puesto = false; const w0 = E.ancho[0] + r() * (E.ancho[1] - E.ancho[0]), d0 = E.fondoM[0] + r() * (E.fondoM[1] - E.fondoM[0]);
    for (const f of [1, .72, .5]) {
      const w = Math.max(6.4, w0 * f), d = Math.max(7, d0 * (.6 + .4 * f)), i = Math.round((s + w / 2) / t.paso), k = libreDe(t, i), sep = t.ancho[k] / 2 + ACERA + d / 2 + r() * .8; if (!vale(i, lado)) break;
      let hecho = false; for (const ex of [0, 1.6, 3.6]) {
        const C = punto(t, i, lado * (sep + ex)), giro = rumbo(i) + (lado > 0 ? Math.PI / 2 : -Math.PI / 2), b = hacer(C[0], C[2], giro, w, d); if (!libre(b, ACERA - .9)) continue;
        const [lo, hi] = apoyo(b); if (lo < 1 || hi - t.y[k] > 15) continue; // mar o monte
        b.i = i; solar.apuntar(b); levantar(b, Math.max(t.y[k] + .15, Math.min(hi, t.y[k] + 2)), lo, i);
        s += w + .3 + r() * entre; hecho = puesto = true; break;
      }
      if (hecho) break;
    }
    if (!puesto) s += 5;
  }
}

export function crearCiudad({ t, suelo, luces, sol, sec, rumbo, noche, ligero = false, piezas = 1 }) {
  const F = t.ficha, E = ESTILOS[F.estilo], r = azar(F.semilla || 41), halos = [], aparcados = [], lejanos = Array.from({ length: 12 }, () => new Malla());
  const luzDe = (x, y, z, c, f, alcance = 26) => { if (noche) luces.poner(x, y, z, c[0] * f, c[1] * f, c[2] * f, { alcance }); };
  const halo = (x, y, z, rad, c, f, cae = 0) => { if (noche) halos.push([x, y, z, rad, c[0] * f, c[1] * f, c[2] * f, cae]); };

  const solar = crearSolar(t, suelo), { hacer, libre, apuntar, apoyo } = solar;
  const kit = crearKit({ ligero, piezas, luces: noche ? luces : null, cielo: () => .62 }), anota = anotador(t, kit, solar, F.estilo);
  const { edificio, rotular } = crearObra({ E, r, sol, luzDe, halo, noche, anota });

  // --- Primera línea, a los dos lados de la calle -------------------------------
  const urbana = i => { const z = zonaEn(t, i); return z === 'ciudad' || z === 'puerto'; };
  alinear({ t, E, r, solar, rumbo, vale: urbana, entre: F.estilo === 'riscos' ? .3 : 1.4, levantar(b, y0, lo, i) {
    const tipo = elige(E.frente, r()), n = E.plantas[0] + Math.floor(r() ** 1.4 * (E.plantas[1] - E.plantas[0] + 1)), pl = tipo === T.nave ? 1 + (r() < .3) : n, tienda = r() < E.tienda && tipo !== T.nave && tipo !== T.garaje, S = sec(i);
    const D = edificio(S, b, y0, pl, tipo, { tienda, bajo: Math.max(4, y0 - lo + 3) }); D.y0 = y0; rotular(S, b, D, pl, tipo);
  } });

  // --- Interior de las manzanas: rejilla de torres cada vez más sencillas --------
  const J = suelo.caja, paso = F.estilo === 'riscos' ? 17 : 33, cx = F.nucleo?.[0] ?? 0, cz = F.nucleo?.[1] ?? 0; let nl = 0;
  for (let z = J.Z0; z < J.Z1; z += paso) for (let x = J.X0; x < J.X1; x += paso) {
    if (r() > E.denso) continue; const px = x + (r() - .5) * paso * .25, pz = z + (r() - .5) * paso * .25, w = paso * (.52 + r() * .30), d = paso * (.52 + r() * .30), b = hacer(px, pz, (F.giro || 0) + Math.round(ruido(x / 190, z / 190) * 4) * .12, w, d);
    if (!libre(b, 13, 1.2)) continue; const [lo, hi] = apoyo(b); if (lo < 1.5 || hi - lo > (F.estilo === 'riscos' ? 9 : 14)) continue;
    let di = 1e9; for (const k of t.cercanos(px, pz, 70)) di = Math.min(di, Math.hypot(t.x[k] - px, t.z[k] - pz)); const cerca = di < 62 ? 1 : 0, cen = Math.exp(-(((px - cx) ** 2 + (pz - cz) ** 2) / 420 ** 2)), n = Math.round(E.detras[0] + (E.detras[1] - E.detras[0]) * Math.min(1, r() ** 1.7 * (.45 + .9 * cen))), tipo = elige(E.fondo, r());
    apuntar(b); let k = 0, m = 1e9; for (let i = 0; i < t.n; i += 24) { const q = (t.x[i] - px) ** 2 + (t.z[i] - pz) ** 2; if (q < m) { m = q; k = i; } }
    const S = cerca ? sec(k) : { edi: lejanos[nl++ % 1 + Math.min(11, Math.floor((Math.atan2(pz - cz, px - cx) + Math.PI) / (Math.PI * 2) * 12))] }, D = edificio(S, b, hi - .3, tipo === T.nave ? 1 : n, tipo, { cerca, bajo: cerca ? hi - lo + 4 : 0 }); if (!cerca && hi - lo > .6) S.edi.caja(px, lo - 2, pz, w, hi - lo + 1.8, d, b.giro, [.14, .135, .13, cifrar(T.garaje, 0)], { tapa: false, uvs: () => [0, -9, 0, -9] });
    if (n > 24 && r() < .5) halo(px, D.h + 1.5, pz, 6, [1, .06, .03], .9);
  }

  // --- La otra orilla: perfil de ciudad más allá del agua ------------------------
  const RL = Math.max(J.X1 - J.X0, J.Z1 - J.Z0) * .5 + 420; for (let k = 0; k < 150; k++) {
    const a = k / 150 * Math.PI * 2 + r() * .03, R = RL + r() * 420, g = Math.max(0, ruido(Math.cos(a) * 3 + 9, Math.sin(a) * 3 + 4) - .22) * 1.5, al = 14 + g * (40 + r() * 150), x = (J.X0 + J.X1) / 2 + Math.cos(a) * R, z = (J.Z0 + J.Z1) / 2 + Math.sin(a) * R, w = 26 + r() * 40; if (!t.cercanos(x, z, 200).length) edificio({ edi: lejanos[k % 12] }, hacer(x, z, a, w, w * .7), -2, Math.max(2, Math.round(al / 3.6)), [T.cristal, T.bandas, T.viviendas][Math.floor(r() * 3)], { cerca: 0, bajo: 0 });
  }

  // --- Mobiliario: coches aparcados, arcos de luz y guirnaldas ---------------------
  for (const lado of [-1, 1]) for (let s = 20; s < t.largo - 20; s += 6.2) { const i = Math.round(s / t.paso), k = libreDe(t, i); if (!urbana(i) || r() < .44) continue; const p = punto(t, i, lado * (t.ancho[k] / 2 + 2.35)); if (t.junto(p[0], p[2], 4) || t.abierto.acera[lado][k]) continue; aparcados.push({ x: p[0], y: p[1] + .15, z: p[2], giro: rumbo(i) + (r() < .25 ? Math.PI : 0) + (r() - .5) * .05, q: r(), k: aparcados.length }); }
  const CL = lin(E.linea);
  for (const [a, b2] of F.arcos || []) for (let s = a; s < b2; s += 26) { // pórticos de luz sobre la avenida
    const i = Math.round(s / t.paso), w = t.ancho[libreDe(t, i)] / 2 + .75, S = sec(i).gen, g = rumbo(i), c = (s - a) % 52 < 26 ? CL : lin('#ff3d8a'), e = por(c, 7); for (const l of [-1, 1]) { const p = punto(t, i, l * w); S.caja(p[0], p[1], p[2], .5, 7.4, .5, g, NEGRO); S.caja(...punto(t, i, l * (w - .27), .5), .05, 6.6, .16, g, [0, 0, 0], { emi: e }); luzDe(...punto(t, i, l * (w - 1.6), 3.6), c, 190, 24); halo(...punto(t, i, l * (w - .4), 3.7), 3.6, c, .30); }
    S.caja(...punto(t, i, 0, 7.1), w * 2 + .5, .5, .5, g, NEGRO, { base: true }); S.caja(...punto(t, i, 0, 7.04), w * 2 - .6, .05, .16, g, [0, 0, 0], { emi: e, base: true });
  }
  if (F.estilo === 'riscos') for (let s = 14; s < t.largo - 10; s += 21) { // guirnaldas de bombillas de casa a casa
    const i = Math.round(s / t.paso), k = libreDe(t, i); if (!urbana(i)) continue; const w = t.ancho[k] / 2 + 6.5, A = punto(t, i, -w, 7.2 + r() * 1.4), B = punto(t, i + 4, w, 7.2 + r() * 1.4), S = sec(i).gen; let q = A; if (t.junto(A[0], A[2], 3) || t.junto(B[0], B[2], 3)) continue;
    for (let j = 1; j <= 16; j++) { const f = j / 16, p = [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f - Math.sin(f * Math.PI) * 1.5, A[2] + (B[2] - A[2]) * f], c = [[1, .55, .20], [1, .30, .12], [.30, .9, .8], [1, .75, .4]][j % 4]; S.tubo(q, p, .015, .015, 3, NEGRO); if (j < 16) { const e = por(c, 5); S.tubo([p[0], p[1] - .05, p[2]], [p[0], p[1] - .15, p[2]], .035, .085, 6, [0, 0, 0], e); S.tubo([p[0], p[1] - .15, p[2]], [p[0], p[1] - .27, p[2]], .085, .02, 6, [0, 0, 0], e); halo(p[0], p[1] - .16, p[2], .6, c, .38); } q = p; } const m = punto(t, i, 0, 6); luzDe(...m, [1, .55, .24], 230, 24);
  }
  if (F.estilo === 'darsena') for (let s = 40, n = 0; s < t.largo - 20; s += 88, n++) { // torres de focos y chimeneas con vapor
    const i = Math.round(s / t.paso), l = n % 2 ? 1 : -1, p = punto(t, i, l * (t.ancho[libreDe(t, i)] / 2 + 5.8)), S = sec(i).gen, g = rumbo(i); if (!urbana(i) || t.junto(p[0], p[2], 2)) continue; S.tubo([p[0], p[1] - 1, p[2]], [p[0], p[1] + 19, p[2]], .28, .17, 8, ACERO); S.caja(p[0], p[1] + 18.4, p[2], .6, 1.4, 3.4, g, NEGRO); for (const v of [-1.1, 0, 1.1]) S.caja(p[0] - Math.cos(g) * l * .36 + Math.sin(g) * v, p[1] + 18.6, p[2] + Math.sin(g) * l * .36 + Math.cos(g) * v, .06, .9, .85, g, [0, 0, 0], { emi: [16, 12, 7.5] }); const m = punto(t, i, l * (t.ancho[libreDe(t, i)] / 2 + 3), 17); luzDe(...m, [1, .74, .45], 2100, 48); halo(p[0], p[1] + 19, p[2], 7, [1, .74, .45], .8);
  }

  if (F.estilo === 'darsena') puerto();
  function puerto() {
    const LONA = [[.52, .13, .07], [.06, .24, .34], [.55, .33, .06], [.10, .30, .22], [.44, .43, .40], [.30, .10, .18]].map(c => [...c, .25]), ROJO = [.52, .08, .04, .3], BL = [.60, .59, .56, .2];
    const contenedor = (S, x, y, z, g, c) => { S.caja(x, y, z, 2.44, 2.55, 12, g, c, { base: true }); const dx = Math.sin(g), dz = Math.cos(g); for (const q of [-5.95, -2, 2, 5.95]) S.caja(x + dx * q, y + .02, z + dz * q, 2.56, 2.58, .16, g, por(c, .55)); };
    // Pilas en los huecos que dejan las naves
    for (const lado of [-1, 1]) for (let s = 12; s < t.largo - 14; s += 13.2) {
      const i = Math.round(s / t.paso), k = libreDe(t, i); if (!urbana(i)) continue; const g = rumbo(i); for (const fila of [0, 1]) { const C = punto(t, i, lado * (t.ancho[k] / 2 + ACERA + 1.7 + fila * 2.8)), b = hacer(C[0], C[2], g, 2.5, 12.2); if (!libre(b, 5.5, .1)) continue; const [lo, hi] = apoyo(b); if (lo < 1 || hi - lo > 1.4) continue; apuntar(b); const n = 1 + Math.floor(r() * (fila ? 4.4 : 3.2)), S = sec(i).gen; for (let q = 0; q < n; q++) contenedor(S, b.x + (r() - .5) * .16, hi - .05 + q * 2.6, b.z + (r() - .5) * .16, g, LONA[Math.floor(r() * 6)]); sol.edificio(b.x, b.z, b.giro, 2.5, 12.2, hi + n * 2.6); }
    }
    // Pasarelas de tuberías que cruzan la calle, con su hilera de luces
    for (const [n, s] of (F.pasarelas || []).entries()) {
      const i = Math.round(s / t.paso), w = t.ancho[libreDe(t, i)] / 2 + 3.2, S = sec(i).gen, g = rumbo(i), H = 8.2, dx = Math.sin(g), dz = Math.cos(g), en = (d, v, h) => { const p = punto(t, i, d, h); return [p[0] + dx * v, p[1], p[2] + dz * v]; }, c = n % 2 ? lin('#1fe0c0') : CL;
      for (const l of [-1, 1]) for (const v of [-1.5, 1.5]) { const p = en(l * w, v, -1); if (t.junto(p[0], p[2], 1)) continue; S.tubo(p, en(l * w, v, H + 2.4), .17, .17, 6, ROJO); S.tubo(en(l * w, v, .4), en(l * w, -v, H), .07, .07, 4, ROJO); }
      for (const v of [-1.5, 1.5]) { for (const h of [H, H + 2.3]) S.tubo(en(-w - 1, v, h), en(w + 1, v, h), .13, .13, 5, ROJO); const m = Math.round(w / 1.6); for (let q = 0; q < m; q++) { const a = -w + q * 2 * w / m, b = a + 2 * w / m; S.tubo(en(a, v, q % 2 ? H : H + 2.3), en(b, v, q % 2 ? H + 2.3 : H), .06, .06, 4, ROJO); } }
      for (const [v, h, R, cc] of [[-.75, .55, .42, BL], [.35, .5, .34, [.10, .30, .32, .4]], [1.0, .42, .22, [.55, .36, .05, .3]]]) S.tubo(en(-w - 9, v, H + h), en(w + 9, v, H + h), R, R, 9, cc);
      for (let d = -w + 2; d < w - 1; d += 2.9) S.caja(...en(d, -1.62, H - .16), 1.5, .13, .10, g, [0, 0, 0], { emi: por(c, 9), base: true }); luzDe(...en(-w * .5, -2, H - 1), c, 520, 30); luzDe(...en(w * .5, -2, H - 1), c, 520, 30); halo(...en(0, -1.7, H), 7, c, .20);
    }
    // Grúas pórtico en el borde del agua: patas, pluma sobre el mar y focos
    for (const [s, lado] of F.porticos || []) {
      const i = Math.round(s / t.paso), w = t.ancho[libreDe(t, i)] / 2, S = sec(i).gen, g = rumbo(i), dx = Math.sin(g), dz = Math.cos(g), H = 34, c = Math.floor(s) % 2 ? ROJO : [.10, .28, .38, .3], en = (d, v, h) => { const p = punto(t, i, lado * (w + d)); return [p[0] + dx * v, t.y[i] + h, p[2] + dz * v]; };
      for (const d of [11, 25]) for (const v of [-8, 8]) { S.tubo(en(d, v, -6), en(d, v * .8, H), .75, .6, 6, c); S.tubo(en(d, v, 9), en(d, -v * .9, 20), .22, .22, 5, c); } for (const d of [11, 25]) for (const h of [9, 20, H]) S.tubo(en(d, -7.6, h), en(d, 7.6, h), .5, .5, 6, c); for (const v of [-6.6, 6.6]) for (const h of [20, H]) S.tubo(en(11, v, h), en(25, v, h), .45, .45, 6, c);
      for (const v of [-2.4, 2.4]) { S.tubo(en(2, v, H), en(66, v, H + 1), .55, .42, 6, c); S.tubo(en(20, v * .5, H + 15), en(62, v, H + 1.4), .14, .14, 4, ACERO); S.tubo(en(20, v * .5, H + 15), en(4, v, H + .5), .14, .14, 4, ACERO); S.tubo(en(25, v, H), en(20, v * .4, H + 15.4), .35, .28, 5, c); } for (let d = 6; d < 64; d += 5) S.tubo(en(d, -2.4, H + .2), en(d + 2.5, 2.4, H + .2), .12, .12, 4, c);
      const K = en(33, 0, H - 4.2); S.caja(K[0], K[1], K[2], 3, 2.7, 2.6, g, BL, { base: true }); S.caja(...en(34.6, 0, H - 3.6), .1, 1.4, 2.2, g, [0, 0, 0], { emi: [5, 4.6, 3.4], base: true }); contenedor(S, ...en(44, 0, H - 15), g, LONA[Math.floor(s) % 6]); for (const v of [-4, 4]) S.tubo(en(44, v, H - 12.4), en(44, v * .4, H), .05, .05, 3, NEGRO);
      for (const [d, v, h] of [[13, -7, H - 1], [13, 7, H - 1], [30, 0, H - 1], [50, 0, H - .4]]) { S.caja(...en(d, v, h), .9, .3, .9, g, [0, 0, 0], { emi: [16, 14, 10], base: true }); halo(...en(d, v, h), 5, [1, .86, .62], .8); } luzDe(...en(8, 0, 16), [1, .84, .60], 1500, 46); halo(...en(20, 0, H + 16), 4, [1, .06, .03], 1.3); S.caja(...en(20, 0, H + 15.6), .4, .4, .4, g, [0, 0, 0], { emi: [14, .5, .2], base: true });
    }
    // Cargueros atracados: casco, cubierta de contenedores y puente con las ventanas encendidas
    for (const [s, lado, nc] of F.cargueros || []) {
      const i = Math.round(s / t.paso), w = t.ancho[libreDe(t, i)] / 2, g = rumbo(i), dx = Math.sin(g), dz = Math.cos(g), S = sec(i), en = (d, v, h) => { const p = punto(t, i, lado * (w + 41 + d)); return [p[0] + dx * v, h, p[2] + dz * v]; }, casco = [[.30, .05, .03, .2], [.03, .10, .15, .2]][nc % 2], L = 150, M = 11;
      const perfil = [[-L / 2, M * .82], [-L / 2 + 12, M], [L / 2 - 34, M], [L / 2 - 14, M * .62], [L / 2, .02]], lin2 = (h, k) => perfil.map(([v, m]) => [v + (v > L / 2 - 20 ? h * .45 : 0), m * k]);
      const banda = (h0, k0, h1, k1, c, o) => { const A = lin2(h0, k0), B = lin2(h1, k1); for (let q = 0; q < A.length - 1; q++) for (const l of [-1, 1]) { const P = [en(l * A[q][1], A[q][0], h0), en(l * A[q + 1][1], A[q + 1][0], h0), en(l * B[q + 1][1], B[q + 1][0], h1), en(l * B[q][1], B[q][0], h1)]; if (l * lado < 0) S.gen.cara(P[1], P[0], P[3], P[2], c, o); else S.gen.cara(P[0], P[1], P[2], P[3], c, o); } }; banda(-2, .82, 1.4, .94, [.30, .06, .04, .1]); banda(1.4, .94, 10.5, 1, casco); banda(10.5, 1, 11.6, 1, BL);
      for (const [h0, k0, h1, k1, c] of [[-2, .82, 1.4, .94, [.30, .06, .04, .1]], [1.4, .94, 10.5, 1, casco], [10.5, 1, 11.6, 1, BL]]) { const v = -L / 2, m = M * .82, P = [en(-m * k0, v, h0), en(m * k0, v, h0), en(m * k1, v, h1), en(-m * k1, v, h1)]; if (lado < 0) S.gen.cara(P[1], P[0], P[3], P[2], c); else S.gen.cara(...P, c); } // el espejo de popa
      { const A = lin2(10.6, 1); for (let q = 0; q < A.length - 1; q++) { const P = [en(-A[q][1], A[q][0], 10.6), en(A[q][1], A[q][0], 10.6), en(A[q + 1][1], A[q + 1][0], 10.6), en(-A[q + 1][1], A[q + 1][0], 10.6)]; if (lado < 0) S.gen.cara(P[3], P[2], P[1], P[0], [.14, .16, .15]); else S.gen.cara(P[0], P[1], P[2], P[3], [.14, .16, .15]); } }
      for (let v = -L / 2 + 36; v < L / 2 - 30; v += 12.7) for (let d = -M + 2; d < M - 1; d += 2.62) { const n = 2 + Math.floor(r() * 4); for (let q = 0; q < n; q++) if (Math.abs(d) > M - 4 || q === n - 1) contenedor(S.gen, ...en(d, v, 10.7 + q * 2.6), g, LONA[Math.floor(r() * 6)]); }
      const b = hacer(...[en(0, -L / 2 + 20, 0)].flatMap(p => [p[0], p[2]]), g, M * 1.75, 12); edificio(S, b, 10.7, 6, T.bandas, { cerca: 0, bajo: 0 }); const c = en(0, -L / 2 + 20, 0); S.gen.caja(c[0], 32.6, c[2], M * 2.3, 2.8, 5, g, BL, { base: true }); S.gen.caja(c[0], 33.4, c[2], M * 2.32, 1.2, 5.1, g, [0, 0, 0], { emi: [1.6, 2.2, 2.2] }); S.gen.tubo(en(0, -L / 2 + 10, 28), en(0, -L / 2 + 10, 39), 2, 1.7, 10, casco);
      for (let v = -L / 2 + 30; v < L / 2 - 16; v += 17) { const p = en(-M + .3, v, 13.4); S.gen.caja(...p, .3, .3, .3, g, [0, 0, 0], { emi: [15, 12, 7], base: true }); halo(...p, 3.4, [1, .80, .50], .75); } luzDe(...en(-M - 8, 0, 16), [1, .78, .5], 1700, 60); luzDe(...en(-M - 8, -L / 2 + 20, 20), [1, .85, .65], 1300, 50); halo(...en(0, -L / 2 + 20, 41), 4, [1, .06, .03], 1.2);
    }
  }

  // --- Viaducto del tranvía, por encima de la avenida ------------------------------
  let tren = null; if (F.viaducto) {
    const [a, b2] = F.viaducto.map(s => Math.round(s / t.paso)), H = 9.2, HOR = [.27, .265, .26];
    for (let q = a; q < b2; q += 40) { const f = Math.min(b2, q + 40), S = sec(q).gen; for (const l of [-1, 1]) { extruir(S, t, q, f, l, [[-t.ancho[libreDe(t, q)] / 2, H - 1.5], [-t.ancho[libreDe(t, q)] / 2 + 2.6, H - 1.5], [-t.ancho[libreDe(t, q)] / 2 + 4.3, H - .5], [-t.ancho[libreDe(t, q)] / 2 + 4.3, H + 1]].reverse().map(p => p), HOR); extruir(S, t, q, f, -l, [[-t.ancho[libreDe(t, q)] / 2 - 4.3, H + 1], [-t.ancho[libreDe(t, q)] / 2 - 4.05, H + 1], [-t.ancho[libreDe(t, q)] / 2 - 4.05, H], [-t.ancho[libreDe(t, q)] / 2, H]].reverse(), HOR); extruir(S, t, q, f, l, [[-t.ancho[libreDe(t, q)] / 2 + 4.32, H + .28], [-t.ancho[libreDe(t, q)] / 2 + 4.32, H + .12]].reverse(), [0, 0, 0], { emi: por(CL, 4) }); } }
    for (let i = a, n = 0; i <= b2; i += Math.round(30 / t.paso), n++) { const S = sec(i).gen, w = t.ancho[libreDe(t, i)] / 2 + 1.5, g = rumbo(i); for (const l of [-1, 1]) { const p = punto(t, i, l * w); if (t.junto(p[0], p[2], 1.4)) continue; S.tubo([p[0], p[1] - 1, p[2]], [p[0], p[1] + H - 1.9, p[2]], .72, .62, 12, HOR); S.caja(p[0], p[1] + .1, p[2], 1.7, 1, 1.7, g, [.5, .27, .03]); } S.caja(...punto(t, i, 0, H - 2.7), w * 2 + 1.5, 1.2, 1.5, g, HOR, { base: true }); for (const d of [-2, 2]) S.caja(...punto(t, i + 7, d, H - 1.58), .2, .07, 5, g, [0, 0, 0], { emi: [7, 8, 8.4], base: true }); luzDe(...punto(t, i + 7, 0, H - 2.4), [.8, .95, 1], 300, 24); }
    tren = { a: a + 8, b: b2 - 8, H };
  }
  return { kit, halos, aparcados, lejanos, tren, linea: CL, crearHalos: (extra = []) => crearResplandores([...halos, ...extra]) };
}

// Tranvía: tres vagones con ventanas encendidas que van y vienen por el viaducto
export function crearTranvia(t, { a, b, H }, matGen, sol, luces, color) {
  const g = new Group(), L = 15, largo = (b - a) * t.paso, V = [];
  for (let k = 0; k < 3; k++) { const m = new Malla(); m.caja(0, .5, 0, 2.7, 3.1, L - .6, 0, [.62, .63, .64, .5]); m.caja(0, .1, 0, 2.3, .45, L - 1.4, 0, NEGRO); for (const l of [-1, 1]) { for (let v = -5.6; v <= 5.7; v += 2.25) m.caja(l * 1.34, 1.75, v, .06, 1.15, 1.85, 0, [0, 0, 0], { emi: [3.4, 2.9, 2.1] }); m.caja(l * 1.36, 1.1, 0, .05, .3, L - .8, 0, [0, 0, 0], { emi: por(color, 2.4) }); } for (const v of [-1, 1]) m.caja(0, 1.6, v * (L / 2 - .3), 1.9, 1.3, .08, 0, [0, 0, 0], { emi: k === 1 ? null : [2.2, 2, 1.6] }); const o = new Mesh(m.geometria(sol, { luces, emi: true }), matGen); g.add(o); V.push(o); }
  return { grupo: g, actualizar(tiempo) { const T = largo / 17 + 7, q = tiempo % (T * 2), ida = q < T, u = Math.min(1, (q % T) / (T - 7)), e = u * u * (3 - 2 * u), s = (ida ? e : 1 - e) * (largo - L * 3) + L * 1.5; V.forEach((o, k) => { const i = a + (s + (k - 1) * L) / t.paso, k0 = libreDe(t, Math.floor(i)), k1 = libreDe(t, Math.floor(i) + 1), f = i - Math.floor(i), m = (c, d) => c + (d - c) * f; o.position.set(m(t.x[k0], t.x[k1]), m(t.y[k0], t.y[k1]) + H, m(t.z[k0], t.z[k1])); o.rotation.y = Math.atan2(m(t.tx[k0], t.tx[k1]), m(t.tz[k0], t.tz[k1])); }); } };
}
