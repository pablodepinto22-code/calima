// Acumulador de geometría: une muchas piezas en una sola malla. El cuarto valor del color es cuánto metal lleva; `oc` es el cielo que ve.
import { BufferAttribute, BufferGeometry, Float32BufferAttribute } from './three.min.js';

export class Malla {
  constructor() { this.p = []; this.n = []; this.uv = []; this.c = []; this.e = []; this.k = []; this.m = []; this.o = []; this.oc = 1; }
  get vacia() { return !this.k.length; }
  vertice(x, y, z, nx, ny, nz, u, v, col, emi) {
    this.p.push(x, y, z); this.n.push(nx, ny, nz); this.uv.push(u, v);
    this.c.push(col[0], col[1], col[2]); this.e.push(emi ? emi[0] : 0, emi ? emi[1] : 0, emi ? emi[2] : 0);
    this.m.push(col[3] || 0); this.o.push(this.oc);
    return this.p.length / 3 - 1;
  }
  // a, b, c, d en sentido antihorario vistos desde fuera
  cara(a, b, c, d, col, { uv = [0, 0, 1, 1], emi = null, pie = 1 } = {}) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    this.oc = pie;
    const i = this.vertice(...a, nx, ny, nz, uv[0], uv[1], col, emi);
    this.vertice(...b, nx, ny, nz, uv[2], uv[1], col, emi);
    this.oc = 1;
    this.vertice(...c, nx, ny, nz, uv[2], uv[3], col, emi);
    this.vertice(...d, nx, ny, nz, uv[0], uv[3], col, emi);
    this.k.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  // Caja con base en y, girada `r` alrededor del eje vertical. uvs: función (cara, ancho, alto) -> uv
  caja(x, y, z, sx, sy, sz, r, col, { emi = null, uvs = null, tapa = true, colTapa = null, base = false, pie = 1 } = {}) {
    const co = Math.cos(r), se = Math.sin(r), hx = sx / 2, hz = sz / 2;
    const P = (a, b, c) => [x + a * co + c * se, y + b, z - a * se + c * co];
    const lados = [[-hx, hz, hx, hz], [hx, hz, hx, -hz], [hx, -hz, -hx, -hz], [-hx, -hz, -hx, hz]];
    lados.forEach(([x0, z0, x1, z1], i) => this.cara(P(x0, 0, z0), P(x1, 0, z1), P(x1, sy, z1), P(x0, sy, z0), col, { emi, pie, uv: uvs ? uvs(i, i % 2 ? sz : sx, sy) : undefined }));
    if (tapa) this.cara(P(-hx, sy, hz), P(hx, sy, hz), P(hx, sy, -hz), P(-hx, sy, -hz), colTapa || col, { emi: colTapa ? null : emi, uv: [0, 0, 0, 0] });
    if (base) this.cara(P(-hx, 0, -hz), P(hx, 0, -hz), P(hx, 0, hz), P(-hx, 0, hz), col, { emi, uv: [0, 0, 0, 0] });
  }
  // Tubo entre dos puntos
  tubo(a, b, r0, r1, lados, col, emi = null) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d); d[0] /= l; d[1] /= l; d[2] /= l;
    const q = Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0];
    let u = [d[1] * q[2] - d[2] * q[1], d[2] * q[0] - d[0] * q[2], d[0] * q[1] - d[1] * q[0]];
    const m = Math.hypot(...u); u = u.map(v => v / m);
    const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
    const i0 = this.p.length / 3;
    for (let i = 0; i <= lados; i++) {
      const t = i / lados * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
      const n = [u[0] * c + w[0] * s, u[1] * c + w[1] * s, u[2] * c + w[2] * s];
      this.vertice(a[0] + n[0] * r0, a[1] + n[1] * r0, a[2] + n[2] * r0, ...n, i / lados, 0, col, emi);
      this.vertice(b[0] + n[0] * r1, b[1] + n[1] * r1, b[2] + n[2] * r1, ...n, i / lados, 1, col, emi);
    }
    for (let i = 0; i < lados; i++) { const k = i0 + i * 2; this.k.push(k, k + 2, k + 3, k, k + 3, k + 1); }
  }
  // sol: horneador de sol.js. luces: lámparas. emi/color: si el material los usa.
  geometria(sol, { luces = null, emi = false, arboles = true } = {}) {
    const g = new BufferGeometry(), a = (n, v, k) => g.setAttribute(n, new Float32BufferAttribute(v, k));
    a('position', this.p, 3); a('normal', this.n, 3); a('uv', this.uv, 2); a('color', this.c, 3); if (emi) a('aEmi', this.e, 3);
    const s = sol.hornear(this.p, this.n, { arboles, extra: i => this.o[i] }); for (let i = 0; i < this.m.length; i++) s[i * 4 + 3] = 255 * (1 - this.m[i]);
    g.setAttribute('aSol', new BufferAttribute(s, 4, true)); if (luces) g.setAttribute('aLuz', new BufferAttribute(luces.hornear(this.p, this.n), 3, true));
    g.setIndex(this.k); g.computeBoundingSphere();
    return g;
  }
}
