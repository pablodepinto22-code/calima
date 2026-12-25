// Árboles de la orilla en los circuitos sueltos: están pegados al borde, y un golpe serio contra el talud a su altura los tumba.
// Sin gráficos: el dibujo y la partida usan la misma lista, así que coinciden siempre.
import { indiceDe, posicionEn, ZONAS } from './trazado.js';
import { azar } from './ruido.js';

const CADA = { montana: [15, 20], costa: [30, 34], lava: [38, 40], ciudad: [44, 40] };
const SP = { pinar: [2, 0, 1, 2], niebla: [3, 0, 1, 0], malpais: [1, 0, 1, 2] };
const hechas = new WeakMap();

/** Lista de { sp, x, z, y, s, lado, talla, rot, tinte }. `fuera` lo pone el dibujo si ahí ya hay una casa */
export function arbolesDeOrilla(t, postes) {
  if (hechas.has(t.x)) return hechas.get(t.x);
  const r = azar(5150), L = [], lejos = (a, b) => { const q = Math.abs(a - b) % t.largo; return Math.min(q, t.largo - q); }, grandes = t.ficha.derrumbes || [];
  for (const lado of [-1, 1]) for (let s = 120 + r() * 20; s < t.largo - 60;) {
    const i = indiceDe(t, s), q = CADA[ZONAS[t.zona[i]]]; if (!q) { s += 12; continue; }
    const d = lado * (t.ancho[i] / 2 + 1.55 + r() * .5), P = posicionEn(t, s, d), az = Math.floor(r() * 4), sp = ZONAS[t.zona[i]] === 'ciudad' ? 2 : SP[t.ficha.paisaje][az], a = { sp, x: P.x, y: P.y, z: P.z, s, lado, talla: .85 + r() * .4, rot: r() * 6.283, tinte: .82 + r() * .36, fuera: false };
    let libre = !t.junto(P.x, P.z, 3) && !grandes.some(g => lejos(g.s, s) < 26) && !postes.some(f => f.via === t && f.lado === lado && lejos(f.s, s) < 4);
    for (let k = -5; k <= 5 && libre; k++) if (t.abierto.barrera[lado][(i + k + t.n) % t.n]) libre = false;
    if (libre) L.push(a); s += libre ? q[0] + r() * q[1] : 7;
  }
  hechas.set(t.x, L); return L;
}
/** El árbol de ese lado más cercano a `s`, si está a menos de `m` metros y sigue en pie */
export function arbolEn(t, L, s, lado, m) {
  let mejor = null, d = m; for (const a of L) { if (a.lado !== lado || a.fuera || a.suelto) continue; let q = Math.abs(a.s - s) % t.largo; q = Math.min(q, t.largo - q); if (q < d) { d = q; mejor = a; } } return mejor;
}
