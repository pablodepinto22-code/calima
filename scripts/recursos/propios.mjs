// Construye los coches de diseño propio: node propios.mjs <carpeta_salida> [modelos...]
import { construir } from './carrocero.mjs';
import { PROPIOS } from './modelos.mjs';
import { NUEVOS } from './modelos2.mjs';
import { afinar, empaquetar, reducir, sumar } from './empaquetar.mjs';
import { desdeAtras, hornear } from './oclusion.mjs';

const [, , SAL, ...SOLO] = process.argv;
const PARTE = { 1: [.20, .006], 2: [.04, .03] }, TOPE = { 1: { pintura: 7000, negro: 4000, resto: 1800 }, 2: { pintura: 1500, negro: 900, resto: 260 } }; // triángulos que quedan y error permitido en cada nivel
// Los que se ven aparcados llevan además el nivel 5: el que queda junto al coche en la acera. Sin cabina, que las lunas van opacas
const ACERA = { modelos: ['cernicalo', 'tabaiba', 'mencey'], error: .009, tope: { pintura: 3600, negro: 1500, cristal: 460, carbono: 460, cromo: 300, resto: 160 } };
const listo = d => ({ p: Float32Array.from(d.p), n: Float32Array.from(d.n), o: d.o, i: Uint32Array.from(d.i) });
for (const [id, F] of Object.entries({ ...PROPIOS, ...NUEVOS })) {
  if (SOLO.length && !SOLO.includes(id)) continue;
  let E; const { clases, via } = construir({ ...F, detalles: e => { E = e; F.detalles(e); } }), partes = {};
  for (const l of ACERA.modelos.includes(id) ? [0, 1, 2, 5] : [0, 1, 2]) for (const [k, d] of Object.entries(clases)) {
    if (k === 'placa' || k === 'hondo' || k === 'vidrio' || k === 'luneta') continue; if (l === 2 && ['interior', 'cuero', 'ambar', 'cromo'].includes(k) || l === 5 && ['interior', 'cuero'].includes(k)) continue;
    const m = listo(d), tri = d.i.length / 3; if (l === 5) { partes[k + l] = reducir(m, ACERA.tope[k] || ACERA.tope.resto, ACERA.error); continue; }
    if (l === 0 && k === 'negro') { if (l === 0) console.log(id, 'paredes', clases.hondo.i.length / 3, 'negro', tri); partes.negro0 = sumar(reducir(m, 9000, .0012), reducir(listo(clases.hondo), 7000, .003)); continue; }
    partes[k + l] = l ? reducir(m, Math.min(TOPE[l][k] || TOPE[l].resto, Math.max(60, tri * PARTE[l][0])), l === 1 ? .012 : .04) : reducir(m, { pintura: 24000, faro: 1800, piloto: 1800 }[k] || 8000, .0012);
  }
  hornear(partes, F, via);
  if (clases.vidrio) { const d = reducir(listo(clases.vidrio), 1400, .002); d.o = d.o.map(() => 0); partes.cristal0 = sumar(partes.cristal0, d); } // cristal de las ópticas: oclusión cero, y el sombreador lo deja transparente
  for (const [k, d] of Object.entries(desdeAtras(partes))) { partes[k + 3] = afinar(d, .0006); partes[k + 4] = afinar(d, .0025); } // lo que se ve desde la cámara de juego: 3, el coche propio, con menos de 3 mm de error; 4, los rivales, con 1 cm. Tienen menos triángulos que el 1
  if (clases.luneta) for (const k of ['cromo0', 'cromo1', 'cromo3', 'cromo4']) partes[k] = sumar(partes[k], listo(clases.luneta)); // cristal de los retrovisores, entero y sin oclusión
  partes.placa0 = clases.placa;
  const lim = [[9, -9], [9, -9], [9, -9]]; for (const k of ['pintura', 'carbono', 'negro', 'ala']) clases[k]?.p.forEach((v, i) => { const q = lim[i % 3]; q[0] = Math.min(q[0], v); q[1] = Math.max(q[1], v); });
  { let m = 0; const p = clases.pintura.p; for (let i = 0; i < p.length; i += 3) if (p[i + 1] < F.radio * 1.7) m = Math.max(m, p[i]); lim[0][1] = m + .004; } // media anchura de la chapa: ni espejos ni faldones cuentan, o las ruedas se saldrían
  const r = v => +v.toFixed(3); empaquetar(SAL, id, { id, largo: r(F.frente - F.cola), zMin: r(lim[2][0]), zMax: r(lim[2][1]), alto: r(lim[1][1]), medio: r(lim[0][1]), ejes: F.ejes, radio: F.radio, via: via.map(r), escapes: E.escapes, zPlaca: r(E.zPlaca) }, partes, true);
}
