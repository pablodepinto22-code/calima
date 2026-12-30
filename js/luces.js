// Lámparas fijas (túnel). Se hornean por vértice en bytes: 255 equivale a 8.
import { hipo } from './hipo.js';
const LADO = 12.5;
export class Luces {
  constructor() { this.lista = []; this.celdas = new Map(); }
  // color lineal ya multiplicado por la intensidad
  poner(x, y, z, r, g, b, { alcance = 42 } = {}) {
    const l = { x, y, z, r, g, b, alcance };
    this.lista.push(l);
    const k = Math.floor(x / 50) + ',' + Math.floor(z / 50);
    if (!this.celdas.has(k)) this.celdas.set(k, []);
    this.celdas.get(k).push(l);
  }
  cerca(x, z) {
    const s = [], a = Math.floor(x / 50), b = Math.floor(z / 50);
    for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) { const l = this.celdas.get(i + ',' + j); if (l) s.push(...l); }
    return s;
  }
  // Las que alcanzan una casilla de 12,5 m: alguna de sus esquinas o su interior
  casilla(a, b) {
    const F = this.finas ||= new Map(); if (this.cuantas !== this.lista.length) { F.clear(); this.cuantas = this.lista.length; } const k = a * 65536 + b, l = F.get(k); if (l) return l;
    const x0 = a * LADO, z0 = b * LADO, s = this.cerca(x0 + 1, z0 + 1).filter(q => hipo(Math.max(x0 - q.x, 0, q.x - x0 - LADO), Math.max(z0 - q.z, 0, q.z - z0 - LADO)) < q.alcance + .01); F.set(k, s); return s;
  }
  /** Lo mismo que hornear en un solo punto que mira hacia arriba, y solo el rojo: no crea nada */
  rojo(x, y, z) {
    let o = 0; for (const l of this.casilla(Math.floor(x / LADO), Math.floor(z / LADO))) { const dx = l.x - x, dy = l.y - y, dz = l.z - z, d2 = dx * dx + dy * dy + dz * dz, al = l.alcance * l.alcance; if (d2 > al) continue; o += l.r * (Math.max(0, dy / (Math.sqrt(d2) + .01)) * .9 + .1) / (d2 + 8) * (1 - d2 / al) ** 2 * .3183; }
    return Math.floor(Math.min(255, o / 8 * 255 + .5));
  }
  hornear(p, n) {
    // Por casillas de 12,5 m se guardan solo las lámparas que alcanzan alguna de sus esquinas o su interior
    const o = new Float32Array(p.length);
    let kx = NaN, kz = NaN, L = [];
    for (let i = 0; i < p.length; i += 3) {
      const a = Math.floor(p[i] / LADO), b = Math.floor(p[i + 2] / LADO);
      if (a !== kx || b !== kz) { L = this.casilla(a, b); kx = a; kz = b; }
      for (const l of L) {
        const dx = l.x - p[i], dy = l.y - p[i + 1], dz = l.z - p[i + 2], d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > l.alcance * l.alcance) continue;
        const d = Math.sqrt(d2) + .01, c = (dx * n[i] + dy * n[i + 1] + dz * n[i + 2]) / d;
        const f = (Math.max(0, c) * .9 + .1) / (d2 + 8) * (1 - d2 / (l.alcance * l.alcance)) ** 2 * .3183;
        o[i] += l.r * f; o[i + 1] += l.g * f; o[i + 2] += l.b * f;
      }
    }
    const u = new Uint8Array(o.length); for (let i = 0; i < o.length; i++) u[i] = Math.min(255, o[i] / 8 * 255 + .5);
    return u;
  }
}
