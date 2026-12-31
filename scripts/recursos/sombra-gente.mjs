// Desde la raíz: node scripts/recursos/sombra-gente.mjs
// Un byte de oclusión por vértice original. No hace falta instalar MakeHuman ni volver a exportar las mallas.
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fichaDe } from '../../js/aspecto.js';
import { hacerGente, leerGente } from '../../js/gente.js';
import { crearPersona, PERSONAS } from '../../js/personas.js';
import { arbol, choque, DIR } from './oclusion.mjs';

const modelos = PERSONAS.filter(k => k !== 'tu' && k !== 'polvo').map(k => {
  const a = crearPersona(k), G = a.K.G;
  a.soltar();
  return G;
});
const prendas = ['mono', 'mono', 'peto', 'sudadera', 'cazadora', 'abrigo', 'camiseta', 'chaleco'];
const formas = ['fina', 'media', 'grande', 'fuerte', 'curva', 'fuerte2', 'media', 'media'];
const comunes = prendas.map((prenda, i) => fichaDe({ figura: formas[i], prenda, peinado: 'calvo', adorno: 'no', guantes: 'no' }));
await leerGente(readFileSync('recursos/gente/gente.bin'));
const dir = {}, datos = [];
let largo = 0;
for (const G of [...comunes, ...modelos]) {
  const partes = [], { g } = hacerGente(G, false, partes);
  const p = g.attributes.position.array, n = g.attributes.normal.array, material = g.attributes.aQ, indices = g.index.array;
  const T = [], Tp = [], inicioExtra = partes.at(-1).b0 + partes.at(-1).ord.length;
  for (let k = 0; k < indices.length; k += 3) {
    const i = indices[k], mat = material.getX(i);
    // Ni las láminas transparentes de pestañas y cejas ni los accesorios móviles proyectan una sombra sólida.
    if (i >= inicioExtra || mat === 2) continue;
    for (let j = k; j < k + 3; j++) {
      const a = indices[j] * 3;
      T.push(p[a], p[a + 1], p[a + 2]);
      // La piel se comparte entre prendas distintas: su oclusión no puede heredar mangas ni cuellos cerrados.
      if (mat === 0) Tp.push(p[a], p[a + 1], p[a + 2]);
    }
  }
  const bvh = arbol(Float32Array.from(T)), bvhPiel = arbol(Float32Array.from(Tp)), origen = [0, 0, 0], d = [0, 0, 0];
  for (const { q, b0, ord, nv } of partes) {
    if (/^(pelo|barba|pestana|ceja|ojo|dientes)/.test(q)) continue;
    const id = (q.startsWith('piel:') || !comunes.includes(G)) ? G.real.cuerpo + '/' + q : q;
    if (dir[id]) continue;
    const esPiel = q.startsWith('piel:'), oreja = q === 'piel:oreja', cara = /^piel:(cara|dentro)$/.test(q);
    const arbolUso = esPiel ? bvhPiel : bvh;
    const radio = oreja ? .024 : cara ? .045 : esPiel ? .085 : .155;
    const sesgo = oreja ? .0009 : cara ? .00032 : .0014;
    const escala = oreja ? .55 : 1;
    const o = new Uint8Array(nv);
    for (let j = 0; j < ord.length; j++) {
      const a = (b0 + j) * 3, x = n[a], y = n[a + 1], z = n[a + 2];
      if (x * x + y * y + z * z < .5) continue;
      for (let k = 0; k < 3; k++) origen[k] = p[a + k] + sesgo * n[a + k];
      const s = z < 0 ? -1 : 1, u = -1 / (s + z), v = x * y * u;
      let suma = 0;
      for (const [r, t, h] of DIR) {
        d[0] = r * (1 + s * x * x * u) + t * v + h * x;
        d[1] = r * s * v + t * (s + y * y * u) + h * y;
        d[2] = -r * s * x - t * y + h * z;
        suma += 1 - choque(arbolUso, origen, d, radio) / radio;
      }
      o[ord[j]] = Math.round(suma * escala * 255 / DIR.length);
    }
    dir[id] = [largo, 'Uint8', nv]; datos.push(o); largo += nv;
  }
  g.dispose();
  console.log(G.real.cuerpo, G.ropa[0], largo);
}
const cab = Buffer.from(JSON.stringify({ dir })), longitud = Buffer.alloc(4);
longitud.writeUInt32LE(cab.length);
writeFileSync('recursos/gente/sombra.bin', gzipSync(Buffer.concat([longitud, cab, ...datos]), { level: 9 }));
