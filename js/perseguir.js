// Conducir por la ciudad hacia un sitio o detrás de alguien: por las calles, frenando en los cruces y sin empotrarse. Lo usan quienes te buscan o te retan. Solo reglas.
const PASO = 5, ac = (v, a, b) => Math.min(b, Math.max(a, v)), envolver = a => Math.atan2(Math.sin(a), Math.cos(a));
export const nuevosMandos = () => ({ gas: 0, freno: 0, giro: 0, mano: false, nitro: false, firme: true });

/** ¿Se puede ir recto de un punto a otro sin salirse de la calzada ni subirse a una casa? */
export function despejado(P, a, b) { const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / 5); for (let i = 1; i < n; i++) { const f = P.en(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n); if (f !== 1 && f !== 2) return false; } return true; }

/** g: lo que recuerda quien conduce ({ camino, k, repasa, quieto }). meta: { x, z } y, si se mueve, { vx, vz }. tope: a cuánto quiere ir. carril: metros a la derecha del eje. frena: lo que se atreve a frenar */
export function perseguir(P, g, c, meta, dt, { tope = 30, carril = 0, embiste = false, cada = .8, agarre = 13 } = {}) {
  const M = g.mandos, d = Math.hypot(meta.x - c.x, meta.z - c.z), sn = Math.sin(c.rumbo), co = Math.cos(c.rumbo);
  if ((g.mira = (g.mira || 0) - dt) <= 0) { g.mira = .25; g.ve = d < 60 && despejado(P, c, meta); }
  // Con la vía libre va derecho, un poco por delante de donde está
  let x, z, vMax = tope; if (g.ve) { const T = embiste ? ac(d / Math.max(12, c.vel), 0, .9) : 0; x = meta.x + (meta.vx || 0) * T; z = meta.z + (meta.vz || 0) * T; g.camino = null; }
  else {
    if (!g.camino || (g.repasa -= dt) <= 0) { g.repasa = cada + d / 260; g.camino = P.camino(c.x, c.z, meta.x, meta.z); g.k = 0;
      // En los cruces se corta por donde se pueda ir recto: el camino da un rodeo hasta el eje de la calle
      const L = g.camino; let s = 0, q = 0; for (let i = 1; i < L.length && s < 38; i++) { s += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); if (s > 9 && despejado(P, c, { x: L[i][0], z: L[i][1] })) q = i; } if (q > 1) g.camino = [[c.x, c.z], ...L.slice(q)]; }
    const L = g.camino; if (L.length < 2) { M.gas = 0; M.freno = .5; M.giro = 0; M.nitro = false; return M; }
    // Se adelanta por el camino hasta lo que alcanza la vista y, de paso, mide las curvas que vienen
    while (g.k < L.length - 2) { const a = L[g.k], b = L[g.k + 1]; if ((c.x - b[0]) * (b[0] - a[0]) + (c.z - b[1]) * (b[1] - a[1]) > 0 || Math.hypot(b[0] - a[0], b[1] - a[1]) < .1) g.k++; else break; }
    // El camino se mira de cinco en cinco metros: así un quiebro del dibujo no parece una curva
    const mira = 6 + c.vel * .46, lejos = Math.min(90, 22 + c.vel * c.vel / 17); let i = g.k + 1, ax = c.x, az = c.z, r1 = null, r0 = null; x = L[L.length - 1][0]; z = L[L.length - 1][1]; let hecho = false;
    { const [px, pz] = L[g.k], [bx, bz] = L[g.k + 1], l = Math.hypot(bx - px, bz - pz) || 1, f = ac(((c.x - px) * (bx - px) + (c.z - pz) * (bz - pz)) / (l * l), 0, 1); ax = px + (bx - px) * f; az = pz + (bz - pz) * f; } let queda = 0, ux = ax, uz = az;
    for (let s = PASO; s < lejos && i < L.length; s += PASO) {
      let falta = PASO; while (i < L.length) { const l = Math.hypot(L[i][0] - ax, L[i][1] - az); if (l >= falta) { ax += (L[i][0] - ax) * falta / l; az += (L[i][1] - az) * falta / l; falta = 0; break; } falta -= l; ax = L[i][0]; az = L[i][1]; i++; } if (falta) break;
      const l = Math.hypot(ax - ux, az - uz) || 1, tx = (ax - ux) / l, tz = (az - uz) / l, r = Math.atan2(tx, tz); ux = ax; uz = az;
      if (!hecho && s >= mira) { x = ax - tz * carril; z = az + tx * carril; hecho = true; }
      if (r0 !== null) { const a = Math.abs(envolver(r - r0)); if (a > .12) { const v = Math.sqrt(agarre * Math.max(9.5, 2 * PASO / a * 1.15)); queda = Math.max(0, s - PASO * 2 - 3); vMax = Math.min(vMax, Math.sqrt(v * v + 2 * 9.5 * queda)); } } r0 = r1; r1 = r;
    }
  }
  const error = -envolver(Math.atan2(x - c.x, z - c.z) - c.rumbo); if (Math.abs(error) > .35) vMax = Math.min(vMax, Math.max(Math.abs(error) > 1 ? 6 : 7, c.vel * (1.15 - Math.abs(error) * .5)));
  // Si se ha dado la vuelta o se ha clavado, sale marcha atrás
  g.gira = Math.abs(error) > .9 ? (g.gira || 0) + dt : 0; if (g.gira > 4.5) { g.gira = 0; g.quieto = 9; } // dando vueltas sin llegar
  g.quieto = g.quieto > 8 ? 9 : c.vel < 1.6 && d > 7 ? (g.quieto || 0) + dt : Math.max(0, (g.quieto || 0) - dt * 2); if (g.quieto > 1.3) { g.atras = 1.5; g.quieto = 0; } if (g.atras > 0) { g.atras -= dt; M.gas = 0; M.freno = g.atras > 1.4 ? 0 : 1; /* hay que soltarlo antes para que entre la marcha atrás */ M.giro = -Math.sign(error) || 1; M.mano = M.nitro = false; return M; }
  const ex = c.vel - vMax; M.giro = ac(error * (2.3 + c.vel * .02), -1, 1); M.gas = ex < 0 ? ac(-ex * .4, .15, 1) : 0; M.freno = ex > 1.2 ? ac(ex / 5, .12, 1) : 0; M.mano = false; M.nitro = ex < -9 && c.vel > 18 && Math.abs(error) < .12; return M;
}
