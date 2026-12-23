// Lámparas fijas (túnel). Se hornean por vértice en bytes: 255 equivale a 8.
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
  hornear(p, n) {
    const o = new Float32Array(p.length);
    let kx = NaN, kz = NaN, L = [];
    for (let i = 0; i < p.length; i += 3) {
      const a = Math.floor(p[i] / 50), b = Math.floor(p[i + 2] / 50);
      if (a !== kx || b !== kz) { L = this.cerca(p[i], p[i + 2]); kx = a; kz = b; }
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
