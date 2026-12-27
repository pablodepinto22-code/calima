// Farolas que se tumban: el dibujo de sus postes y la luz que se apaga al caer. Vale para la ciudad y para los circuitos de la isla.
import { BufferAttribute, DynamicDrawUsage, InstancedMesh, Matrix4, Quaternion, Vector3 } from './three.min.js';
import { uniformes } from './materiales.js';
import { Malla } from './malla.js';
import { SUELTA } from './destruccion.js';
import { gemelo } from './quieto.js';

const G = [.30, .32, .33, .7], ZONA = 260;
// Poste centrado en su eje; el brazo sale hacia +x, sobre la calzada
function forma(m, { luz, brazo }) {
  m.tubo([0, -4.4, 0], [0, -3.1, 0], .16, .15, 8, G); m.tubo([0, -4.4, 0], [0, 4.3, 0], .11, .075, 8, G); m.tubo([0, 4.3, 0], [brazo, 4.85, 0], .06, .045, 6, G); m.caja(brazo, 4.75, 0, .8, .13, .34, 0, G, { base: true });
  m.caja(brazo, 4.70, 0, .62, .05, .28, 0, luz ? [0, 0, 0] : [.5, .48, .42], { emi: luz ? [15 * luz, 10 * luz, 5.4 * luz] : null, base: true });
}

/**
 * piezas: las de tipo farola. focos: [x, y, z] de cada una, en el mismo orden (vacío de día).
 * halo(k, encendida): apaga el resplandor de la farola k
 */
export function crearPostes(piezas, focos, mat, sol, { luz = 1, brazo = 3, halo = () => {} } = {}) {
  mat = gemelo(mat); const lotes = new Map(), mallas = [], m = new Malla(); forma(m, { luz, brazo }); const nv = m.p.length, g = m.geometria(sol, { emi: true }); g.setAttribute('aLuz', new BufferAttribute(new Uint8Array(nv).fill(luz ? 3 : 0), 3, true));
  piezas.forEach((p, k) => { const c = Math.floor(p.x0 / ZONA) + ',' + Math.floor(p.z0 / ZONA); if (!lotes.has(c)) lotes.set(c, []); lotes.get(c).push([p, k]); });
  const M = new Matrix4(), V = new Vector3(), Q = new Quaternion(), UNO = new Vector3(1, 1, 1), sitio = new Map(), pon = (x, y, z, q) => M.compose(V.set(x, y, z), Q.set(q[0], q[1], q[2], q[3]), UNO);
  for (const l of lotes.values()) {
    const I = new InstancedMesh(g, mat, l.length); I.instanceMatrix.setUsage(DynamicDrawUsage); I.matrixAutoUpdate = false; I.castShadow = !luz;
    l.forEach(([p, k], i) => { I.setMatrixAt(i, pon(p.x0, p.y0, p.z0, p.q0)); sitio.set(p.k, { I, i, k, quieta: false }); }); I.computeBoundingSphere(); I.boundingSphere.radius += 25; mallas.push(I);
  }
  const caidas = new Map(); let E = null; // por orden de caída: las últimas mandan en los charcos de luz
  function apagar(s, encendida) { const f = focos[s.k]; if (!f) return; f[3] = encendida ? 0 : 1; halo(s.k, encendida); if (encendida) caidas.delete(s); else { caidas.delete(s); caidas.set(s, f); } let n = 0; const L = [...caidas.values()].slice(-uniformes.uFundidas.value.length); for (const u of uniformes.uFundidas.value) { const q = L[n++]; if (q) u.set(q[0], q[1], q[2], 1); else u.w = 0; } }
  const movidas = new Map();
  return {
    mallas,
    actualizar(D) {
      if (D !== E) { for (const [p, s] of movidas) { s.I.setMatrixAt(s.i, pon(p.x0, p.y0, p.z0, p.q0)); s.I.instanceMatrix.needsUpdate = true; s.quieta = false; apagar(s, true); } movidas.clear(); E = D; }
      if (!D) return; for (const p of D.activas) if (p.tipo === 'farola' && !movidas.has(p)) { const s = sitio.get(p.k); movidas.set(p, s); apagar(s, false); }
      for (const [p, s] of movidas) { const suelta = p.estado === SUELTA; if (s.quieta && !suelta) continue; s.quieta = !suelta; s.I.setMatrixAt(s.i, p.estado === 2 ? M.makeScale(0, 0, 0) : pon(p.x, p.y, p.z, p.q)); s.I.instanceMatrix.needsUpdate = true; }
    },
  };
}
