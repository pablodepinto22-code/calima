// Los pueblos de los circuitos de la isla: casas y viviendas pegadas a la acera, otras más altas detrás y caserío por las laderas.
// Los levanta la misma obra que la ciudad (ciudad.js), así que llevan las mismas piezas en relieve (vestido.js).
import { alinear, anotador, crearObra, crearSolar, elige } from './ciudad.js';
import { crearResplandores, FACHADA as T } from './fachadas.js';
import { crearKit } from './kit.js';
import { libreDe, punto, zonaEn } from './carretera.js';
import { azar } from './ruido.js';
import { ROTULOS } from './texturas.js';
import { hipo } from './hipo.js';

const CAL = [[.80, .79, .76], [.84, .82, .78], [.78, .76, .71], [.82, .78, .70]];
// frente y fondo: [tipo de fachada, peso]. plantas y detras: mínimo y máximo. denso: cuánto se llena detrás. tejas: cuántas casas llevan tejado. barrio: de qué ciudad toma las piezas
const PUEBLOS = {
  pinar: {
    frente: [[T.casa, 6], [T.viviendas, 4]], fondo: [[T.viviendas, 5], [T.casa, 2], [T.bandas, 1]], plantas: [2, 4], detras: [3, 7], ancho: [8, 15], fondoM: [10, 13], tienda: .50, hueco: .07, denso: .8, tejas: .5, barrio: 'riscos', linea: '#ffb347',
    tonos: [[.84, .60, .22], [.80, .36, .18], [.86, .70, .40], [.24, .50, .56], [.80, .44, .34], [.84, .82, .77], [.42, .58, .40], [.70, .26, .16], [.86, .76, .58], [.36, .50, .66], CAL[1], CAL[3]],
  },
  // Casas bajas de cal sobre piedra negra
  malpais: { frente: [[T.casa, 1]], fondo: [[T.casa, 1]], plantas: [1, 2], detras: [1, 2], ancho: [9, 15], fondoM: [9, 12], tienda: .22, hueco: .36, denso: .4, tejas: .12, barrio: 'picon', linea: '#ff5a1e', tonos: CAL },
};
PUEBLOS.niebla = { ...PUEBLOS.pinar, tejas: 1, barrio: 'brezal', tonos: [[.66, .62, .54], [.56, .50, .42], [.60, .56, .50], ...CAL] };

export function crearPueblo({ t, suelo, luces, sol, sec, rumbo, noche, ligero = false, piezas = 1, cabe, ocupar }) {
  const F = t.ficha, E = PUEBLOS[F.paisaje] || PUEBLOS.pinar, r = azar(F.semilla || 77), halos = [], aparcados = [], solar = crearSolar(t, suelo), { hacer, libre, apuntar, apoyo } = solar;
  const luzDe = (x, y, z, c, f, alcance = 26) => { if (noche) luces.poner(x, y, z, c[0] * f, c[1] * f, c[2] * f, { alcance }); }, halo = (x, y, z, rad, c, f, cae = 0) => { if (noche) halos.push([x, y, z, rad, c[0] * f, c[1] * f, c[2] * f, cae]); };
  const kit = crearKit({ ligero, piezas, luces: noche ? luces : null, cielo: () => .62 }), obra = { E, r, sol, luzDe, halo, noche, anota: anotador(t, kit, solar, E.barrio) }, { edificio } = crearObra(obra);
  const conTejas = { ...E, techo: 'tejas' }, levantar = (S, b, y0, n, tipo, op) => { obra.E = tipo === T.casa && r() < E.tejas ? conTejas : E; ocupar(b.x, b.z, hipo(b.hx, b.hz)); return edificio(S, b, y0, n, tipo, op); };

  // Primera línea. En el puerto, el otro lado de la calle es el paseo y el mar
  const vale = (i, lado) => { const z = zonaEn(t, i); return z === 'ciudad' || z === 'puerto' && lado < 0; };
  alinear({ t, E, r, solar, rumbo, vale, entre: .8, levantar(b, y0, lo, i) {
    const tipo = elige(E.frente, r()), n = E.plantas[0] + Math.floor(r() ** 1.3 * (E.plantas[1] - E.plantas[0] + 1)), tienda = r() < E.tienda, S = sec(i), D = levantar(S, b, y0, tienda ? Math.max(1, n - 1) : n, tipo, { tienda, bajo: Math.max(4, y0 - lo + 3) });
    if (!tienda) return; const w = Math.min(b.hx * 1.24, 8), h = w / 8, u = -w / 2 + (r() - .5) * (b.hx * 2 - w) * .6, y = y0 + 3.86, v = b.hz + .19, q = Math.floor(r() * ROTULOS.length), P = D.P; // rótulo pintado sobre la puerta
    S.rot.cara(P(u, y, v), P(u + w, y, v), P(u + w, y + h, v), P(u, y + h, v), [1, 1, 1], { uv: [0, 1 - (q + 1) / ROTULOS.length, 1, 1 - q / ROTULOS.length] }); const m = P(u + w / 2, y - .3, v + 1.5); luzDe(...m, [1, .72, .42], 70, 13);
  } });
  // Detrás, las que asoman por encima de los tejados
  for (const lado of [-1, 1]) for (let s = 10; s < t.largo - 10; s += 18) { const i = Math.round(s / t.paso), k = libreDe(t, i); if (!vale(i, lado)) continue; for (const [a, z] of [[34, 48], [66, 104]]) {
    if (r() > E.denso) continue; const C = punto(t, i, lado * (t.ancho[k] / 2 + a + r() * (z - a))), b = hacer(C[0], C[2], rumbo(i) + (lado > 0 ? Math.PI / 2 : -Math.PI / 2) + (r() - .5) * .3, E.ancho[0] + 1 + r() * (E.ancho[1] - E.ancho[0]), E.fondoM[0] + r() * 3); if (!libre(b, 13, 1.2)) continue;
    const [lo, hi] = apoyo(b); if (lo < 1.5 || hi - lo > 8) continue; apuntar(b); levantar(sec(i), b, hi - .3, E.detras[0] + Math.floor(r() ** 1.4 * (E.detras[1] - E.detras[0] + 1)) + (a > 60 && E.plantas[1] > 2 ? 1 : 0), elige(E.fondo, r()), { cerca: 0, bajo: hi - lo + 4 }); // de lejos y a trozos: sin piezas
  } }
  for (let k = 0; k < (F.caserio ?? 170); k++) { // caserío disperso en las laderas
    const i = Math.floor(r() * t.n), z = zonaEn(t, i); if (z === 'puerto' || z === 'ciudad') continue; const C = punto(t, i, -(50 + r() * 250)), b = hacer(C[0], C[2], r() * 6, 7 + r() * 5, 7 + r() * 3);
    if (!cabe(C[0], C[2], 9) || !libre(b, 14, 3)) continue; const [lo, hi] = apoyo(b); if (lo < 3 || hi - lo > 4.5) continue; apuntar(b); levantar(sec(i), b, hi - .2, 1 + Math.floor(r() * 2), T.casa, { cerca: 1, bajo: hi - lo + 3 });
  }
  // Coches aparcados en la acera
  for (const lado of [-1, 1]) for (let s = 90; s < t.largo - 20; s += 6.4) { const i = Math.round(s / t.paso), k = libreDe(t, i); if (!vale(i, lado) || r() < .76) continue; const p = punto(t, i, lado * (t.ancho[k] / 2 + 2.35)); if (t.junto(p[0], p[2], 4) || t.abierto.acera[lado][k]) continue; aparcados.push({ x: p[0], y: p[1] + .15, z: p[2], giro: rumbo(i) + (r() < .25 ? Math.PI : 0) + (r() - .5) * .05, q: r(), k: aparcados.length }); }
  return { kit, halos, aparcados, lejanos: [], tren: null, crearHalos: (extra = []) => crearResplandores([...halos, ...extra]) };
}
