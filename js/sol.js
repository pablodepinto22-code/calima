// Sombra y cielo visibles en cada vértice: árboles, edificios y túnel. Da la luz de lo que queda lejos del coche.
import { suave } from './ruido.js';
import { ZONAS } from './trazado.js';
import { SOL } from './materiales.js';
import { hipo } from './hipo.js';

const TUNEL = ZONAS.indexOf('tunel');
export function crearSol(t) {
  const CA = 10, CE = 40, arb = new Map(), edi = new Map();
  const meter = (m, c, x, z, v) => { const k = Math.floor(x / c) * 4096 + Math.floor(z / c); const l = m.get(k); if (l) l.push(v); else m.set(k, [v]); };
  // Metros hacia dentro del túnel en cada punto del trazado (0 fuera)
  const dentro = new Float32Array(t.n);
  for (let i = 0; i < t.n; i++) if (t.zona[i] === TUNEL) { let a = 0; while (t.zona[(i - a + t.n) % t.n] === TUNEL) a++; let b = 0; while (t.zona[(i + b) % t.n] === TUNEL) b++; dentro[i] = Math.min(a, b) * t.paso; }
  const L = [SOL.x / SOL.y, SOL.z / SOL.y];

  function visible(x, y, z) {
    let v = 1;
    // Árboles: la copa se cruza a la altura de su centro
    const px = x + L[0] * 8, pz = z + L[1] * 8, a = Math.floor(px / CA), b = Math.floor(pz / CA);
    for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) {
      const l = arb.get(i * 4096 + j); if (!l) continue;
      for (const q of l) { const h = q.y + q.centro - y; if (h <= 0) continue; const dx = x + L[0] * h - q.x, dz = z + L[1] * h - q.z, r = (dx * dx + dz * dz) / (q.r * q.r); if (r < 1) v *= .30 + .5 * r; }
    }
    // Edificios: caja orientada
    const c = Math.floor(x / CE), d = Math.floor(z / CE);
    for (let i = c - 1; i <= c + 1; i++) for (let j = d - 1; j <= d + 1; j++) {
      const l = edi.get(i * 4096 + j); if (!l) continue;
      for (const q of l) {
        const ox = x - q.x, oz = z - q.z, lx = ox * q.c - oz * q.s, lz = ox * q.s + oz * q.c, vx = L[0] * q.c - L[1] * q.s, vz = L[0] * q.s + L[1] * q.c;
        let t0 = .4, t1 = q.alto - y; if (t1 <= t0) continue;
        for (const [o, w, m] of [[lx, vx, q.hx], [lz, vz, q.hz]]) { if (Math.abs(w) < 1e-5) { if (Math.abs(o) > m) t1 = -1; continue; } const u = (-m - o) / w, k = (m - o) / w; t0 = Math.max(t0, Math.min(u, k)); t1 = Math.min(t1, Math.max(u, k)); }
        if (t1 > t0) return 0;
      }
    }
    return v;
  }
  function cielo(x, y, z) {
    let v = 1; const a = Math.floor(x / CA), b = Math.floor(z / CA);
    for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) { const l = arb.get(i * 4096 + j); if (l) for (const q of l) { const r = hipo(x - q.x, z - q.z) / (q.r * 2.1); if (r < 1 && q.y + q.centro > y) v *= 1 - .30 * (1 - r); } }
    return Math.max(.38, v);
  }
  return {
    dentro, arbol(x, y, z, r, centro) { meter(arb, CA, x, z, { x, y, z, r, centro }); },
    edificio(x, z, giro, sx, sz, alto) { meter(edi, CE, x, z, { x, z, c: Math.cos(giro), s: Math.sin(giro), hx: sx / 2, hz: sz / 2, alto }); },
    visible, cielo,
    // p, n: listas planas. extra(i): factor de cielo propio (rincones, bases de muro)
    hornear(p, n, { arboles = true, extra = null, bajoTecho = true } = {}) {
      const nv = p.length / 3, o = new Uint8Array(nv * 4);
      for (let i = 0; i < nv; i++) {
        const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2]; let s = 1, c = 1, te = 1;
        if (arboles) { s = visible(x + n[i * 3] * .1, y + .05, z + n[i * 3 + 2] * .1); c = cielo(x, y, z); }
        if (extra) c *= extra(i);
        if (bajoTecho) for (const k of t.cercanos(x, z, 12)) if (dentro[k] && Math.abs(t.x[k] - x) < 1.6 + Math.abs(t.tz[k]) * 12 && y < t.y[k] + 7.6 && y > t.y[k] - 1.5) {
          const dx = x - t.x[k], dz = z - t.z[k]; if (Math.abs(dx * t.tx[k] + dz * t.tz[k]) > 1.2 || Math.abs(-dx * t.tz[k] + dz * t.tx[k]) > t.ancho[k] / 2 + 1) continue;
          te = 1 - suave(1, 9, dentro[k]); c *= 1 - .955 * suave(0, 26, dentro[k]); break;
        }
        o[i * 4] = s * 255; o[i * 4 + 1] = c * 255; o[i * 4 + 2] = te * 255; o[i * 4 + 3] = 255;
      }
      return o;
    },
  };
}
