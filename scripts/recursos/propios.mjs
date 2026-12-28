// Construye los coches de diseño propio: node propios.mjs <carpeta_salida> [modelos...]
import { construir } from './carrocero.mjs';
import { PROPIOS } from './modelos.mjs';
import { empaquetar, reducir, sumar } from './empaquetar.mjs';
import { hornear } from './oclusion.mjs';

const [, , SAL, ...SOLO] = process.argv;
const PARTE = { 1: [.20, .006], 2: [.04, .03] }, TOPE = { 1: { pintura: 7000, negro: 4000, resto: 1800 }, 2: { pintura: 1500, negro: 900, resto: 260 } }; // triángulos que quedan y error permitido en cada nivel
const listo = d => ({ p: Float32Array.from(d.p), n: Float32Array.from(d.n), o: d.o, i: Uint32Array.from(d.i) });
for (const [id, F] of Object.entries(PROPIOS)) {
  if (SOLO.length && !SOLO.includes(id)) continue;
  let E; const { clases, via } = construir({ ...F, detalles: e => { E = e; F.detalles(e); } }), partes = {};
  for (const l of [0, 1, 2]) for (const [k, d] of Object.entries(clases)) {
    if (k === 'placa' || k === 'hondo') continue; if (l === 2 && ['interior', 'cuero', 'ambar', 'cromo'].includes(k)) continue;
    const m = listo(d), tri = d.i.length / 3;
    if (l === 0 && k === 'negro') { partes.negro0 = sumar(reducir(m, 9000, .0012), reducir(listo(clases.hondo), 7000, .003)); continue; }
    partes[k + l] = l ? reducir(m, Math.min(TOPE[l][k] || TOPE[l].resto, Math.max(60, tri * PARTE[l][0])), l === 1 ? .012 : .04) : reducir(m, { pintura: 24000, faro: 1800, piloto: 1800 }[k] || 8000, .0012);
  }
  hornear(partes, F, via);
  partes.placa0 = clases.placa;
  const lim = [[9, -9], [9, -9], [9, -9]]; for (const k of ['pintura', 'carbono', 'negro', 'ala']) clases[k]?.p.forEach((v, i) => { const q = lim[i % 3]; q[0] = Math.min(q[0], v); q[1] = Math.max(q[1], v); });
  const r = v => +v.toFixed(3); empaquetar(SAL, id, { id, largo: r(F.frente - F.cola), zMin: r(lim[2][0]), zMax: r(lim[2][1]), alto: r(lim[1][1]), medio: r(lim[0][1]), ejes: F.ejes, radio: F.radio, via: via.map(r), escapes: E.escapes, zPlaca: r(E.zPlaca) }, partes, true);
}
