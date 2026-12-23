// Coches aparcados junto a la acera: las mismas mallas del juego en su versión ligera, repetidas solo alrededor de la cámara.
import { Color, InstancedMesh, Matrix4 } from './three.min.js';
import { aGeometria, pieza } from './recursos.js';
import { materialesCoche } from './coche-malla.js';
import { llanta } from './llantas.js';

export const MODELOS = ['cernicalo', 'tabaiba', 'mencey'];
const COLORES = ['#8d9399', '#15171b', '#c9cac6', '#3a1410', '#122236', '#4a4d50', '#6a5a3c', '#0f2a26'].map(c => new Color(c)), MAX = 26;

export function crearAparcados(R, sitios) {
  if (!sitios.length) return null;
  const M = materialesCoche(), g = MODELOS.map(id => {
    const B = R.B[id], I = B.info, partes = [], saca = (b, k) => aGeometria(pieza(b, b.info.partes[k], 4)), pon = (geo, mat, por = 1, pinta = false) => { const o = new InstancedMesh(geo, mat, MAX * por); o.frustumCulled = false; o.count = 0; o.castShadow = pinta; partes.push({ o, por, pinta }); return o; };
    for (const [k, m] of [['pintura2', M.aparcado], ['negro2', M.negro], ['cristal2', M.lunaOscura], ['piloto2', M.pilotoApagado], ['faro2', M.cromo]]) if (I.partes[k]?.ni) pon(saca(B, k), m, 1, k === 'pintura2');
    const e = I.radio / .38, L = I.ejes.flatMap((z, q) => [1, -1].map(s => { const m = new Matrix4().makeScale(s * e * 1.06, e, e); if (s < 0) m.makeRotationY(Math.PI).multiply(new Matrix4().makeScale(e * 1.06, e, e)); return m.setPosition(s * I.via[q], I.radio, z); }));
    pon(saca(R.B.rueda, 'goma1'), M.goma, 4).userData.L = L; pon(llanta('campo', true), M.llantas.plata, 4).userData.L = L; return { partes, n: 0 };
  });
  const base = sitios.map(s => new Matrix4().makeRotationY(s.giro).setPosition(s.x, s.y, s.z)), aux = new Matrix4(); let ux = 1e9, uz = 1e9;
  return {
    mallas: g.flatMap(q => q.partes.map(p => p.o)),
    actualizar(camara, radio) {
      const x = camara.position.x, z = camara.position.z; if ((x - ux) ** 2 + (z - uz) ** 2 < 36) return; ux = x; uz = z; for (const q of g) q.n = 0;
      const cerca = sitios.map((s, i) => [(s.x - x) ** 2 + (s.z - z) ** 2, i]).filter(q => q[0] < radio * radio).sort((a, b) => a[0] - b[0]);
      for (const [, i] of cerca) { const s = sitios[i], q = g[Math.floor(s.q * 977) % g.length], n = q.n; if (n >= MAX) continue; q.n++; for (const { o, por, pinta } of q.partes) { if (por === 1) o.setMatrixAt(n, base[i]); else for (let k = 0; k < 4; k++) o.setMatrixAt(n * 4 + k, aux.multiplyMatrices(base[i], o.userData.L[k])); if (pinta) o.setColorAt(n, COLORES[Math.floor(s.q * 7919) % COLORES.length]); } }
      for (const q of g) for (const { o, por } of q.partes) { o.count = q.n * por; o.visible = q.n > 0; o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }
    },
  };
}
