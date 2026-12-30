// Lo que crece y rueda por el monte: tabaibas y cardones en la costa, aulagas y piedra negra en la lava, retamas arriba y helechos bajo los pinos.
// Se decide al acercarse la cámara y se olvida al alejarse (kit.js). No es macizo: son matas bajas y piedras que no llegan a la rodilla.
import { mezclaDeSuelo, pisoDibujado } from './monte.js';
import { azar, ruido } from './ruido.js';
import { hipo } from './hipo.js';

const W = [0, 0, 0, 0], C = [0, 0, 0], G = {}, PASO = 16, LEJOS = 78;
const elige = (L, q) => { let s = 0; for (const [, p] of L) s += p; q *= s; for (const [k, p] of L) if ((q -= p) <= 0) return k; return L[0][0]; };
const LAVA = [['aulaga', 3], ['tabaiba', 2], ['piedras', 5], ['retama', .6]], COSTA = [['tabaiba', 5], ['aulaga', 4], ['cardon', 1.5], ['tunera', 1], ['pitera', 1.1], ['piedras', 2.2]], MEDIAS = [['aulaga', 3], ['retama', 4], ['tunera', 1.2], ['pitera', 1.3], ['piedras', 2], ['tabaiba', 1.2]], ALTO = [['retama', 5], ['aulaga', 2], ['piedras', 3], ['helecho', 1]], BOSQUE = [['helecho', 6], ['retama', 2], ['piedras', 1.6]];

/** Para kit.sembrar: los sitios de una casilla de `lado` metros */
export const matorral = plano => (i, j, lado) => {
  const A = plano.afueras, L = [];
  for (let a = 0; a < lado; a += PASO) for (let b = 0; b < lado; b += PASO) {
    const cx = i * lado + a + PASO / 2, cz = j * lado + b + PASO / 2, e0 = A.borde(cx, cz); if (e0 > LEJOS || plano.en(cx, cz) !== 4 && e0 > PASO) continue;
    L.push([cx, cz, PASO * .7, pon => {
      const r = azar(Math.abs(Math.round(cx * 13 + cz * 7919)) + 3), manto = ruido(cx / 38 + 3, cz / 38), n = Math.round((e0 < 26 ? 7 : 4.5) * (.35 + 1.3 * manto));
      for (let k = 0; k < n; k++) {
        const x = cx + (r() - .5) * PASO, z = cz + (r() - .5) * PASO, q = r(), t = r(), g = r() * 6.283; if (plano.en(x, z) !== 4 || plano.campos.ocupa(x, z, .8)) continue; const e = A.borde(x, z); if (e < 1.7) continue; const y = plano.altura(x, z); if (y < 2.4) continue; plano.gradiente(x, z, G); const pe = hipo(G.x, G.z); if (pe > 1.1) continue;
        const lava = mezclaDeSuelo(x, y, z, pe, e, W, C), que = elige(lava > .45 ? LAVA : W[1] > .5 && y > 60 ? BOSQUE : y < 30 ? COSTA : y > 200 ? ALTO : MEDIAS, q), piedra = que === 'piedras', s = piedra ? .55 + t * t * 1.0 : (e < 3.4 ? .55 : .75) + t * .55, v = .62 + .38 * r();
        pon(que, x, pisoDibujado(plano, x, z, e) - (piedra ? .06 : .08) * s - pe * .12, z, g, s, s * (.85 + r() * .3), s, piedra ? lava > .45 ? [.085, .078, .078] : y < 30 ? [.46, .38, .29] : [.36, .33, .29] : [v, v * (.94 + r() * .06), v * .9], r());
      }
    }]);
  }
  return L;
};
