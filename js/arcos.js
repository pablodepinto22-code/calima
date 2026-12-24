// Arcos de las pruebas con sitios marcados: los radares y las puertas contra el reloj. El siguiente brilla y los pasados se apagan.
import { BufferAttribute, BufferGeometry, Group, Mesh, MeshBasicMaterial } from './three.min.js';

const VERDE = [.16, .86, .74], AMBAR = [1, .62, .10], ROJO = [1, .20, .24], NEGRO = [.05, .05, .08], BLANCO = [.95, .93, .86];
function caja(o, x, y, z, w, h, l, c) { // centrada en x y z, con base en y
  const X = [x - w / 2, x + w / 2], Y = [y, y + h], Z = [z - l / 2, z + l / 2]; for (const [a, b, d, e, k] of [[[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1], 1], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0], .8], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1], .7], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0], .7], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0], 1.15], [[1, 0, 1], [0, 0, 1], [0, 0, 0], [1, 0, 0], .5]]) { const n = o.p.length / 3; for (const q of [a, b, d, e]) { o.p.push(X[q[0]], Y[q[1]], Z[q[2]]); o.c.push(c[0] * k, c[1] * k, c[2] * k); } o.i.push(n, n + 1, n + 2, n, n + 2, n + 3); }
}
function forma(ancho, radar) {
  const o = { p: [], c: [], i: [] }, m = ancho / 2 + .9, A = 6.4;
  for (const l of [-1, 1]) { caja(o, l * m, -.5, 0, .5, A + .5, .5, NEGRO); for (let k = 0; k < 4; k++) caja(o, l * m, .5 + k * 1.45, 0, .62, .7, .62, radar ? (k % 2 ? BLANCO : ROJO) : (k % 2 ? BLANCO : VERDE)); }
  caja(o, 0, A, 0, m * 2 + .5, .5, .5, NEGRO); const N = Math.floor(m * 2 / 1.5);
  if (radar) { for (let k = 0; k < N; k++) caja(o, (k - (N - 1) / 2) * 1.5, A + .1, 0, .7, .3, .62, k % 2 ? AMBAR : BLANCO); for (const l of [-1, 1]) { caja(o, l * m * .42, A - 1.05, 0, 1.5, 1.0, .9, NEGRO); caja(o, l * m * .42, A - .85, -.5, .62, .62, .2, AMBAR); } }
  else { caja(o, 0, A + .5, 0, m * 1.1, 1.3, .4, VERDE); for (let k = -2; k <= 2; k++) caja(o, k * m * .2, A + .75, 0, m * .08, .8, .5, BLANCO); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(o.p), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(o.c), 3)); g.setIndex(o.i); return g;
}
export function crearArcos(escena) {
  const mat = k => new MeshBasicMaterial({ vertexColors: true, color: [k, k, k].reduce((a, v) => a * 256 + Math.round(v * 255), 0) }), espera = mat(.62), sigue = mat(1), pasado = mat(.26), foto = new MeshBasicMaterial({ color: 0xffffff }); sigue.color.setScalar(1.35); foto.color.setScalar(3); let grupo = null, L = [], destello = [];
  const quitar = () => { if (grupo) { escena.remove(grupo); for (const m of L) m.geometry.dispose(); } grupo = null; L = []; };
  return {
    poner(carrera) {
      quitar(); const S = carrera.radares || carrera.puertas; if (!S) return; grupo = new Group(); // en la meta ya hay un pórtico
      S.forEach((q, k) => { const m = new Mesh(forma(q.ancho, !!carrera.radares), espera); m.position.set(q.x, q.y, q.z); m.rotation.y = Math.atan2(q.tx, q.tz); m.visible = k < S.length - 1; m.updateMatrix(); m.matrixAutoUpdate = false; L.push(m); grupo.add(m); }); destello = L.map(() => 0); escena.add(grupo);
    },
    flash(n) { if (L[n]) destello[n] = .16; },
    actualizar(carrera, dt) { if (!grupo) return; const va = carrera.radares ? carrera.jugador.radar : carrera.puerta; L.forEach((m, k) => { destello[k] = Math.max(0, destello[k] - dt); m.material = destello[k] > 0 ? foto : k < va ? pasado : k === va ? sigue : espera; }); },
  };
}
