// Elementos de carrera. Todo se cose a la malla del actor, incluidos la pantalla y los bordados.
import { pieza, lin } from './persona-malla.js';

export const BORDADO = 7, VISOR = 8, CALOTA = 9, RIZOS = 10;
const { piel, tubo, bola } = pieza, TAU = Math.PI * 2;
const equipos = { guaci: 'CALIMA', candelaria: 'TALLER', yaiza: 'RISCO', doramas: 'BAJAMAR', tino: 'PICÓN', nira: 'ALISIOS', ubay: 'BREZO', arminda: 'CERO', bentor: 'VUELTA' };
const tonos = { guaci: '#47dac5', candelaria: '#ffa252', yaiza: '#ff5189', doramas: '#ffcd42', tino: '#ff833b', nira: '#58cfff', ubay: '#a7d364', arminda: '#ba9bff', bentor: '#f0d195' };

// La esquina libre de la lámina mide 96 × 168. Girar el dibujo deja sitio para coser el nombre.
export function pintarParche(ctx, escala, G) {
  const cuerpo = G.equipo || G.real.cuerpo, acento = tonos[cuerpo] || G.parche || G.ropa[2];
  ctx.save();
  ctx.scale(escala, escala);
  ctx.translate(765, 1883);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = '#0c1118';
  ctx.fillRect(-3, -3, 168, 96);
  ctx.strokeStyle = '#aea797';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 3]);
  ctx.strokeRect(4, 4, 154, 82);
  ctx.fillStyle = acento;
  ctx.save();
  ctx.transform(1, 0, -.38, 1, 0, 0);
  for (const x of [25, 39, 53]) ctx.fillRect(x, 14, 9, 17);
  ctx.fillRect(68, 20, 84, 5);
  ctx.restore();
  ctx.font = 'italic 900 33px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fffaeb';
  ctx.fillText(equipos[cuerpo] || G.equipo || 'REBUFO', 81, 66, 131);
  ctx.fillStyle = acento;
  ctx.fillRect(15, 73, 132, 3);
  ctx.restore();
}

export function coserParche(o, G, pecho, alto, ancho) {
  if (!G.parche && !equipos[G.real.cuerpo]) return null;
  const inicio = o.p.length / 3, centro = ancho * .55, y = alto - .106;
  const anchoParche = Math.min(.082, ancho * .45);
  // Un punto por centímetro. Sigue los huesos de la chaqueta incluso al cruzar los brazos.
  const uv = [];
  o.brillo = .06;
  piel(o, 8, 4, (u, v) => {
    const x = centro + anchoParche * (u - .5), h = y + anchoParche * (.53 * (v - .5) + .05 * (u - .5));
    const q = pecho(x, h);
    const canto = Math.min(1, 8 * Math.min(u, 1 - u, v, 1 - v));
    uv.push([(675 + 90 * v) / 2048, (1883 + 162 * u) / 2048]);
    return [x, h, q[2] + .003 + canto * .0014];
  }, [1, 1, 1], { abierta: true });
  return { inicio, uv };
}

// Integral de circuito. Secciones [altura, semiancho, fondo, frente] en milímetros respecto a los ojos.
// La mentonera avanza, la nuca sube y los laterales de la visera se apoyan en dos pivotes.
const perfil = [
  [-128, 95, 78, 159], [-122, 108, 93, 177], [-113, 111, 104, 182],
  [-88, 117, 124, 178], [-53, 121, 142, 164], [-40, 121, 148, 157],
  [-23, 120, 153, 151], [20, 120, 154, 146], [49, 119, 150, 140],
  [56, 121, 149, 143], [63, 121, 147, 140], [83, 115, 137, 126],
  [110, 97, 115, 105], [131, 70, 87, 74], [145, 39, 50, 42], [150, 0, 0, 0],
];
export function cascoIntegral(o, cy, cz, color, viva) {
  const goma = lin('#17191b'), carbono = lin('#242933'), titanio = lin('#878988');
  const punto = (a, h, margen = 0) => {
    let i = 1;
    while (i < perfil.length - 1 && perfil[i][0] < h) i++;
    const p = perfil[i - 1], q = perfil[i], k = (h - p[0]) / (q[0] - p[0]);
    const radio = j => p[j] + (q[j] - p[j]) * k + margen;
    const c = Math.cos(a), s = Math.sin(a), base = Math.max(0, -h - 56);
    const y = h + base * (.5 - .5 * c) * .74;
    return [.001 * s * radio(1), cy + .001 * y, cz + .001 * c * radio(c > 0 ? 3 : 2)];
  };
  const linea = (n, f, c, radio, eje = [0, 1, 0]) => tubo(o, Array.from({ length: n + 1 }, (_, i) => [...f(i / n), radio]), c, { nu: 6, eje });
  const inicio = o.p.length / 3;
  o.brillo = .62;
  piel(o, 64, perfil.length - 1, (u, v) => punto(u * TAU, perfil[Math.round(v * (perfil.length - 1))][0]), color, { fijo: true });
  const fin = o.p.length / 3;
  o.brillo = .14;
  linea(48, u => punto(u * TAU, -125), goma, .006);
  piel(o, 48, 2, (u, v) => punto(-u * TAU, -126 + 6 * v, -38 * v), goma);
  const visor = o.p.length / 3;
  const cristal = (u, v) => {
    const x = u * 2 - 1, lado = x ** 4;
    return punto(x * (1.24 - .086 * (2 * v - 1) ** 4), -36 + 89 * v + lado * (26 - 39 * v), 6 + 4 * (1 - x * x) + 10 * Math.sin(Math.PI * v) * (1 - .55 * x * x));
  };
  o.brillo = 1;
  piel(o, 48, 12, cristal, [.009, .014, .022], { abierta: true });
  const cierre = o.p.length / 3;
  o.brillo = .12;
  for (const v of [0, 1]) linea(44, u => cristal(u, v), goma, .0036);
  for (const l of [-1, 1]) {
    const x = l < 0 ? 0 : 1;
    linea(14, v => cristal(x, v), goma, .0036, [0, 0, 1]);
    const p = punto(l * 1.32, 13, 3);
    o.brillo = .45;
    for (const [r, m, c] of [[.021, 0, goma], [.015, .003, titanio], [.010, .005, carbono], [.004, .006, titanio]]) {
      bola(o, [p[0] + l * m, p[1], p[2]], [.004, r, r], c, { nu: 14, nv: 7 });
    }
    // Franja de equipo que se estrecha en las sienes y entradas a ambos lados de la mentonera.
    for (const [h, ancho, c] of [[-72, 17, carbono], [-51, 5, viva]]) {
      piel(o, 42, 2, (u, v) => {
        const f = l < 0 ? 1 - u : u;
        return punto(l * (.22 + f * 2.92), h + 22 * f + v * ancho * (1 - .6 * f), 1.8);
      }, c, { abierta: true });
    }
    for (const [h, a] of [[-80, .19], [73, .45]]) {
      const q = punto(l * a, h, 2);
      bola(o, q, [.019, .008, .004], goma, { gx: h > 0 ? -.56 : .26, gy: l * a, e: .44, nu: 16, nv: 8 });
    }
    // Doble filete de pintura sobre la frente.
    piel(o, 3, 15, (u, v) => punto(l * .19 + .127 * (u - .5), 57 + 93 * v, 1.6), viva, { abierta: true });
  }
  o.brillo = .18;
  for (let k = -2; k <= 2; k++) linea(10, u => punto((u - .5) * .45, -105 + 4 * k, 2), goma, .00165);
  return { inicio, fin, visor, cierre };
}

// Gafas de protección sobre la frente. La cinta contornea el cráneo y la lente se curva en dos ejes.
export function gafasTaller(o, cy, cz, color, contorno) {
  const goma = lin('#252428'), acero = lin('#989791');
  const cristal = (u, v) => {
    const x = 2 * u - 1, y = 2 * v - 1, m = 1 - .115 * y ** 4;
    return [.081 * x * m, cy + .067 + .025 * y * (1 - .19 * x ** 6) - .009 * x * x,
      cz + .123 - .053 * (x * m) ** 2 - .010 * y - .005 * y * y];
  };
  const linea = (n, f, c, r, eje) => tubo(o, Array.from({ length: n + 1 }, (_, i) => [...f(i / n), r]), c, { nu: 6, eje });
  o.brillo = .09;
  piel(o, 42, 4, (u, v) => {
    const a = 1.01 + u * (TAU - 2.02), dy = .039 + (v - .5) * .028 + .016 * Math.cos(a);
    const x = Math.sin(a), z = Math.cos(a), r = contorno(x, dy / .088, z) + .004;
    const radio = Math.max(.079, Math.sqrt(Math.max(0, r * r - dy * dy)));
    return [radio * x, cy + dy, cz + radio * z];
  }, goma, { abierta: true });
  const visor = o.p.length / 3;
  o.brillo = 1;
  piel(o, 28, 8, cristal, [.013, .008, .004], { abierta: true });
  const cierre = o.p.length / 3;
  for (const k of [0, 1]) {
    o.brillo = .13;
    linea(28, t => cristal(t, k), goma, .0055, [0, 1, 0]);
    linea(10, t => cristal(k, t), goma, .006, [0, 0, 1]);
    linea(26, t => {
      const [x, y, z] = cristal(t, k);
      return [x, y + (k ? .002 : -.002), z + .0046];
    }, color, .00165, [0, 1, 0]);
    const [x, y, z] = cristal(k, .5);
    o.brillo = .42;
    bola(o, [x, y, z - .008], [.009, .016, .017], goma, { e: .55, nu: 10, nv: 6 });
    bola(o, [x * 1.1, y, z - .006], [.003, .005, .005], acero, { nu: 8, nv: 5 });
  }
  return { visor, cierre };
}
