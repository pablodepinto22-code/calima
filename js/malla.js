// Acumulador de geometría: une muchas piezas en una sola malla. El cuarto valor del color es cuánto metal lleva; `oc` es el cielo que ve.
import { BufferAttribute, BufferGeometry, Float32BufferAttribute } from './three.min.js';
import { hipo } from './hipo.js';

// Normales en cuatro bytes y brillos en media precisión: menos memoria y menos datos por vértice para la gráfica
const normales = v => { const n = v.length / 3, d = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) d[i * 4 + k] = Math.round(Math.max(-1, Math.min(1, v[i * 3 + k])) * 127); return new BufferAttribute(d, 4, true); };
const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
/** Número positivo en media precisión */
export const media = v => { f32[0] = Math.min(65000, Math.max(0, v)); const b = u32[0], e = (b >>> 23) - 112; return e <= 0 ? 0 : e << 10 | b >>> 13 & 1023; };
const brillos = v => { const n = v.length / 3, d = new Uint16Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) if (v[i * 3 + k]) d[i * 4 + k] = media(v[i * 3 + k]); const a = new BufferAttribute(d, 4); a.isFloat16BufferAttribute = true; return a; };

export class Malla {
  constructor() { this.p = []; this.n = []; this.uv = []; this.c = []; this.e = []; this.k = []; this.m = []; this.o = []; this.oc = 1; this.s = []; }
  /** Lo que dibuja `f` es de la pieza p: cuando la física la suelte, se irá con ella (sueltas.js) */
  parte(p, f) { const a = this.k.length; f(); this.s.push({ p, a, b: this.k.length }); }
  get vacia() { return !this.k.length; }
  /** Pone al final del índice los triángulos con los tres lados por debajo de `lado` metros. De lejos se dibuja solo el principio: `grandes`, en userData. Lo que da luz y lo que se puede soltar cuentan como grande */
  ordenar(lado) {
    const { k, p, e, s } = this, n = k.length / 3, va = new Uint8Array(n), D = [], M = [], l2 = lado * lado; for (const q of s) { const a = D.length; for (let i = q.a; i < q.b; i++) D.push(k[i]); va.fill(1, q.a / 3, q.b / 3); q.a = a; q.b = D.length; }
    const largo = (a, b) => (p[a] - p[b]) ** 2 + (p[a + 1] - p[b + 1]) ** 2 + (p[a + 2] - p[b + 2]) ** 2;
    for (let i = 0; i < n; i++) if (!va[i]) { const a = k[i * 3] * 3, b = k[i * 3 + 1] * 3, c = k[i * 3 + 2] * 3; (e[a] || e[a + 1] || e[a + 2] || largo(a, b) > l2 || largo(b, c) > l2 || largo(c, a) > l2 ? D : M).push(k[i * 3], k[i * 3 + 1], k[i * 3 + 2]); }
    this.grandes = D.length; for (const v of M) D.push(v); this.k = D; return this;
  }
  vertice(x, y, z, nx, ny, nz, u, v, col, emi) {
    this.p.push(x, y, z); this.n.push(nx, ny, nz); this.uv.push(u, v);
    this.c.push(col[0], col[1], col[2]); this.e.push(emi ? emi[0] : 0, emi ? emi[1] : 0, emi ? emi[2] : 0);
    this.m.push(col[3] || 0); this.o.push(this.oc);
    return this.p.length / 3 - 1;
  }
  // a, b, c, d en sentido antihorario vistos desde fuera
  cara(a, b, c, d, col, { uv = [0, 0, 1, 1], emi = null, pie = 1, cima = 1 } = {}) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = hipo(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    this.oc = pie;
    const i = this.vertice(...a, nx, ny, nz, uv[0], uv[1], col, emi);
    this.vertice(...b, nx, ny, nz, uv[2], uv[1], col, emi);
    this.oc = cima;
    this.vertice(...c, nx, ny, nz, uv[2], uv[3], col, emi);
    this.vertice(...d, nx, ny, nz, uv[0], uv[3], col, emi); this.oc = 1;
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
    a('position', this.p, 3); g.setAttribute('normal', normales(this.n)); a('uv', this.uv, 2); a('color', this.c, 3); if (emi) g.setAttribute('aEmi', brillos(this.e));
    const s = sol.hornear(this.p, this.n, { arboles, extra: i => this.o[i] }); for (let i = 0; i < this.m.length; i++) s[i * 4 + 3] = 255 * (1 - this.m[i]);
    g.setAttribute('aSol', new BufferAttribute(s, 4, true)); if (luces) g.setAttribute('aLuz', new BufferAttribute(luces.hornear(this.p, this.n), 3, true));
    g.setIndex(this.k); g.computeBoundingSphere(); if (this.s.length) g.userData.sueltas = this.s; if (this.grandes < this.k.length) g.userData.grandes = this.grandes;
    for (const k of ['p', 'n', 'uv', 'c', 'e', 'k', 'm', 'o']) this[k] = null; // ya no hacen falta, y ocupan varias veces más que la malla
    return g;
  }
}
