// Luces fijas del mundo. Se hornean por vértice; las más próximas también iluminan los coches en directo.
import { N_FAROLAS, uniformes } from './materiales.js';

export class Luces {
  constructor() { this.lista = []; this.celdas = new Map(); }
  // color lineal ya multiplicado por la intensidad; farola: también ilumina los coches
  poner(x, y, z, r, g, b, { alcance = 42, farola = true } = {}) {
    const l = { x, y, z, r, g, b, alcance, farola };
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
    return o;
  }
  // Sube a la GPU las farolas más útiles para la zona del coche
  actualizar(x, y, z) {
    const c = this.cerca(x, z).filter(l => l.farola);
    for (const l of c) l.q = (l.x - x) ** 2 + (l.y - y) ** 2 + (l.z - z) ** 2;
    c.sort((a, b) => a.q - b.q);
    for (let i = 0; i < N_FAROLAS; i++) {
      const l = c[i], p = uniformes.uFarolas.value[i], q = uniformes.uFarolasColor.value[i];
      if (l) { p.set(l.x, l.y, l.z); q.set(l.r, l.g, l.b); } else { p.set(0, -9999, 0); q.set(0, 0, 0); }
    }
  }
}
