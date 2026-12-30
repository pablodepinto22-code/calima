// Relieve: se deriva del circuito para que la montaña siempre abrace la carretera.
import { cresta, fbm, mezcla, ruido, suave } from './ruido.js';

// Por zona: altura sobre la calzada, cuánta tierra hay por fuera antes del mar y cuánta roca se levanta.
const RASGOS = {
  puerto: { sube: 0, d0: 13, d1: 16.5, roca: 0, dentro: .25 }, ciudad: { sube: 0, d0: 150, d1: 320, roca: .04, dentro: .4 },
  puente: { fijo: -16, d0: 40, d1: 160, roca: .1, dentro: 0 }, montana: { sube: 0, d0: 190, d1: 470, roca: 1, dentro: 1 },
  tunel: { sube: 26, d0: 260, d1: 520, roca: .9, dentro: 1 }, costa: { sube: -.6, d0: 95, d1: 130, roca: .12, dentro: .5 },
  lava: { sube: .1, d0: 170, d1: 340, roca: .34, dentro: .32 },
};

// Bocas de los túneles (bocas.js): el monte baja hasta su muro y, por fuera, la calzada se mete poco a poco en trinchera
export const MURO = 36; // metros que llega el muro a cada lado del eje
export const frontal = ancho => ancho / 2 + 4.5; // medio ancho del frontal, con sus pilastras
/** Alto del muro sobre la calzada, a d metros del eje */
export const altoMuro = (ancho, d) => { const C = frontal(ancho), a = Math.abs(d); return a <= C ? 11.5 - .9 * (a / C) ** 2 : 9.4 - 1.8 * Math.min(1, (a - C) / (MURO - C)); };
/** La tierra que se apoya detrás: casi un metro por debajo del muro */
export const altoTierra = (ancho, d) => { const C = frontal(ancho), a = Math.abs(d); return mezcla(10.1, 8.5 - 1.8 * Math.max(0, Math.min(1, (a - C) / (MURO - C))), suave(C - 4, C - .5, a)); };

export function crearRelieve(t, ZONAS) {
  const bocas = []; for (let i = 0; i < t.n; i++) { const j = (i + 1) % t.n, a = ZONAS[t.zona[i]] === 'tunel', b = ZONAS[t.zona[j]] === 'tunel'; if (a !== b) bocas.push({ i: j, dir: b ? -1 : 1, campo: !['ciudad', 'puerto'].includes(ZONAS[t.zona[b ? i : j]]) }); }
  let laBoca = null; const hastaBoca = i => { let s = Infinity; laBoca = null; for (const b of bocas) { const q = Math.abs(i - b.i), d = Math.min(q, t.n - q) * t.paso; if (d < s) { s = d; laBoca = b; } } return s; }; // metros por la calzada
  const M = [];
  for (let i = 0; i < t.n; i += 10) {
    const z = ZONAS[t.zona[i]], r = t.ficha.rasgos?.[z] || RASGOS[z];
    M.push({ x: t.x[i], z: t.z[i], h: r.fijo ?? t.y[i] + r.sube, ...r });
  }
  const poli = M.map(m => [m.x, m.z]);
  const esInterior = (x, z) => {
    let d = false;
    for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) {
      const [xi, zi] = poli[i], [xj, zj] = poli[j];
      if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) d = !d;
    }
    return d;
  };

  function cercano(x, z, radio = 90) {
    let m = Infinity, k = -1;
    for (const i of t.cercanos(x, z, radio)) {
      const q = (t.x[i] - x) ** 2 + (t.z[i] - z) ** 2;
      if (q < m) { m = q; k = i; }
    }
    if (k < 0) return null;
    const dx = x - t.x[k], dz = z - t.z[k];
    return { i: k, dist: Math.sqrt(m), d: -dx * t.tz[k] + dz * t.tx[k], zona: ZONAS[t.zona[k]] };
  }

  function altura(x, z, info = {}) {
    let W = 0, h = 0, d0 = 0, d1 = 0, roca = 0, dentro = 0, dmin = Infinity;
    for (const m of M) {
      const q = (m.x - x) ** 2 + (m.z - z) ** 2, w = 1 / (q + 700) ** 2;
      W += w; h += m.h * w; d0 += m.d0 * w; d1 += m.d1 * w; roca += m.roca * w; dentro += m.dentro * w;
      if (q < dmin) dmin = q;
    }
    h /= W; d0 /= W; d1 /= W; roca /= W; dentro /= W;
    const c = cercano(x, z), dist = c ? c.dist : Math.sqrt(dmin), interior = c && c.dist < 40 ? c.d < 0 : esInterior(x, z);
    let e = c ? c.dist - t.ancho[c.i] / 2 : dist - 7;

    const lejos = suave(12, 130, e);
    h += (cresta(x / 210, z / 210) - .52) * 95 * roca * lejos + (fbm(x / 38, z / 38, 3) - .5) * 9 * (roca + .12) * suave(6, 40, e);
    if (interior) h += suave(50, 330, e) * 62 * dentro;
    else h = mezcla(h, -14, suave(d0, d1, e + (ruido(x / 60, z / 60) - .5) * (d1 - d0) * .5));

    if (c && c.zona !== 'puente') {
      const via = t.y[c.i] - Math.max(-9, Math.min(9, c.d)) * Math.tan(t.peralte[c.i]);
      const sb = bocas.length ? hastaBoca(c.i) : Infinity;
      if (c.zona === 'tunel') h = mezcla(h, mezcla(t.y[c.i] + altoTierra(t.ancho[c.i], c.d), Math.max(h, t.y[c.i] + 13 + ruido(x / 12, z / 12) * 5), suave(0, 26, sb)), suave(88, 36, c.dist)); else {
        const zanja = sb < 58 && laBoca.campo ? suave(58, 3, sb) * suave(88, 40, c.dist) : 0; if (zanja > 0) h = mezcla(h, via + altoTierra(t.ancho[c.i], c.d) * suave(6, 30, e), zanja);
        const libre = suave(28, 80, t.holgura[c.i] / 2), n = ruido(x / 17, z / 17), fino = ruido(x / 5.5, z / 5.5);
        const corte = (interior ? 13 : -9) * (1 - zanja) * roca * libre * (.45 + 1.1 * n) * (1 - suave(60, 170, e));
        const llano = roca > .3 ? 1.6 : 12;
        h = mezcla(via - .12, h + corte + (fino - .5) * 2.4 * roca, suave(llano, llano + (roca > .3 ? 8 : 26), e));
      }
    }
    // Atajos: la tierra se allana a su paso. Entre dos vías manda la que esté más cerca
    const b = t.junto(x, z, 30);
    if (b && b.e < 12) {
      const vb = b.a.y[b.i] - Math.max(-6, Math.min(6, b.d)) * Math.tan(b.a.peralte[b.i]) - .12, wb = 1 - suave(1.4, 9 + 3 * ruido(x / 14, z / 14), b.e), lisa = c && c.zona !== 'puente' && c.zona !== 'tunel', wm = lisa ? 1 - suave(1.6, 9.6, e) : 0;
      if (!(lisa && e <= 0)) { const vm = lisa ? t.y[c.i] - Math.max(-9, Math.min(9, c.d)) * Math.tan(t.peralte[c.i]) - .12 : vb, pb = wb / Math.max(.05, b.e), pm = wm / Math.max(.05, e); if (wb > 0) h = mezcla(h, b.e <= 0 ? vb : (vb * pb + vm * pm) / (pb + pm), wb); }
    }
    info.eb = b ? b.e : 99; info.e = e; info.zona = c ? c.zona : null; info.interior = interior; info.roca = roca; info.cerca = c;
    return h;
  }
  // Rectángulo que contiene la isla entera
  const caja = { X0: Math.min(...M.map(m => m.x - m.d1)) - 80, X1: Math.max(...M.map(m => m.x + m.d1)) + 80, Z0: Math.min(...M.map(m => m.z - m.d1)) - 80, Z1: Math.max(...M.map(m => m.z + m.d1)) + 80 };
  return { altura, cercano, caja, bocas, hastaBoca };
}
