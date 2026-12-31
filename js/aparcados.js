// Coches aparcados junto a la acera: una versión ligera de los del juego, repetida solo donde mira la cámara.
import { Color, DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, Matrix4, Quaternion, Vector3 } from './three.min.js';
import { mallasAparcado, materialesAparcado } from './coche-malla.js';

const BLANCO = new Color(1, 1, 1), SIN = [0, 0, 0, 0];
export const MODELOS = ['cernicalo', 'tabaiba', 'mencey'];
const COLORES = ['#8d9399', '#15171b', '#c9cac6', '#3a1410', '#122236', '#4a4d50', '#6a5a3c', '#0f2a26'].map(c => new Color(c)), MAX = 22, MAX_CERCA = 5;

/** Quita los que caerían encima de un árbol: la orilla de los circuitos se planta después de repartir los coches */
export const sinArboles = (sitios, arboles) => sitios.filter(a => { const s = Math.sin(a.giro), c = Math.cos(a.giro); return !arboles.some(q => { const x = q.x - a.x, z = q.z - a.z; return Math.abs(x) < 4 && Math.abs(z) < 4 && Math.abs(x * c - z * s) < 1.4 && Math.abs(x * s + z * c) < 2.8; }); });

export function crearAparcados(R, sitios, altura = null) {
  if (!sitios.length) return null;
  const M = materialesAparcado(), g = MODELOS.map(id => {
    // De lejos bastan tres mil triángulos; a menos de veinte metros se cambia por una versión con la chapa fina y las llantas de verdad
    return [[false, MAX], [true, MAX_CERCA]].map(([cerca, tope]) => { const G = mallasAparcado(R, id, cerca), pon = (geo, mat) => { geo.quieta = 1; const o = new InstancedMesh(geo, mat, tope); o.frustumCulled = false; o.count = 0; o.visible = false; /* con cero copias seguiría costando un cambio de material */ return o; }, chapa = pon(G.chapa, M.chapa), resto = pon(G.resto, M.resto); const golpe = new InstancedBufferAttribute(new Float32Array(tope * 4), 4).setUsage(DynamicDrawUsage); for (const o of [chapa, resto]) o.geometry.setAttribute('aAbo', golpe); chapa.castShadow = true; chapa.setColorAt(0, BLANCO); /* el color por coche cambia el programa: que exista desde el principio */ return { chapa, resto, golpe, n: 0, tope }; });
  });
  // En cuesta el coche se inclina con la acera: en llano, el morro quedaba enterrado y la cola en el aire
  const DE_LADO = new Vector3(1, 0, 0), girada = new Quaternion(), postura = s => { const m = new Matrix4().makeRotationY(s.giro); if (altura) { const dx = Math.sin(s.giro) * 1.3, dz = Math.cos(s.giro) * 1.3, sube = altura(s.x + dx, s.z + dz) - altura(s.x - dx, s.z - dz); if (Math.abs(sube) < 1) m.multiply(new Matrix4().makeRotationFromQuaternion(girada.setFromAxisAngle(DE_LADO, -Math.atan2(sube, 2.6)))); } return m.setPosition(s.x, s.y, s.z); };
  const lista = sitios.map((s, i) => ({ s, k: i, q: g[Math.floor(s.q * 977) % g.length], m: postura(s), c: COLORES[Math.floor(s.q * 7919) % COLORES.length], d: .5, p: null })); let antes = -1, deE = null; const nl = lista.length, SX = new Float64Array(nl), SY = new Float64Array(nl), SZ = new Float64Array(nl); lista.forEach((a, i) => { SX[i] = a.s.x; SY[i] = a.s.y; SZ[i] = a.s.z; }); const cerca = [], PORCERCA = (a, b) => a.d - b.d; const V = new Vector3(), Q4 = new Quaternion(), UNO = new Vector3(1, 1, 1);
  return {
    mallas: g.flat().flatMap(q => [q.chapa, q.resto]),
    // ve(x, y, z, r): si una esfera entra en pantalla. El margen deja sitio a las sombras de los que quedan justo fuera
    actualizar(camara, radio, ve, E, luce = null) { // luce: el coche que se enseña; lo que quede entre él y la cámara no se dibuja
      // Los que alguien ha empujado siguen a su pieza
      if (E !== deE) { deE = E; antes = -1; const P = E?.piezas.filter(p => p.tipo === 'coche') || []; for (const a of lista) { a.p = P[a.k] || null; if (a.movido) { a.m.copy(postura(a.s)); SX[a.k] = a.s.x; SY[a.k] = a.s.y; SZ[a.k] = a.s.z; a.movido = false; } } }
      if (E) for (const p of E.activas) if (p.tipo === 'coche') { const a = lista[p.k - (deE.base ??= E.piezas.find(q => q.tipo === 'coche').k)]; if (a) { a.movido = true; a.m.compose(V.set(0, -p.T.hy, 0).applyQuaternion(Q4.set(...p.q)).add({ x: p.x, y: p.y, z: p.z }), Q4, UNO); SX[a.k] = p.x; SY[a.k] = p.y; SZ[a.k] = p.z; antes = -1; } }
      const { x, z } = camara.position, R2 = radio * radio, C2 = R2 * .058; cerca.length = 0; let clave = 7;
      for (let i = 0; i < nl; i++) { const X = SX[i], Z = SZ[i], d = (X - x) * (X - x) + (Z - z) * (Z - z); if (d >= R2) continue; if (luce && d < 81) { const ex = luce.x - x, ez = luce.z - z, u = Math.min(.8, Math.max(0, ((X - x) * ex + (Z - z) * ez) / (ex * ex + ez * ez || 1))); if ((X - x - ex * u) ** 2 + (Z - z - ez * u) ** 2 < 11.56) continue; } if (ve(X, SY[i], Z, 7)) { const a = lista[i]; a.d = d; cerca.push(a); } } if (cerca.length > 1) cerca.sort(PORCERCA); for (const a of cerca) clave = (Math.imul(clave, 31) + a.k * 2 + (a.d < C2 ? 1 : 0)) & 0x3fffffff; if (clave === antes) return; antes = clave;
      for (const w of g) for (const q of w) q.n = 0; for (const a of cerca) { const fino = a.q[1], q = a.d < C2 && fino.n < fino.tope ? fino : a.q[0]; if (q.n >= q.tope) continue; q.chapa.setMatrixAt(q.n, a.m); q.resto.setMatrixAt(q.n, a.m); q.chapa.setColorAt(q.n, a.c); const h = a.p?.hondo; q.golpe.setXYZW(q.n, ...(h || SIN)); q.n++; }
      for (const w of g) for (const q of w) { for (const o of [q.chapa, q.resto]) { o.count = q.n; o.visible = q.n > 0; o.instanceMatrix.needsUpdate = true; } q.golpe.needsUpdate = true; if (q.chapa.instanceColor) q.chapa.instanceColor.needsUpdate = true; }
    },
  };
}
