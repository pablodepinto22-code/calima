// Lo que cierra el circuito fuera de la ciudad: muros de piedra seca y quitamiedos de acero. Coincide con las cajas de cierre.js.
// El cuerpo va en mallas por trozos, para que solo se dibuje lo que está en el encuadre; los postes y las piedras de la coronación son piezas del kit y salen al acercarse.
import { Malla } from './malla.js';
import { colada } from './afueras.js';
import { ruido } from './ruido.js';

const TRAMO = 36, TROZO = 170, ACERO = [.40, .41, .42, .62], DORSO = [.20, .205, .21, .5];
// Bionda: perfil en W de arriba abajo, [hacia la pista, altura]
const BIONDA = [[.02, .80], [.11, .735], [.03, .645], [.11, .555], [.02, .49]];
const azarDe = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/** B: barreras del campo. Y(x, z, h): punto a esa altura del suelo. Devuelve las mallas y lo que hay que sumar al kit */
export function crearVallas(t, B, Y) {
  const mallas = new Map(), P = t.plano, sitios = [], cables = [], clase = new Map();
  const de = (x, z) => { const k = Math.floor(x / TROZO) + ',' + Math.floor(z / TROZO); if (!mallas.has(k)) mallas.set(k, new Malla()); return mallas.get(k); };
  // Quitamiedos donde el terreno cae por fuera; si no, se reparte por tramos largos entre muro y acero
  const tipo = (b, l) => {
    const s = Math.floor(b.i / TRAMO), k = t.atajos.findIndex(a => a.x === b.via.x) + ',' + l + ',' + s; let c = clase.get(k); if (c) return c;
    const i = Math.min(b.via.n - 1, s * TRAMO + TRAMO / 2), x = b.via.x[i], z = b.via.z[i], u = x + b.via.tz[i] * -l * 13, w = z + b.via.tx[i] * l * 13; const q = azarDe(s, l * 7 + k.length); c = P.campos?.ocupa(u, w) ? 'cable' : P.altura(u, w) - P.altura(x, z) < -1.3 ? 'acero' : q < .34 ? 'acero' : q < .58 ? 'cable' : 'piedra'; clase.set(k, c); return c;
  };
  const hacia = (g, n, p, q, r, s, c, o) => { const a = q.map((v, k) => v - p[k]), b = s.map((v, k) => v - p[k]), w = (a[1] * b[2] - a[2] * b[1]) * n[0] + (a[2] * b[0] - a[0] * b[2]) * n[1] + (a[0] * b[1] - a[1] * b[0]) * n[2]; if (w > 0) g.cara(p, q, r, s, c, o); else g.cara(q, p, s, r, c, o); };
  const lado = b => Math.sign(-b.nx * -b.via.tz[b.i] - b.nz * b.via.tx[b.i]) || 1, clave = (b, i) => t.atajos.findIndex(a => a.x === b.via.x) + ',' + lado(b) + ',' + i, hay = new Map(); for (const b of B) hay.set(clave(b, b.i), tipo(b, lado(b)));
  B.forEach((b, k) => {
    const l = Math.sign(-b.nx * -b.via.tz[b.i] - b.nz * b.via.tx[b.i]) || 1, g = de(b.x, b.z), giro = Math.atan2(b.nx, b.nz), zf = (k & 1) * .004, zh = (k & 1) * .002, Q = (v, u, h) => Y(b.x + b.s * v + b.nx * u, b.z + b.c * v + b.nz * u, h), n = [b.nx, 0, b.nz];
    const que = tipo(b, l), m = que === 'cable' ? b.largo / 2 : b.largo / 2 + .035; if (que === 'cable') { // junto a los campos: palos blancos y tres cables, para que se vean las flores
      for (const h of [.34, .60, .86]) cables.push([Q(-m, .11, h), Q(m, .11, h), 0, .014, [.60, .61, .62], 1]);
      const n = Math.max(1, Math.round(b.largo / 2.6)); for (let k = 0; k < n; k++) { const v = ((k + .5) / n - .5) * b.largo; sitios.push([b.x, b.z, 3, pon => { const p = Q(v, 0, 0); pon('palo', p[0], p[1], p[2], giro, 1, .96 + .08 * azarDe(b.x, k), 1, [1, 1, 1], azarDe(b.z, k)); }]); }
    } else if (que === 'acero') {
      for (let k = 0; k < 4; k++) { const [u0, h0] = BIONDA[k], [u1, h1] = BIONDA[k + 1]; hacia(g, [b.nx, h0 - h1 > 0 ? (u1 - u0) * 6 : 0, b.nz], Q(-m, u1 + zf, h1 + zh), Q(m, u1 + zf, h1 + zh), Q(m, u0 + zf, h0 + zh), Q(-m, u0 + zf, h0 + zh), ACERO, { pie: k > 1 ? .8 : 1, cima: k === 2 || k === 1 ? .7 : 1 }); }
      hacia(g, n.map(v => -v), Q(-m, .015 - zf, .49 + zh), Q(m, .015 - zf, .49 + zh), Q(m, .015 - zf, .80 + zh), Q(-m, .015 - zf, .80 + zh), DORSO);
      sitios.push([b.x, b.z, 3, pon => { const p = Q(0, 0, 0); pon('poste_acero', p[0], p[1], p[2], giro, 1, 1, 1, [.5, .5, .5]); }]);
    } else {
      // Piedra de la zona: basalto negro cerca del volcán, más clara en la costa
      const y = P.altura(b.x, b.z), k = .75 + .5 * ruido(b.x / 9, b.z / 9), lava = colada(b.x, b.z) > .3, c = lava ? [.088 * k, .079 * k, .075 * k, .028] : y < 34 ? [.40 * k, .345 * k, .275 * k, .04] : [.27 * k, .25 * k, .225 * k, .04];
      const alto = j => .70 + .22 * ruido((b.x + b.s * j * m) / 2.7, (b.z + b.c * j * m) / 2.7) + zh, a = alto(-1), e = alto(1);
      hacia(g, [b.nx, .2, b.nz], Q(-m, .34 + zf, -.4), Q(m, .34 + zf, -.4), Q(m, .22 + zf, e), Q(-m, .22 + zf, a), c, { pie: .55 }); hacia(g, [-b.nx, .2, -b.nz], Q(-m, -.34 - zf, -.4), Q(m, -.34 - zf, -.4), Q(m, -.22 - zf, e), Q(-m, -.22 - zf, a), c, { pie: .55 }); hacia(g, [0, 1, 0], Q(-m, .22 + zf, a), Q(m, .22 + zf, e), Q(m, -.22 - zf, e), Q(-m, -.22 - zf, a), c);
      const pega = d => [1, 2].some(k => hay.get(clave(b, b.i + d * k)) === 'piedra'); if (!pega(-1) || !pega(1)) for (const j of [-1, 1]) hacia(g, [b.s * j, 0, b.c * j], Q(j * m, .34 + zf, -.4), Q(j * m, -.34 - zf, -.4), Q(j * m, -.22 - zf, j < 0 ? a : e), Q(j * m, .22 + zf, j < 0 ? a : e), c, { pie: .6 });
      sitios.push([b.x, b.z, 3, pon => { const t2 = Math.max(1, Math.round(b.largo / 2)); for (let j = 0; j < t2; j++) { const v = ((j + .5) / t2 - .5) * b.largo, p = Q(v, 0, a + (e - a) * (v / m + 1) / 2 - .05); pon('coronacion', p[0], p[1], p[2], giro + (azarDe(b.x, j) > .5 ? Math.PI : 0), b.largo / t2 / 2, .85 + .4 * azarDe(b.z, j), 1, [c[0] * 1.12, c[1] * 1.12, c[2] * 1.12], azarDe(j, b.x)); } }]);
    }
  });
  return { mallas: [...mallas.values()].filter(q => !q.vacia), sitios, cables };
}
