// Los veinte coches de la 0.61. Mismo taller que modelos.mjs: perfiles en metros y piezas recortadas en la chapa.
// Arriba, piezas que se repiten con otras medidas; abajo, cada coche con su silueta, su mirada y su zaga.
import { caja, poli } from './carrocero.mjs';
import { arriba, caja2, detras, escape, flanco, frente, gota, lunas, manilla, matricula, puerta } from './modelos.mjs';
import { aleron as alaPro, canard, difusor as rampa, hoja, jaula, loft, optica, placa, toma, torno } from './piezas.mjs';
const abs = Math.abs, hipo = Math.hypot, sua = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const aro = (x, y, r, a = 0, b = 6.2832, n = 18) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(a + (b - a) * i / n) * r, y + Math.sin(a + (b - a) * i / n) * r]);
const disco = (x, y, r) => (X, Y) => hipo(X - x, Y - y) - r;
/** Faro redondo con su aro de luz. arco: de qué ángulo a qué ángulo se enciende */
const redondo = (E, x, y, r, { hondo = .052, arco = [0, 6.2832], marco = null, ...q } = {}) => { optica(E, frente(disco(x, y, r)), { hondo, focos: [[x, y, r * .58, hondo * .7]], guias: arco ? [{ P: aro(x, y, r * .82, ...arco), r: .0065, h: hondo * .4 }] : [], ...q }); if (marco) E.cortar(marco, frente((X, Y) => hipo(X - x, Y - y) - r - .012), { mete: -.006 }); };
const piloto = (E, x, y, r, { hondo = .036, foco = true } = {}) => optica(E, detras(E, disco(x, y, r)), { atras: true, hondo, focos: foco ? [[x, y, r * .52, hondo * .7]] : [], guias: [{ P: aro(x, y, r * .78), r: .007, h: hondo * .4 }] });
/** Lamas de lado a lado de una boca, y barrotes de pie */
const lamas = (E, x0, x1, ys, { k = 'carbono', g = .010, sale = -.024, f = .03 } = {}) => { for (const y of ys) E.labio(k, x0, x1, y, g, sale, f); };
const barrotes = (E, xs, y, alto, { k = 'carbono', g = .012, mete = .045 } = {}) => { for (const x of xs) E.T.bloque(k, x, y, E.punto(abs(x), y).p[2] - mete, g, alto, .03, { r: .004, espejo: x !== 0 }); };
const rango = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
/** Joroba con boca en el capó o en el techo. sobre: altura donde se apoya */
const joroba = (E, { z, L = .6, w = .21, h = .075, x = 0, sobre = null, k = 'pintura', atras = false }) => {
  const { T } = E, y0 = sobre || ((X, Z) => E.alto(abs(X), Z)), G = [], s = atras ? -1 : 1; for (let i = 0; i <= 11; i++) { const u = i / 11, Z = z - s * u * L, H = h * (1 - sua(.05, 1, u)); G.push([-1, -.88, -.5, 0, .5, .88, 1].map(q => { const X = x + q * w * (1 - .18 * u); return [X, y0(X, Z) - .005 + H * (1 - abs(q) ** 8), Z]; })); }
  loft(T, k, G, { espejo: x !== 0, centro: i => [x, -1, G[i][0][2]] }); T.bloque('negro', x, y0(x, z) + h * .42, z - s * .012, w * 1.72, h * .66, .02, { r: h * .12, luz: .3 });
};
/** Cola de pato: sigue el borde del maletero */
const pato = (E, { w = .74, h = .075, k = 'pintura', z0 = .12, sale = .075, curva = .08 } = {}) => { const G = []; for (let i = 0; i <= 14; i++) { const u = i / 14, x = u * w, z = E.zr + z0 + curva * u ** 4, y = E.alto(x, z + .05), H = h * (1 - u ** 8); G.push([[x, E.alto(x, z + .14) - .030, z + .14], [x, E.alto(x, z + .10) + .005, z + .10], [x, y + H * .28, z + .03], [x, y + H, z - sale], [x, y + H - .012, z - sale - .010], [x, y - .032, z - .02]]); } loft(E.T, k, G, { cierra: true, tapas: true }); };
/** Visera al final del techo */
const visera = (E, { w = .56, z, L = .20, k = 'pintura', h = .012, cae = .03 }) => { const G = []; for (let i = 0; i <= 12; i++) { const u = i / 12, x = u * w, Z = z + .05 * u ** 4, y = E.R(z + .10) - .002 - cae * u * u; G.push([[x, y - .026, Z + .17], [x, y + .008, Z + .08], [x, y + h, Z - L], [x, y + h - .016, Z - L], [x, y - .075, Z + .02]]); } loft(E.T, k, G, { cierra: true, tapas: true }); };
const estribo = (E, { y = .14, w = .14, L = 1.8, z = 0, k = 'carbono', g = .024, sale = .04 } = {}) => E.T.bloque(k, E.F.ancho - sale, y, z, w, g, L, { r: g * .42 });
const fondo = (E, { a = .90, b = .74, y0 = .12, y1 = .38, w = .62, alto = .22, y = .15, L = .46, n = 5 } = {}) => { E.cortar('carbono', detras(E, poli([[-a, y0], [a, y0], [b, y1], [-b, y1]])), { mete: .035, luz: () => .7 }); rampa(E, { ancho: w, y, alto, fondo: L, n }); };
const colas = (E, xs, y, r, sale = .008) => { for (const x of xs) escape(E, x, y, E.zr - sale, r); };
const branquias = (E, z, y, a, b, paso = .050) => E.cortar('negro', v => v[7] <= 1.01 && v[0] > .5 ? Math.max(caja(v[2] - z, v[1] - y, a, b, .012), paso * .26 - abs(((v[2] % paso) + paso) % paso - paso / 2)) : 1, { mete: .022, luz: () => .3 });
const rejas = (E, x, z, a, b, paso = .066) => toma(E, arriba((X, Z) => Math.max(caja(X - x, Z - z, a, b, .025), paso * .2 - abs(((Z % paso) + paso) % paso - paso / 2))), { mete: .030, marco: 0, luz: .3 });
/** Altura del cristal de atrás (o del techo, si aún no ha empezado a caer) en el eje del coche */
const luneta = (E, z) => { const K = E.F.cabina, rg = K.canto || .06; if (z >= K.cola[1]) return E.R(z); let a = 0, b = 1; for (let i = 0; i < 24; i++) { const v = (a + b) / 2, zr = K.cola[0] + (K.cola[1] - K.cola[0]) * v - (K.combaCola ?? .025) * Math.sin(Math.PI * v); if (zr < z) a = v; else b = v; } const v = (a + b) / 2, yb = E.S(z) - .03 - (K.hunde || 0); return Math.max(E.S(z) - .02, yb + (E.R(z) - rg - yb) * v + rg * Math.max(0, v - .6)); };
/** Persianas sobre la luneta o la tapa del motor */
const persiana = (E, z0, z1, n, w0, w1, k = 'negro') => { for (let i = 0; i < n; i++) { const u = i / (n - 1), z = z0 + (z1 - z0) * u, q = Math.atan2(luneta(E, z + .06) - luneta(E, z - .06), .12); E.T.bloque(k, 0, luneta(E, z) + .022, z, w0 + (w1 - w0) * u, .013, abs(z1 - z0) / n * .82, { r: .005, cabeceo: q + .12 }); } };
/** Faros de tramo: cuatro focos redondos en su barra */
const deTramo = (E, { y, z, xs = [.17, .46], r = .082 }) => { const { T } = E; for (const x of xs) { torno(T, 'carbono', [x, y, z - .07], [0, 0, 1], [[r * .5, -.03], [r * .98, .02], [r * 1.06, .075], [r * .98, .080]], { N: 24 }); torno(T, 'cromo', [x, y, z - .07], [0, 0, 1], [[r * .98, .078], [r * .74, .050]], { N: 22 }); torno(T, 'faro', [x, y, z - .07], [0, 0, 1], [[r * .80, .056], [r * .50, .070], [.0001, .076]], { N: 22 }); T.bloque('carbono', x, y - r * 1.05, z - .06, .035, .07, .05, { r: .008 }); } T.tubo('carbono', [[-xs.at(-1) - .10, y - r * 1.15, z - .07], [xs.at(-1) + .10, y - r * 1.15, z - .07]], .014, { N: 8 }); };
const faldillas = (E, zs, { w = .24, h = .20, k = 'negro' } = {}) => { for (const z of zs) E.T.bloque(k, E.F.ancho - w * .48, E.F.bajo + h * .34, z, w, h, .012, { r: .004, cabeceo: .10, luz: .8 }); };
const moldura = (E, y, z0, z1, k = 'negro', g = .040, sale = .006) => E.T.bloque(k, E.F.ancho - .010, y, (z0 + z1) / 2, .024 + sale, g, z1 - z0, { r: .008 });

export const NUEVOS = {
  // Utilitario cuadrado de los ochenta: morro chato, faro redondo en parrilla negra, portón casi vertical
  burgao: {
    tapa: { w: .58, y: .560, lado: .440 }, letras: ['BURGAO', .600, { x: -.40, paso: .034, alto: .022 }], antena: .18,
    ejes: [1.18, -1.14], radio: .285, ancho: .790, bajo: .165, hueco: .044, frente: 1.80, cola: -1.74, nf: 7, nr: 8, aleta: .020, hueca: .008, cadera: [.012, .014], canto: .036,
    cintura: [[-1.74, .860], [-1.14, .875], [0, .848], [.7, .820], [1.18, .790], [1.80, .705]], techo: [[-1.66, 1.225], [-1.2, 1.335], [-.6, 1.378], [0, 1.368], [.3, 1.325]],
    morro: [[0, .07], [.22, .015], [.45, 0], [.7, .008], [1, .06]], zaga: [[0, .09], [.22, .01], [.45, 0], [.7, .008], [1, .04]], corona: [[-1.74, .006], [0, .012], [1.2, .020], [1.80, .010]],
    costado: [[0, .040], [.14, .012], [.48, 0], [.66, .006], [.70, .018], [1, .040]], planta: [[-1.74, .99], [-1.14, 1.01], [0, 1], [1.18, 1.01], [1.80, .99]], quilla: .006,
    cabina: { frente: [.88, .27], cola: [-1.70, -1.42], ancho: [.705, .580], nf: 5.5, nr: 6, comba: .014, combaCola: .005, altura: .48, canto: .042, techoNegro: false, lunas: lunas({ para: .035, lat: [[.07, .47], [.505, .86]], luneta: .07, v: [.10, .94], vl: [.10, .90], vt: [.14, .90] }) },
    asiento: -.10,
    detalles(E) {
      const { T, cortar } = E;
      redondo(E, .560, .590, .078, { hacia: .95 }); optica(E, frente(caja2(.715, .590, .040, .060, .008)), { hondo: .024, k: 'ambar', guias: [{ P: [[.700, .590], [.730, .590]], r: .022, h: .014 }] }); cortar('negro', frente(caja2(0, .590, .775, .088, .010)), { mete: .020 }); lamas(E, 0, .455, rango(.530, .650, 6), { g: .008, sale: -.008, f: .02 }); T.bloque('cromo', .30, .612, E.zf - .030, .09, .022, .008, { r: .003, espejo: false }); E.labio('piloto', 0, .770, .512, .006, .004, .01);
      E.labio('negro', 0, .96, .395, .125, .050, .04); E.labio('cromo', 0, .92, .452, .005, .052, .01); for (const x of [.42]) { T.bloque('negro', x, .490, E.zf + .070, .16, .085, .05, { r: .016 }); T.tapa('ambar', [x, .490, E.zf + .097], [0, 0, 1], .034); } E.labio('negro', 0, .92, .215, .060, .024, .10); E.capo(.58, .92, 1.70, .03);
      puerta(E, -.44, .78, .25, .84, .03); manilla(E, -.30, .690); moldura(E, .440, -.76, .80); moldura(E, .468, -.76, .80, 'piloto', .006, .012); T.bloque('negro', E.F.ancho - .030, .185, .02, .07, .050, 1.64, { r: .012 });
      for (const y of [.720, .640]) optica(E, detras(E, caja2(.655, y, .058, .036, .006)), { atras: true, hondo: .022, junta: 0, guias: [{ P: [[.612, y], [.698, y]], r: .016, h: .012 }] }); optica(E, detras(E, caja2(.655, .560, .058, .036, .006)), { atras: true, k: 'ambar', hondo: .022, junta: 0, guias: [{ P: [[.612, .560], [.698, .560]], r: .016, h: .012 }] }); cortar('negro', detras(E, caja2(.655, .640, .072, .130, .010)), { mete: .010 });
      E.labio('negro', E.P - .94, E.P, .400, .115, .046, .04); E.labio('cromo', E.P - .90, E.P, .452, .005, .048, .01); matricula(E, .660, E.zr - .010); colas(E, [.40], .235, .028, -.02); visera(E, { w: .56, z: -1.52, L: .15, k: 'negro' });
    },
  },
  // Bola de ciudad con el motor detrás: faros redondos sobre la aleta, bigote cromado y tapa del motor con rejillas
  lapa: {
    tapa: { w: .43, y: .470, lado: .400 }, letras: ['LAPA', .545, { x: -.02, paso: .040, alto: .022 }],
    ejes: [1.00, -.98], radio: .272, ancho: .745, bajo: .155, hueco: .038, frente: 1.62, cola: -1.58, nf: 2.9, nr: 3.0, aleta: .022, hueca: .016, cadera: [.018, .028],
    canto: [[-1.58, .15], [-.98, .20], [0, .10], [.6, .12], [1.00, .19], [1.62, .13]],
    cintura: [[-1.58, .740], [-1.3, .865], [-.98, .915], [-.3, .878], [.4, .856], [1.00, .850], [1.35, .775], [1.62, .620]], techo: [[-1.45, .98], [-1.1, 1.20], [-.6, 1.335], [-.1, 1.370], [.25, 1.335]],
    morro: [[0, .10], [.25, .015], [.45, 0], [.75, .045], [1, .15]], zaga: [[0, .16], [.28, .03], [.5, 0], [.8, .04], [1, .13]], corona: [[-1.58, .03], [-.98, .02], [0, .02], [.7, .02], [1.00, -.020], [1.35, .012], [1.62, .028]], valle: [[.14, .62], [.16, .62]],
    costado: [[0, .060], [.14, .014], [.44, 0], [.62, .008], [.80, .028], [1, .062]], nervios: [{ v: [.62, .56], a: .010, sube: .03, baja: .10 }], quilla: .010,
    cabina: { frente: [.82, .20], cola: [-1.40, -.90], ancho: [.650, .500], nf: 3.4, nr: 3.2, comba: .025, combaCola: -.02, altura: .44, canto: .080, techoNegro: false, lunas: lunas({ para: .04, lat: [[.07, .55], [.585, .80]], luneta: .12, v: [.12, .92], vl: [.14, .86], vt: [.26, .88], r: .06 }) },
    asiento: -.04, asientoX: .30,
    detalles(E) {
      const { T, cortar } = E;
      redondo(E, .570, .640, .092, { hondo: .048, hacia: .86, marco: 'cromo' }); redondo(E, .545, .425, .036, { hondo: .030, arco: null, k: 'ambar' }); E.labio('cromo', .05, .34, .560, .012, .006, .02); T.disco('cromo', 0, .560, E.zf + .004, .046, 1, { espejo: false }); T.disco('piloto', 0, .560, E.zf + .008, .034, 1, { espejo: false });
      toma(E, frente(caja2(0, .300, .40, .050, .046)), { mete: .055, marco: .010 }); lamas(E, 0, .36, [.285, .315], { k: 'cromo', g: .007, sale: -.010 }); E.labio('cromo', 0, .82, .400, .020, .040, .04); for (const x of [.20]) T.bloque('cromo', x, .405, E.zf + .036, .035, .085, .04, { r: .015 }); E.labio('piloto', 0, .74, .205, .008, .026, .02); E.capo(.44, .90, 1.42, .16);
      puerta(E, -.44, .68, .22, .86, .09); manilla(E, -.30, .700); moldura(E, .330, -.60, .62, 'cromo', .010, 0); for (const z of [.0, -.10]) T.bloque('piloto', E.F.ancho + .001, .275 + z * 0, z, .012, .055, .05, { r: .004, cabeceo: .4 }); toma(E, flanco(E, caja2(-.60, .755, .075, .030, .020)), { mete: .030, marco: .007, k: 'cromo' });
      // La tapa del motor va entreabierta, como los de carreras de la época
      { const G = []; for (let i = 0; i <= 8; i++) { const x = i / 8 * .40; G.push([[x, .835 - .03 * (x / .4) ** 2, E.zr + .26], [x, .800 - .03 * (x / .4) ** 2, E.zr + .04], [x, .775 - .03 * (x / .4) ** 2, E.zr - .10], [x, .760 - .03 * (x / .4) ** 2, E.zr - .095], [x, .775 - .03 * (x / .4) ** 2, E.zr + .06]]); } loft(T, 'pintura', G, { cierra: true, tapas: true }); } for (const x of [.09, .20, .31]) for (const z of [.02, .13]) T.bloque('negro', x, .815, E.zr + z, .060, .008, .075, { r: .003, cabeceo: .15 });
      piloto(E, .545, .590, .062); E.labio('cromo', E.P - .82, E.P, .385, .020, .040, .04); matricula(E, .455, E.zr - .012, .09); colas(E, [-.09, .09], .245, .044, .03); T.bloque('carbono', 0, .195, E.zr + .06, 1.0, .02, .22, { r: .008 });
    },
  },
  // Camioneta baja de calle: morro de berlina, cabina corta, caja abierta con arco y rueda de repuesto
  majorero: {
    tapa: { sale: .010, lado: .520 }, letras: ['MAJORERO', .640, { paso: .064, alto: .032 }],
    ejes: [1.44, -1.42], radio: .350, ancho: .905, bajo: .150, hueco: .040, frente: 2.24, cola: -2.32, nf: 6.0, nr: 8.5, aleta: .028, hueca: .020, cadera: [.024, .030], canto: .042, aletin: { g: .050, s: .020, k: 'negro' },
    cintura: [[-2.32, .905], [-1.42, .912], [-.4, .900], [.6, .885], [1.44, .860], [2.24, .765]], techo: [[-.78, 1.290], [-.4, 1.335], [0, 1.340], [.36, 1.295]],
    morro: [[0, .06], [.22, .012], [.45, 0], [.70, .008], [1, .06]], zaga: [[0, .05], [.3, 0], [.6, 0], [1, .015]], corona: [[-2.32, .0], [0, .012], [1.2, .022], [2.24, .012]],
    costado: [[0, .040], [.14, .010], [.48, 0], [.66, .008], [.72, .022], [1, .046]], planta: [[-2.32, .985], [-1.42, 1.01], [0, 1], [1.44, 1.01], [2.24, .98]], quilla: .012,
    bulto: (x, z) => z > .9 ? .034 * (1 - Math.min(1, Math.max(0, (abs(x) - .30) / .05))) * Math.min(1, (z - .9) / .3) : 0,
    cabina: { frente: [.96, .24], cola: [-.86, -.60], ancho: [.755, .595], nf: 4.8, nr: 8, comba: .016, combaCola: 0, altura: .42, canto: .046, techoNegro: false, lunas: lunas({ para: .035, lat: [[.07, -.09]], luneta: .10, v: [.10, .94], vl: [.10, .90], vt: [.12, .88] }) },
    asiento: -.08,
    detalles(E) {
      const { T, cortar } = E;
      for (const x of [.560, .725]) optica(E, frente(caja2(x, .640, .068, .052, .010)), { hondo: .044, hacia: .95, focos: [[x, .640, .036, .030]], guias: [{ P: [[x - .055, .600], [x + .055, .600]], r: .006 }] }); optica(E, frente(caja2(.850, .640, .032, .050, .008)), { hondo: .024, k: 'ambar', guias: [{ P: [[.848, .610], [.848, .670]], r: .018, h: .014 }] }); cortar('negro', frente(caja2(0, .640, .890, .068, .012)), { mete: .022 }); lamas(E, 0, .46, [.605, .640, .675], { k: 'cromo', g: .009, sale: -.008 }); T.bloque('piloto', 0, .640, E.zf - .010, .05, .040, .012, { r: .004, espejo: false });
      E.labio('negro', 0, 1.02, .455, .110, .044, .05); E.labio('cromo', 0, .98, .505, .006, .046, .01); toma(E, frente(caja2(0, .300, .56, .070, .016)), { mete: .080, marco: .012 }); lamas(E, 0, .52, [.275, .325]); for (const x of [.76]) redondo(E, x, .300, .052, { hondo: .036, k: 'ambar', arco: null, marco: 'negro' }); hoja(E, { hasta: 1.04, y: .165, sale: .055, tirante: 0 }); E.capo(.62, 1.02, 2.14, .05); for (const x of [.36]) toma(E, arriba(poli([[x, 1.26], [x + .15, 1.22], [x + .15, 1.44], [x, 1.48]])), { mete: .035, marco: .010 });
      puerta(E, -.56, .82, .27, .87, .04); manilla(E, -.42, .770); moldura(E, .470, -.86, .92); T.tubo('cromo', [[E.F.ancho - .10, .190, .80], [E.F.ancho + .020, .180, .64], [E.F.ancho + .020, .180, -.70]], .036, { espejo: true, N: 14 }); (E.escapes ||= []).push([E.F.ancho + .020, .180, -.72], [-E.F.ancho - .020, .180, -.72]);
      // Caja, arco y repuesto tumbado
      toma(E, arriba(caja2(0, -1.60, .560, .610, .030)), { mete: .175, marco: .020, k: 'negro', luz: .6 }); for (const x of rango(.08, .48, 4)) T.bloque('carbono', x, .738, -1.60, .030, .012, 1.16, { r: .004, luz: .7 }); T.tubo('cromo', [[.66, .87, -.98], [.62, 1.18, -.94], [.55, 1.315, -.92], [0, 1.330, -.92]], .028, { espejo: true, N: 12 }); T.tubo('cromo', [[.62, 1.20, -.94], [.66, .89, -1.66]], .022, { espejo: true, N: 10 });
      torno(T, 'negro', [0, .748, -1.72], [0, 1, 0], [[.18, .0], [.31, .01], [.335, .05], [.335, .14], [.31, .185], [.22, .19], [.20, .13]], { N: 30, espejo: false }); torno(T, 'cromo', [0, .748, -1.72], [0, 1, 0], [[.205, .13], [.11, .12], [.05, .14], [.0001, .14]], { N: 24, espejo: false });
      optica(E, detras(E, caja2(.790, .690, .050, .120, .012)), { atras: true, hondo: .026, guias: [.620, .690, .760].map(y => ({ P: [[.760, y], [.820, y]], r: .013, h: .012 })) }); cortar('pintura', detras(E, caja2(0, .700, .640, .125, .02)), { junta: .009 }); E.labio('negro', E.P - .98, E.P, .455, .115, .046, .05); E.labio('cromo', E.P - .94, E.P, .507, .006, .048, .01); matricula(E, .340, E.zr + .010, .10); fondo(E, { a: .80, b: .70, y0: .16, y1: .280, w: .50, alto: .12, y: .175, L: .34, n: 4 }); pato(E, { w: .74, h: .035, sale: .045, k: 'negro', z0: .06 });
    },
  },
  // Coche mínimo con el motor en medio: cúpula de cristal, faros saltones y toma de periscopio
  chinijo: {
    tapa: { w: .44, y: .610, lado: .470 }, letras: ['CHINIJO', .545, { paso: .040, alto: .022 }],
    ejes: [1.08, -1.04], radio: .285, ancho: .742, bajo: .115, hueco: .034, frente: 1.70, cola: -1.62, nf: 3.4, nr: 5.4, aleta: .026, hueca: .050, cadera: [.016, .030],
    canto: [[-1.62, .06], [-1.04, .12], [-.2, .06], [.6, .07], [1.08, .13], [1.70, .06]],
    cintura: [[-1.62, .800], [-1.04, .850], [-.4, .795], [.4, .755], [.8, .760], [1.08, .755], [1.4, .650], [1.70, .480]], techo: [[-1.35, .90], [-.8, 1.075], [-.35, 1.155], [.0, 1.160], [.3, 1.110]],
    morro: [[0, .05], [.22, 0], [.5, .03], [.8, .09], [1, .19]], zaga: [[0, .14], [.28, .02], [.5, 0], [.8, .01], [1, .04]], corona: [[-1.62, .0], [-1.0, -.02], [0, .02], [.8, .0], [1.08, -.050], [1.4, -.015], [1.70, .012]], valle: [[.16, .60], [.18, .6]],
    costado: [[0, .048], [.12, .010], [.42, 0], [.60, .010], [.78, .032], [1, .066]], quilla: .006,
    cabina: { frente: [.94, .20], cola: [-1.26, -.50], ancho: [.625, .440], nf: 2.8, nr: 3.4, comba: .040, combaCola: -.02, altura: .40, canto: .060, techoNegro: true, lunas: lunas({ para: .02, lat: [[.07, .58]], luneta: .12, v: [.12, .95], vl: [.14, .92], vt: [.26, .90], r: .06 }) },
    asiento: .02, asientoX: .27,
    detalles(E) {
      const { T, cortar } = E;
      optica(E, frente(gota(.610, .545, .115, .062, .32, 2.2), 2.4), { hondo: .046, focos: [[.565, .528, .030], [.645, .558, .030]], guias: [{ P: [[.520, .505], [.600, .500], [.690, .548]], r: .006 }] }); toma(E, frente(poli([[-.30, .175], [.30, .175], [.40, .330], [-.40, .330]])), { mete: .07 }); toma(E, frente(disco(.560, .275, .062)), { mete: .045, marco: .010 }); redondo(E, .560, .275, .040, { hondo: .032, arco: null, k: 'ambar' }); hoja(E, { hasta: .86, y: .125, sale: .045, tirante: 0 });
      toma(E, arriba(poli([[-.22, 1.22], [.22, 1.22], [.17, 1.34], [-.17, 1.34]])), { mete: .035, marco: .010 }); E.capo(.40, 1.06, 1.52, .16); puerta(E, -.40, .66, .20, .80, .08); manilla(E, -.30, .650);
      toma(E, flanco(E, poli([[-.44, .620], [-.62, .720], [-.68, .430], [-.52, .370]])), { mete: .075, marco: .012 }); estribo(E, { y: .125, L: 1.40, w: .12 });
      joroba(E, { z: -.10, L: .62, w: .125, h: .105, sobre: (x, z) => E.R(z) - .006, k: 'carbono' }); persiana(E, -.74, -1.14, 4, .60, .46);
      for (const x of [.560, .420]) piloto(E, x, .665, .054); cortar('negro', detras(E, caja2(0, .665, .630, .072, .060)), { mete: .016 }); matricula(E, .420, E.zr - .012, .09); fondo(E, { a: .66, b: .52, y0: .12, y1: .320, w: .42, alto: .15, y: .14, L: .34, n: 4 }); colas(E, [-.062, .062], .300, .044, .012);
      alaPro(E, { y: 1.020, z: -1.50, w: .64, c: .20, cab: .12, pie: .34, base: [.835, -1.36], cuello: false, deriva: [.07, .06], flecha: .03 });
    },
  },
  // Compacto de rallye de los noventa: cuadrado, cuatro faros, aletas en caja y capó lleno de rejillas
  orchilla: {
    tapa: { w: .60, y: .500, lado: .580, sale: .010 }, letras: ['ORCHILLA', .560, { x: -.36, paso: .034, alto: .021 }], antena: .10,
    ejes: [1.27, -1.21], radio: .325, ancho: .835, bajo: .140, hueco: .036, frente: 1.96, cola: -1.86, nf: 6.5, nr: 7.5, aleta: .026, hueca: .010, cadera: [.045, .050], canto: .038, aletin: { g: .070, s: .036, k: 'pintura' },
    cintura: [[-1.86, .900], [-1.21, .915], [0, .885], [.7, .862], [1.27, .830], [1.96, .745]], techo: [[-1.78, 1.245], [-1.3, 1.345], [-.6, 1.382], [0, 1.366], [.32, 1.318]],
    morro: [[0, .06], [.22, .012], [.45, 0], [.7, .010], [1, .065]], zaga: [[0, .10], [.22, .012], [.45, 0], [.7, .010], [1, .045]], corona: [[-1.86, .006], [0, .014], [1.2, .022], [1.96, .012]],
    costado: [[0, .044], [.14, .012], [.48, 0], [.64, .008], [.70, .022], [1, .046]], planta: [[-1.86, .985], [-1.21, 1.01], [0, 1], [1.27, 1.01], [1.96, .985]], quilla: .006,
    bulto: (x, z) => z > .9 ? .034 * (1 - Math.min(1, Math.max(0, (abs(x) - .30) / .05))) * Math.min(1, (z - .9) / .2) * Math.min(1, Math.max(0, (1.86 - z) / .16)) : 0,
    cabina: { frente: [.97, .28], cola: [-1.82, -1.50], ancho: [.735, .600], nf: 5, nr: 6, comba: .016, combaCola: .005, altura: .46, canto: .044, techoNegro: false, lunas: lunas({ para: .035, lat: [[.07, .40], [.43, .72], [.75, .92]], luneta: .07, v: [.10, .94], vl: [.10, .90], vt: [.14, .90] }) },
    asiento: -.06,
    detalles(E) {
      const { T, cortar } = E;
      for (const [x, r] of [[.690, .068], [.535, .060]]) redondo(E, x, .632, r, { hondo: .045, hacia: .95, arco: [3.5, 5.9] }); cortar('negro', frente(caja2(0, .632, .780, .080, .010)), { mete: .024 }); lamas(E, 0, .46, rango(.580, .684, 5), { g: .008, sale: -.010, f: .02 }); T.bloque('piloto', 0, .632, E.zf - .016, .012, .13, .012, { r: .004 }); E.labio('piloto', 0, .800, .548, .007, .004, .012);
      E.labio('pintura', 0, .98, .400, .150, .046, .05); for (const x of [.52]) redondo(E, x, .400, .050, { hondo: .030, k: 'ambar', arco: null, marco: 'negro' }); toma(E, frente(caja2(0, .265, .52, .060, .012)), { mete: .07, marco: .010 }); lamas(E, 0, .48, [.250, .282]); hoja(E, { hasta: .98, y: .165, sale: .050, tirante: 0 });
      for (const [x, z] of [[.40, 1.14], [.40, 1.44]]) rejas(E, x, z, .130, .095, .048); joroba(E, { z: 1.70, L: .34, w: .15, h: .042 }); E.capo(.62, .98, 1.88, .04);
      puerta(E, -.04, .84, .25, .88, .03); puerta(E, -.86, -.08, .25, .88, .04); manilla(E, .08, .735); manilla(E, -.74, .745); estribo(E, { y: .150, w: .13, L: 1.60, k: 'pintura', g: .05 }); branquias(E, .72, .560, .085, .040, .040); faldillas(E, [.82, -1.66], { k: 'negro', h: .17, w: .22 });
      optica(E, detras(E, caja2(.690, .740, .066, .096, .010)), { atras: true, hondo: .026, guias: [.690, .740, .790].map(y => ({ P: [[.645, y], [.735, y]], r: .012, h: .012 })) }); cortar('negro', detras(E, caja2(0, .640, .770, .026, .006)), { mete: .010 }); E.labio('pintura', E.P - .96, E.P, .400, .150, .040, .05); matricula(E, .720, E.zr - .010); colas(E, [.42, .52], .250, .036, .03);
      alaPro(E, { y: 1.420, z: -1.78, w: .60, c: .22, cab: .20, pie: .36, base: [1.290, -1.62], cuello: false, deriva: [.10, .05], flecha: .02 });
    },
  },
  // Clásico de los sesenta: morro ovalado interminable, aletas de curva entera y trasera de lágrima
  falua: {
    tapa: { w: .45, y: .640, lado: .400 }, letras: ['FALUA', .565, { paso: .046, alto: .020 }], juntas: { d: .10 },
    ejes: [1.36, -1.20], radio: .335, ancho: .830, bajo: .150, hueco: .034, frente: 2.30, cola: -2.02, nf: 2.3, nr: 2.6, aleta: .020, hueca: .040, cadera: [.022, .050],
    canto: [[-2.02, .13], [-1.20, .24], [-.3, .12], [.7, .14], [1.36, .25], [1.9, .20], [2.30, .12]],
    cintura: [[-2.02, .680], [-1.6, .830], [-1.20, .895], [-.5, .845], [.3, .805], [1.0, .820], [1.36, .815], [1.8, .725], [2.1, .610], [2.30, .500]], techo: [[-1.85, .80], [-1.3, 1.030], [-.8, 1.170], [-.35, 1.218], [.0, 1.190]],
    morro: [[0, .12], [.25, .025], [.5, 0], [.75, .04], [1, .13]], zaga: [[0, .20], [.28, .04], [.5, 0], [.8, .03], [1, .10]], corona: [[-2.02, .03], [-1.2, .02], [0, .02], [.8, .012], [1.36, -.045], [1.8, -.010], [2.30, .025]], valle: [[.16, .62], null],
    costado: [[0, .070], [.14, .022], [.44, 0], [.60, .006], [.78, .028], [1, .070]], nervios: [{ v: [.52, .50], a: .008, sube: .05, baja: .10 }], quilla: .006,
    bulto: (x, z) => z > .3 ? .036 * Math.exp(-((x / .20) ** 4)) * Math.min(1, (z - .3) / .5) * Math.min(1, Math.max(0, (2.05 - z) / .6)) : 0,
    cabina: { frente: [.62, -.06], cola: [-1.82, -.66], ancho: [.640, .460], nf: 3, nr: 2.6, comba: .028, combaCola: -.045, altura: .36, canto: .062, techoNegro: false, lunas: lunas({ para: .04, lat: [[.07, .46], [.49, .78]], luneta: .13, v: [.12, .94], vl: [.16, .88], vt: [.26, .92], r: .06 }) },
    asiento: -.50, asientoX: .30,
    detalles(E) {
      const { T, cortar } = E;
      redondo(E, .640, .585, .098, { hondo: .062, hacia: .92, marco: 'cromo' }); redondo(E, .610, .400, .036, { hondo: .026, arco: null, k: 'ambar', marco: 'cromo' }); toma(E, frente(gota(0, .420, .400, .098, 0, 2.3)), { mete: .085, marco: .014, k: 'cromo', sale: .006 }); lamas(E, 0, .37, [.420], { k: 'cromo', g: .010, sale: -.010 }); barrotes(E, rango(.06, .34, 5), .420, .150, { k: 'cromo', g: .006, mete: .040 }); T.disco('cromo', 0, .420, E.zf - .020, .038, 1, { espejo: false }); for (const x of [.50]) T.bloque('cromo', x, .390, E.punto(x, .39).p[2] + .026, .040, .13, .035, { r: .016 }); E.labio('cromo', .46, .86, .335, .018, .034, .03);
      rejas(E, .30, 1.02, .075, .120, .040); E.capo(.50, .72, 2.06, .20); puerta(E, -.78, .34, .24, .92, .08); manilla(E, -.62, .735); for (const k of [0, 1, 2]) toma(E, flanco(E, poli([[.72 + k * .070, .690], [.755 + k * .070, .690], [.735 + k * .070, .500], [.700 + k * .070, .500]])), { mete: .028, marco: .007, k: 'cromo', luz: .25 }); moldura(E, .235, -.86, .92, 'cromo', .012, 0);
      for (const y of [.600]) for (const x of [.600, .485, .380]) piloto(E, x, y, .044, { hondo: .026 }); E.labio('cromo', E.P - .90, E.P - .36, .440, .018, .034, .03); T.bloque('cromo', .40, .450, E.zr - .010, .040, .13, .035, { r: .016 }); matricula(E, .470, E.zr - .004, .09); colas(E, [-.42, -.33, .33, .42], .255, .030, .035); pato(E, { w: .52, h: .045, sale: .045, z0: .15 });
    },
  },
  // Compacto de tracción delantera: boca enorme, tres escapes al centro y alerón de dos patas
  tarajal: {
    tapa: { w: .58, y: .560, lado: .660, sale: .014 }, letras: ['TARAJAL', .640, { paso: .044, alto: .022 }], antena: -1.42, ojos: [.80, .500, .050, .011],
    ejes: [1.34, -1.30], radio: .345, ancho: .925, bajo: .125, frente: 2.12, cola: -2.04, nf: 3.8, nr: 4.8, aleta: .026, hueca: .044, cadera: [.016, .030], aletin: { g: .046, s: .016, k: 'pintura' },
    canto: [[-2.04, .07], [-1.30, .13], [-.3, .06], [.6, .06], [1.34, .13], [2.12, .06]],
    cintura: [[-2.04, .985], [-1.30, .985], [-.4, .930], [.5, .890], [1.0, .880], [1.34, .868], [1.75, .795], [2.12, .670]], techo: [[-1.95, 1.195], [-1.5, 1.290], [-.9, 1.360], [-.3, 1.375], [.28, 1.325]],
    morro: [[0, .06], [.22, .01], [.45, 0], [.75, .045], [1, .14]], zaga: [[0, .16], [.28, .03], [.5, 0], [.8, .02], [1, .06]], corona: [[-2.04, .01], [0, .02], [.95, .010], [1.34, -.040], [1.8, -.015], [2.12, .012]], valle: [[.12, .44], null],
    costado: [[0, .056], [.12, .012], [.42, 0], [.58, .008], [.76, .032], [1, .066]], nervios: [{ v: [.82, .58], a: .022, sube: .04, baja: .14 }, { v: [.30, .18], a: .020, sube: .09, baja: .035 }],
    cabina: { frente: [1.08, .22], cola: [-1.98, -1.60], ancho: [.760, .585], nf: 3.6, nr: 4.6, comba: .028, combaCola: .015, altura: .46, canto: .058, techoNegro: true, lunas: lunas({ para: .04, lat: [[.07, .40], [.43, .72], [.755, .88]], luneta: .12, v: [.10, .95], vl: [.12, .88], vt: [.20, .88] }) },
    asiento: -.04,
    detalles(E) {
      const { T, cortar } = E;
      optica(E, frente(poli([[.480, .640], [.960, .735], [1.010, .665], [.900, .600], [.480, .575]])), { hondo: .048, focos: [[.620, .620, .024], [.715, .634, .024], [.810, .650, .024]], guias: [{ P: [[.505, .628], [.940, .712], [.975, .668]], r: .0075 }] }); cortar('negro', frente(caja2(0, .608, .50, .034, .008)), { mete: .016 }); T.bloque('piloto', .22, .608, E.zf - .010, .055, .022, .010, { r: .003, espejo: false });
      toma(E, frente(poli([[-.56, .190], [.56, .190], [.66, .330], [.52, .520], [-.52, .520], [-.66, .330]])), { mete: .09, marco: .014 }); lamas(E, 0, .58, rango(.245, .470, 5)); toma(E, frente(poli([[.74, .200], [.96, .215], [1.00, .470], [.84, .440]])), { mete: .06, marco: .012 }); E.labio('carbono', .78, .96, .325, .012, -.030, .05); hoja(E, { hasta: 1.10, y: .140, sale: .060, tirante: .40 }); E.labio('piloto', 0, 1.06, .162, .006, .040, .02);
      joroba(E, { z: 1.40, L: .30, w: .20, h: .040 }); E.capo(.62, 1.06, 1.94, .12); puerta(E, .02, .92, .25, .99, .05); puerta(E, -.92, -.02, .25, .99, .06); manilla(E, .16, .815); manilla(E, -.78, .830); toma(E, flanco(E, poli([[.93, .700], [1.00, .690], [.97, .400], [.89, .410]])), { mete: .040, marco: .009 }); estribo(E, { y: .148, w: .15, L: 1.82 }); T.bloque('piloto', E.F.ancho + .034, .160, 0, .006, .006, 1.80, { r: .002 });
      optica(E, detras(E, poli([[.40, .880], [.99, .900], [.99, .650], [.88, .650], [.88, .810], [.40, .820]])), { atras: true, hondo: .036, guias: [{ P: [[.43, .850], [.935, .862], [.940, .680]], r: .010 }] }); E.labio('piloto', E.P - .40, E.P, .850, .012, .002, .012); cortar('negro', detras(E, caja2(0, .850, .42, .036, .006)), { mete: .010 });
      toma(E, detras(E, poli([[.74, .300], [.96, .310], [.98, .520], [.82, .480]])), { mete: .045, marco: .010 }); fondo(E, { a: .94, b: .72, y0: .13, y1: .420, w: .60, alto: .23, y: .165, n: 6 }); matricula(E, .600, E.zr - .012); colas(E, [-.110, .110], .345, .050, .02); escape(E, 0, .345, E.zr - .035, .060);
      alaPro(E, { y: 1.385, z: -2.02, w: .80, c: .26, cab: .13, pie: .50, base: [1.090, -1.92], cuello: false, deriva: [.12, .07], flecha: .04 }); visera(E, { w: .54, z: -1.72, L: .14, k: 'carbono' }); for (const x of [.16, .34]) T.bloque('carbono', x, E.R(-1.60) + .018, -1.66, .010, .050, .18, { r: .003 });
    },
  },
  // Músculo de los setenta con pico: parrilla partida por una nariz, dos tomas y persiana en la luneta
  bimbache: {
    tapa: { w: .66, y: .800, lado: .640, sale: .010 }, letras: ['BIMBACHE', .860, { paso: .060, alto: .026 }],
    ejes: [1.50, -1.34], radio: .358, ancho: .945, bajo: .145, frente: 2.44, cola: -2.24, nf: 4.6, nr: 5.4, aleta: .030, hueca: .034, cadera: [.022, .056], arco: .30,
    canto: [[-2.24, .06], [-1.34, .15], [-.4, .07], [.6, .06], [1.50, .13], [2.44, .06]],
    cintura: [[-2.24, .900], [-1.8, .965], [-1.34, .995], [-.7, .935], [0, .895], [.8, .895], [1.50, .895], [2.0, .850], [2.44, .765]], techo: [[-2.05, .98], [-1.5, 1.135], [-.9, 1.262], [-.4, 1.302], [.10, 1.278], [.35, 1.225]],
    morro: [[0, .16], [.22, .06], [.45, .01], [.65, 0], [.85, .015], [1, .05]], zaga: [[0, .14], [.28, .04], [.55, .015], [.8, 0], [1, .02]], corona: [[-2.24, .005], [-1.3, -.015], [0, .02], [1.0, .010], [1.50, -.020], [2.44, .020]], valle: [[.12, .46], [.12, .5]],
    costado: [[0, .058], [.14, .016], [.42, 0], [.58, .006], [.76, .026], [1, .062]], nervios: [{ v: [.76, .64], a: .020, sube: .05, baja: .16 }], quilla: .010,
    bulto: (x, z) => z > .5 ? .040 * Math.exp(-((x / .13) ** 4)) * Math.min(1, (z - .5) / .5) : 0,
    cabina: { frente: [.64, .02], cola: [-2.00, -.74], ancho: [.765, .555], nf: 3.8, nr: 3.6, comba: .024, combaCola: -.015, altura: .39, canto: .050, techoNegro: false, lunas: lunas({ para: .04, lat: [[.07, .50]], luneta: .16, v: [.10, .95], vl: [.14, .90], vt: [.18, .92] }) },
    asiento: -.42,
    detalles(E) {
      const { T, cortar } = E;
      toma(E, frente(poli([[.060, .560], [.560, .560], [.540, .700], [.090, .715]])), { mete: .07, marco: .012, k: 'negro' }); lamas(E, .08, .54, [.600, .635, .670], { g: .008, sale: -.018 }); redondo(E, .720, .640, .082, { hondo: .055, hacia: .94, marco: 'cromo' }); optica(E, frente(caja2(.900, .640, .050, .034, .010)), { hondo: .022, k: 'ambar', guias: [{ P: [[.865, .640], [.935, .640]], r: .016, h: .012 }] });
      E.labio('pintura', 0, 1.06, .430, .115, .038, .05); toma(E, frente(poli([[-.42, .210], [.42, .210], [.50, .345], [-.50, .345]])), { mete: .07, marco: .010 }); toma(E, frente(caja2(.780, .285, .085, .050, .020)), { mete: .05, marco: .010 }); hoja(E, { hasta: 1.06, y: .160, sale: .055, tirante: 0 });
      joroba(E, { x: .24, z: 1.44, L: .62, w: .105, h: .070 }); E.capo(.64, .74, 2.24, .06); for (const x of [.50]) torno(T, 'cromo', [x, E.alto(x, 2.06) - .002, 2.06], [0, 1, 0], [[.028, -.004], [.028, .004], [.010, .006], [.010, .020], [.0001, .022]], { N: 14 });
      puerta(E, -.72, .54, .25, .97, .05); manilla(E, -.56, .790); toma(E, flanco(E, poli([[.80, .700], [1.02, .730], [1.00, .610], [.84, .600]])), { mete: .050, marco: .010 }); branquias(E, -1.02, .820, .10, .040, .046); T.tubo('cromo', [[E.F.ancho - .10, .195, .54], [E.F.ancho + .015, .190, .38], [E.F.ancho + .015, .190, -.62]], .038, { espejo: true, N: 14 }); (E.escapes ||= []).push([E.F.ancho + .015, .190, -.64], [-E.F.ancho - .015, .190, -.64]); faldillas(E, [-1.86], { h: .16 });
      persiana(E, -.92, -1.72, 7, .92, .74); cortar('negro', detras(E, caja2(0, .715, .840, .062, .014)), { mete: .030 }); for (const x of [.27, .47, .67]) optica(E, detras(E, caja2(x, .715, .085, .042, .008)), { atras: true, hondo: .030, junta: .004, guias: [-.018, .018].map(d => ({ P: [[x - .068, .715 + d], [x + .068, .715 + d]], r: .009, h: .012 })) });
      E.labio('pintura', E.P - 1.0, E.P, .470, .120, .034, .05); matricula(E, .345, E.zr + .040, .10); pato(E, { w: .84, h: .105, sale: .10, z0: .16, k: 'carbono' });
    },
  },
  // Cupé cruzado: hombros altos, faro partido en dos pisos, escudo grande y pasos de rueda negros
  tenique: {
    tapa: { w: .62, y: .555, lado: .476 }, letras: ['TENIQUE', .653, { paso: .064, alto: .028 }], antena: -1.30, faldon: .27, ojos: [.80, .440, .060, .012],
    ejes: [1.44, -1.42], radio: .372, ancho: .965, bajo: .140, hueco: .040, frente: 2.24, cola: -2.24, nf: 4.2, nr: 5, aleta: .034, hueca: .040, cadera: [.022, .036],
    canto: [[-2.24, .07], [-1.42, .13], [-.3, .07], [.6, .07], [1.44, .13], [2.24, .07]],
    cintura: [[-2.24, .909], [-1.42, .936], [-.4, .885], [.5, .849], [1.0, .846], [1.44, .837], [1.85, .781], [2.24, .679]], techo: [[-2.1, 1.095], [-1.5, 1.244], [-.9, 1.334], [-.3, 1.361], [.32, 1.312]],
    morro: [[0, .08], [.22, .015], [.45, 0], [.75, .025], [1, .10]], zaga: [[0, .16], [.28, .03], [.5, 0], [.8, .02], [1, .06]], corona: [[-2.24, .01], [0, .02], [1.0, .022], [1.44, -.010], [2.24, .015]], valle: [[.12, .44], null],
    costado: [[0, .050], [.12, .012], [.42, 0], [.58, .008], [.76, .032], [1, .070]], nervios: [{ v: [.78, .62], a: .022, sube: .05, baja: .16 }, { v: [.30, .24], a: .020, sube: .10, baja: .04 }],
    cabina: { frente: [1.10, .30], cola: [-2.08, -1.36], ancho: [.795, .620], nf: 3.8, nr: 4, comba: .028, combaCola: -.015, altura: .48, canto: .060, techoNegro: true, lunas: lunas({ para: .04, lat: [[.07, .42], [.45, .73], [.76, .89]], luneta: .12, v: [.10, .95], vl: [.12, .88], vt: [.18, .90] }) },
    asiento: -.02,
    detalles(E) {
      const { T, cortar } = E;
      optica(E, frente(poli([[.54, .653], [1.02, .701], [1.04, .666], [.96, .644], [.54, .613]])), { hondo: .030, guias: [{ P: [[.56, .635], [.99, .676]], r: .009 }] }); optica(E, frente(poli([[.64, .529], [.98, .547], [.97, .440], [.68, .423]])), { hondo: .055, focos: [[.745, .483, .034], [.875, .492, .034]] });
      toma(E, frente(poli([[-.40, .361], [.40, .361], [.50, .511], [.42, .666], [-.42, .666], [-.50, .511]])), { mete: .075, marco: .016, k: 'cromo', sale: .006 }); barrotes(E, [0, ...rango(.07, .42, 6)], .511, .265, { k: 'carbono', mete: .040 }); toma(E, frente(poli([[-.60, .210], [.60, .210], [.66, .316], [-.66, .316]])), { mete: .07, marco: .012, k: 'negro' }); lamas(E, 0, .58, [.246, .281]); toma(E, frente(poli([[.76, .228], [1.00, .241], [1.02, .378], [.82, .352]])), { mete: .055, marco: .012, k: 'negro' }); E.labio('cromo', 0, .92, .184, .030, .030, .08);
      E.capo(.66, 1.10, 2.06, .10); for (const x of [.36]) toma(E, arriba(poli([[x, 1.36], [x + .16, 1.30], [x + .15, 1.44], [x + .02, 1.50]])), { mete: .035, marco: .009 }); puerta(E, .04, .94, .27, .90, .05); puerta(E, -.94, 0, .27, .90, .06); manilla(E, .18, .772); manilla(E, -.78, .785); T.bloque('cromo', E.F.ancho + .002, .299, 0, .020, .030, 1.74, { r: .008 }); toma(E, flanco(E, poli([[1.00, .653], [1.10, .644], [1.06, .511], [.98, .520]])), { mete: .035, marco: .010, k: 'cromo' });
      for (const s of [0]) T.tubo('carbono', [[.60, E.R(.05) - .030, .05], [.615, E.R(-.1) + .030, -.08], [.605, E.R(-1.15) + .030, -1.15], [.585, E.R(-1.30) - .030, -1.30]], .016, { espejo: true, N: 10 });
      optica(E, detras(E, poli([[-1.0, .799], [1.0, .799], [1.0, .706], [.84, .706], [.80, .750], [-.80, .750], [-.84, .706], [-1.0, .706]])), { atras: true, hondo: .034, guias: [{ P: [[0, .777], [.92, .777], [.955, .728]], r: .010 }] }); cortar('negro', detras(E, poli([[-.92, .157], [.92, .157], [.80, .405], [-.80, .405]])), { mete: .030, luz: () => .7 }); rampa(E, { ancho: .56, y: .197, alto: .18, n: 5 }); matricula(E, .564, E.zr - .012); colas(E, [-.70, -.57, .57, .70], .316, .054, .010); visera(E, { w: .60, z: -1.45, L: .22, k: 'carbono', h: .02 }); pato(E, { w: .74, h: .050, sale: .06, k: 'carbono' });
    },
  },
  // Descapotable ligero: ojos rasgados, sonrisa corta y dos arcos detrás de los asientos
  verode: {
    tapa: { w: .54, y: .600, lado: .560, sale: .012 }, letras: ['VERODE', .665, { paso: .050, alto: .022 }], ojos: [.72, .420, .050, .010],
    ejes: [1.24, -1.14], radio: .322, ancho: .860, bajo: .122, frente: 1.98, cola: -1.90, nf: 2.9, nr: 3.4, aleta: .026, hueca: .050, cadera: [.026, .044],
    canto: [[-1.90, .09], [-1.14, .19], [-.4, .10], [.5, .10], [1.24, .20], [1.7, .15], [1.98, .08]],
    cintura: [[-1.90, .775], [-1.5, .860], [-1.14, .895], [-.6, .840], [0, .800], [.5, .790], [.95, .805], [1.24, .810], [1.62, .735], [1.98, .560]], techo: [[-1, 1.06], [0, 1.072], [.35, 1.040]],
    morro: [[0, .05], [.22, 0], [.5, .025], [.78, .09], [1, .20]], zaga: [[0, .17], [.28, .03], [.52, 0], [.82, .02], [1, .07]], corona: [[-1.90, .01], [-1.14, -.040], [0, .02], [.9, .0], [1.24, -.080], [1.62, -.030], [1.98, .012]], valle: [[.16, .58], [.16, .56]],
    costado: [[0, .056], [.12, .012], [.42, 0], [.60, .010], [.78, .034], [1, .074]], nervios: [{ v: [.70, .44], a: .016, sube: .05, baja: .16 }, { v: [.24, .18], a: .018, sube: .10, baja: .035 }], quilla: .004,
    cabina: { abierta: true, frente: [.82, .40], cola: [-.76, -.68], ancho: [.690, .600], nf: 2.9, nr: 6, comba: .028, altura: .25, canto: .030, lunas: lunas({ para: .035, lat: [], luneta: null, v: [.12, .92] }) },
    asiento: -.16, asientoX: .33,
    detalles(E) {
      const { T, cortar } = E;
      optica(E, frente(poli([[.540, .505], [.660, .580], [.890, .660], [.940, .625], [.800, .535], [.600, .480]]), 2.0), { hondo: .044, focos: [[.690, .545, .024], [.780, .582, .024]], guias: [{ P: [[.565, .500], [.700, .528], [.900, .630]], r: .007 }] }); toma(E, frente(poli([[-.42, .200], [.42, .200], [.56, .320], [.40, .430], [-.40, .430], [-.56, .320]])), { mete: .08, marco: .012 }); lamas(E, 0, .46, [.270, .320, .370]); toma(E, frente(poli([[.70, .190], [.92, .205], [.92, .330], [.80, .320]])), { mete: .045, marco: .010 }); E.labio('faro', .74, .88, .345, .008, -.004, .015); hoja(E, { hasta: 1.0, y: .135, sale: .050, tirante: 0 });
      for (const x of [.26]) toma(E, arriba(poli([[x, 1.10], [x + .13, 1.05], [x + .12, 1.28], [x + .02, 1.32]])), { mete: .032, marco: .009 }); E.capo(.52, .92, 1.78, .18); puerta(E, -.52, .66, .22, .88, .08); manilla(E, -.38, .700); toma(E, flanco(E, poli([[.72, .620], [.84, .640], [.82, .400], [.74, .420]])), { mete: .035, marco: .009 }); estribo(E, { y: .134, w: .14, L: 1.62 });
      for (const c of [.33]) { T.tubo('cromo', Array.from({ length: 13 }, (_, i) => { const g = i / 12 * Math.PI; return [c + Math.cos(g) * .150, E.alto(c, -.86) - .02 + Math.sin(g) ** .7 * .265, -.86]; }), .021, { espejo: true, N: 12 }); T.bloque('carbono', c, E.alto(c, -.86) + .030, -.92, .34, .070, .16, { r: .030 }); }
      optica(E, detras(E, poli([[.44, .730], [.88, .760], [.90, .660], [.78, .610], [.60, .640]])), { atras: true, hondo: .036, focos: [[.735, .690, .030, .024]], guias: [{ P: [[.48, .715], [.66, .722]], r: .008 }, { P: aro(.735, .690, .046), r: .006, h: .014 }] }); fondo(E, { a: .84, b: .66, y0: .13, y1: .350, w: .52, alto: .17, y: .150, n: 4 }); matricula(E, .480, E.zr - .010); colas(E, [.42, .52], .300, .042, .010); pato(E, { w: .62, h: .050, sale: .06 });
    },
  },
  // Cupé japonés de los noventa, hecho para cruzarse: triple foco bajo cristal, intercooler a la vista y ala alta
  guayota: {
    tapa: { w: .60, y: .660, lado: .580, sale: .012 }, letras: ['GUAYOTA', .550, { paso: .050, alto: .024 }], ojos: [.82, .470, .050, .010],
    ejes: [1.36, -1.24], radio: .348, ancho: .910, bajo: .102, frente: 2.24, cola: -2.16, nf: 3.2, nr: 4.0, aleta: .032, hueca: .050, cadera: [.034, .056],
    canto: [[-2.16, .08], [-1.24, .16], [-.4, .08], [.6, .08], [1.36, .17], [1.9, .12], [2.24, .06]],
    cintura: [[-2.16, .865], [-1.7, .920], [-1.24, .940], [-.6, .885], [0, .848], [.7, .825], [1.36, .815], [1.8, .710], [2.24, .545]], techo: [[-1.9, .95], [-1.4, 1.075], [-.9, 1.200], [-.4, 1.258], [.0, 1.252], [.3, 1.210]],
    morro: [[0, .04], [.22, 0], [.5, .025], [.78, .08], [1, .17]], zaga: [[0, .16], [.28, .03], [.52, 0], [.82, .01], [1, .06]], corona: [[-2.16, .015], [-1.24, -.005], [0, .02], [.9, .010], [1.36, -.055], [1.8, -.020], [2.24, .012]], valle: [[.14, .54], [.14, .56]],
    costado: [[0, .054], [.12, .010], [.42, 0], [.60, .006], [.78, .030], [1, .072]], nervios: [{ v: [.64, .50], a: .010, sube: .05, baja: .14 }, { v: [.24, .18], a: .022, sube: .10, baja: .035 }], quilla: .004,
    cabina: { frente: [.94, .12], cola: [-1.76, -.84], ancho: [.725, .540], nf: 3.4, nr: 3.2, comba: .030, combaCola: -.020, altura: .41, canto: .058, techoNegro: false, lunas: lunas({ para: .04, lat: [[.07, .53], [.565, .76]], luneta: .13, v: [.11, .95], vl: [.14, .90], vt: [.22, .92] }) },
    asiento: -.28,
    detalles(E) {
      const { T, cortar } = E;
      optica(E, frente(poli([[.560, .500], [.660, .610], [.960, .700], [1.030, .640], [.940, .540], [.640, .470]]), 1.8), { hondo: .060, focos: [[.690, .545, .034], [.795, .582, .034], [.900, .622, .034]] }); toma(E, frente(poli([[-.66, .160], [.66, .160], [.60, .400], [-.60, .400]])), { mete: .10, marco: .012 }); for (const y of rango(.190, .370, 9)) E.labio('cromo', 0, .52, y, .010, -.052, .02); E.labio('pintura', 0, .62, .425, .030, .004, .03); toma(E, frente(poli([[.76, .165], [.98, .180], [1.00, .380], [.86, .360]])), { mete: .06, marco: .012 }); hoja(E, { hasta: 1.12, y: .115, sale: .085, tirante: .44 }); canard(E, .84, 1.04, .420, .470, .070); canard(E, .86, 1.04, .335, .375, .055);
      toma(E, arriba(poli([[-.26, 1.30], [.26, 1.30], [.22, 1.48], [-.22, 1.48]])), { mete: .045, marco: .012 }); for (const y of [0]) T.bloque('carbono', 0, E.alto(0, 1.39) - .008, 1.39, .46, .010, .05, { r: .004, cabeceo: .3 }); rejas(E, .48, 1.26, .075, .110); rejas(E, .775, 1.40, .070, .150, .060); E.capo(.58, .98, 2.04, .16);
      puerta(E, -.62, .76, .22, .94, .06); manilla(E, -.46, .760); toma(E, flanco(E, poli([[-.70, .640], [-.90, .740], [-.92, .540], [-.80, .480]])), { mete: .060, marco: .012 }); toma(E, flanco(E, poli([[.80, .600], [.94, .600], [.92, .340], [.78, .340]])), { mete: .055, marco: .010 }); estribo(E, { y: .122, w: .20, L: 1.76, g: .020, sale: .030 }); placa(T, 'carbono', [[.13, -.40], [.19, -.66], [.27, -.82]], [[.115, -.40], [.115, -.66], [.12, -.82]], E.F.ancho + .056, .010);
      cortar('negro', detras(E, caja2(0, .735, .860, .076, .040)), { mete: .014 }); for (const [x, r] of [[.720, .060], [.560, .054]]) piloto(E, x, .735, r); fondo(E, { a: .92, b: .74, y0: .11, y1: .370, w: .66, alto: .24, y: .135, L: .52, n: 6 }); matricula(E, .620, E.zr - .012, .10); colas(E, [.60], .285, .066, .030);
      alaPro(E, { y: 1.290, z: -2.02, w: .86, c: .28, cab: .14, pie: .50, base: [.930, -1.84], cuello: false, deriva: [.14, .08], dos: { c: .11 } });
    },
  },
  // Turbo de motor colgado: morro plano, caderas enormes con toma y bandeja de ballena
  chacara: {
    tapa: { w: .50, y: .690, lado: .560, sale: .010 }, letras: ['CHACARA', .520, { paso: .054, alto: .026 }],
    ejes: [1.28, -1.12], radio: .345, ancho: .945, bajo: .125, frente: 2.06, cola: -2.12, nf: 3.2, nr: 3.0, aleta: .018, hueca: .040, cadera: [-.020, .070],
    canto: [[-2.12, .11], [-1.6, .20], [-1.12, .23], [-.5, .10], [.5, .08], [1.28, .10], [2.06, .06]],
    cintura: [[-2.12, .710], [-1.7, .855], [-1.12, .955], [-.5, .905], [.2, .848], [.8, .825], [1.28, .800], [1.65, .690], [2.06, .490]], techo: [[-1.8, .900], [-1.3, 1.095], [-.8, 1.238], [-.3, 1.302], [.1, 1.288], [.36, 1.235]],
    morro: [[0, .08], [.22, .01], [.48, 0], [.75, .03], [1, .12]], zaga: [[0, .16], [.28, .02], [.5, 0], [.8, .04], [1, .12]], corona: [[-2.12, .03], [-1.5, .02], [-1.0, .02], [0, .02], [.9, .010], [1.28, .0], [2.06, .015]], valle: [[.14, .62], null],
    costado: [[0, .050], [.12, .012], [.42, 0], [.60, .006], [.78, .030], [1, .076]], nervios: [{ v: [.26, .20], a: .018, sube: .10, baja: .035 }], quilla: 0,
    cabina: { frente: [1.02, .24], cola: [-1.76, -.62], ancho: [.720, .530], nf: 3.8, nr: 2.9, comba: .020, combaCola: -.035, altura: .43, canto: .066, techoNegro: false, lunas: lunas({ para: .04, lat: [[.07, .42], [.45, .74]], luneta: .14, v: [.11, .95], vl: [.13, .89], vt: [.30, .93] }) },
    asiento: -.06,
    detalles(E) {
      const { T, cortar } = E;
      // Los faros van tumbados bajo la tapa; en el paragolpes, una fila de focos cuadrados
      cortar('pintura', arriba(caja2(.640, 1.66, .125, .110, .030)), { junta: .010 }); optica(E, arriba((X, Z) => caja(X - .640, Z - 1.845, .125, .036, .012)), { hondo: .020, vidrio: true, guias: [] }); optica(E, frente(poli([[.480, .372], [.930, .390], [.930, .300], [.480, .285]])), { hondo: .046, focos: [[.560, .330, .032], [.680, .335, .032], [.800, .342, .032]], guias: [{ P: [[.875, .312], [.905, .372]], r: .008, k: 'ambar' }] });
      toma(E, frente(caja2(0, .310, .400, .060, .012)), { mete: .070, marco: .010 }); lamas(E, 0, .37, [.290, .312, .334], { g: .008 }); E.labio('negro', 0, .98, .240, .022, .020, .04); hoja(E, { hasta: 1.02, y: .150, sale: .060, tirante: 0 }); rejas(E, .720, 1.26, .085, .165, .056); E.capo(.44, 1.10, 1.94, .10);
      puerta(E, -.50, .80, .22, .92, .05); manilla(E, -.34, .740); toma(E, flanco(E, poli([[-.54, .770], [-.76, .845], [-.80, .400], [-.62, .400]])), { mete: .085, marco: .014, k: 'pintura', sale: .012 }); for (const y of [.50, .60, .70]) T.bloque('negro', E.F.ancho - .020, y, -.70, .035, .014, .16, { r: .004 }); estribo(E, { y: .150, w: .13, L: 1.62, k: 'pintura', g: .05 });
      E.labio('piloto', E.P - .92, E.P, .640, .060, .004, .02, {}); cortar('negro', detras(E, caja2(0, .640, .960, .046, .012)), { mete: .012 }); optica(E, detras(E, caja2(.80, .640, .110, .040, .010)), { atras: true, hondo: .024, guias: [{ P: [[.72, .640], [.88, .640]], r: .018, h: .012 }] }); E.labio('negro', E.P - .98, E.P, .430, .060, .030, .04); matricula(E, .345, E.zr - .012, .10); colas(E, [-.64, -.52, .52, .64], .245, .050, .02); fondo(E, { a: .44, b: .40, y0: .12, y1: .260, w: .38, alto: .11, y: .140, L: .30, n: 4 });
      // Bandeja: plana, con el labio de goma vuelto hacia arriba
      { const G = []; for (let i = 0; i <= 16; i++) { const u = i / 16, x = u * .74, f = 1 - u ** 7, zb = -1.36 - .04 * u ** 3, zt = -2.10 + .16 * u ** 4, y = .985 - .012 * u * u; G.push([[x, E.alto(x, zb) - .02, zb], [x, y + .020, zb - .16], [x, y + .030, (zb + zt) / 2 - .1], [x, y + .045 + .055 * f, zt], [x, y + .030 + .055 * f, zt - .022], [x, y - .010, zt + .05], [x, E.alto(x, -1.75) - .03, -1.75]]); } loft(T, 'pintura', G, { cierra: true, tapas: true }); for (let i = 0; i <= 0; i++) T.bloque('negro', 0, 1.016, -1.62, .74, .010, .20, { r: .004, espejo: false }); for (const x of rango(.05, .33, 5)) T.bloque('carbono', x, 1.024, -1.62, .010, .012, .20, { r: .003 }); const L = G.map(q => [q[3][0], q[3][1] + .008, q[3][2] - .012]); T.tubo('negro', L, .016, { espejo: true, N: 8 }); }
    },
  },
  // Berlina grande de carretera: escudo alto, cuatro puertas y cuatro trompetas
  faycan: {
    tapa: { w: .62, y: .700, lado: .690, sale: .012 }, letras: ['FAYCAN', .800, { paso: .062, alto: .026 }], antena: -.72, ojos: [.80, .480, .070, .010], freno: [1.010, .16, .36],
    ejes: [1.52, -1.44], radio: .372, ancho: .955, bajo: .122, frente: 2.44, cola: -2.42, nf: 3.4, nr: 4.2, aleta: .024, hueca: .044, cadera: [.018, .040],
    canto: [[-2.42, .06], [-1.44, .15], [-.4, .08], [.6, .08], [1.52, .15], [2.44, .06]],
    cintura: [[-2.42, .985], [-1.9, 1.030], [-1.44, 1.030], [-.5, .970], [.5, .918], [1.1, .908], [1.52, .892], [2.0, .805], [2.44, .660]], techo: [[-2.1, 1.045], [-1.5, 1.215], [-.9, 1.332], [-.25, 1.382], [.3, 1.328]],
    morro: [[0, .06], [.22, .01], [.45, 0], [.75, .045], [1, .14]], zaga: [[0, .16], [.28, .03], [.5, .01], [.8, 0], [1, .03]], corona: [[-2.42, .010], [-1.4, .012], [0, .02], [1.0, .016], [1.52, -.030], [2.44, .014]], valle: [[.12, .50], null],
    costado: [[0, .056], [.12, .012], [.42, 0], [.58, .006], [.76, .028], [1, .068]], nervios: [{ v: [.80, .62], a: .020, sube: .04, baja: .15 }, { v: [.26, .19], a: .018, sube: .10, baja: .035 }], quilla: .010,
    bulto: (x, z) => z > .8 ? .022 * Math.exp(-(((abs(x) - .24) / .09) ** 2)) * Math.min(1, (z - .8) / .4) : 0,
    cabina: { frente: [1.08, .18], cola: [-2.00, -.98], ancho: [.775, .575], nf: 3.4, nr: 3.4, comba: .030, combaCola: -.02, altura: .43, canto: .052, techoNegro: true, lunas: lunas({ para: .045, lat: [[.07, .41], [.435, .71], [.735, .85]], luneta: .13, v: [.10, .95], vl: [.13, .89], vt: [.18, .93] }) },
    asiento: -.06,
    detalles(E) {
      const { T, cortar } = E;
      toma(E, frente(poli([[-.30, .225], [.30, .225], [.42, .380], [.36, .640], [-.36, .640], [-.42, .380]])), { mete: .085, marco: .016, k: 'carbono' }); for (const y of rango(.270, .600, 7)) E.labio('carbono', 0, .38 - abs(y - .40) * .22, y, .012, -.022, .03); for (const y of [.325]) E.labio('carbono', 0, .37, y, .018, -.014, .03);
      optica(E, frente(poli([[.500, .575], [.560, .670], [.990, .745], [1.040, .700], [.930, .620], [.640, .570]]), 2.1), { hondo: .050, focos: [[.660, .620, .030], [.760, .642, .030], [.860, .664, .030]], guias: [{ P: [[.540, .586], [.640, .590]], r: .007 }, { P: [[.590, .656], [.980, .726]], r: .007 }] }); toma(E, frente(poli([[.56, .220], [1.00, .240], [1.04, .500], [.88, .470], [.66, .330]])), { mete: .070, marco: .014 }); E.labio('carbono', .66, .98, .300, .012, -.036, .06); hoja(E, { hasta: 1.14, y: .138, sale: .060, tirante: .40 });
      rejas(E, .42, 1.36, .100, .120); E.capo(.66, 1.10, 2.24, .14); puerta(E, .06, 1.00, .24, 1.02, .05); puerta(E, -1.00, .02, .24, 1.02, .06); manilla(E, .20, .845); manilla(E, -.86, .862); toma(E, flanco(E, poli([[1.02, .760], [1.12, .750], [1.08, .400], [.96, .420]])), { mete: .045, marco: .010 }); estribo(E, { y: .146, w: .15, L: 2.10 });
      optica(E, detras(E, poli([[-1.0, .925], [1.0, .925], [1.0, .780], [.86, .800], [.50, .850], [-.50, .850], [-.86, .800], [-1.0, .780]])), { atras: true, hondo: .036, guias: [{ P: [[0, .892], [.94, .892]], r: .009 }, { P: [[.60, .862], [.94, .815]], r: .007 }] }); toma(E, detras(E, poli([[.80, .330], [1.00, .340], [1.01, .560], [.90, .520]])), { mete: .045, marco: .010 }); fondo(E, { a: .92, b: .80, y0: .13, y1: .400, w: .52, alto: .22, y: .165, n: 5 }); matricula(E, .610, E.zr - .014); colas(E, [-.72, -.585, .585, .72], .325, .056, .012); pato(E, { w: .82, h: .062, sale: .075, k: 'carbono', z0: .10 });
    },
  },
  // Coche de tramos: alas de dos pisos, aletas en caja, focos en el capó y toma en el techo
  echeyde: {
    tapa: { w: .58, y: .520, lado: .640, sale: .012 }, letras: ['ECHEYDE', .610, { paso: .044, alto: .022 }],
    ejes: [1.30, -1.24], radio: .355, ancho: .905, bajo: .165, hueco: .040, frente: 2.02, cola: -1.94, nf: 3.4, nr: 4.6, aleta: .030, hueca: .050, cadera: [.060, .066], aletin: { g: .085, s: .046, k: 'pintura' },
    canto: [[-1.94, .06], [-1.24, .11], [-.3, .06], [.6, .06], [1.30, .11], [2.02, .06]],
    cintura: [[-1.94, .965], [-1.24, .972], [-.4, .925], [.5, .892], [1.30, .880], [1.7, .800], [2.02, .680]], techo: [[-1.86, 1.215], [-1.4, 1.318], [-.8, 1.378], [-.2, 1.382], [.3, 1.320]],
    morro: [[0, .07], [.22, .01], [.45, 0], [.75, .04], [1, .13]], zaga: [[0, .13], [.28, .015], [.5, 0], [.8, .02], [1, .06]], corona: [[-1.94, .01], [0, .02], [.95, .012], [1.30, -.035], [2.02, .012]], valle: [[.12, .44], null],
    costado: [[0, .046], [.12, .010], [.42, 0], [.58, .006], [.76, .030], [1, .060]], nervios: [{ v: [.80, .60], a: .022, sube: .04, baja: .13 }],
    cabina: { frente: [1.02, .20], cola: [-1.88, -1.52], ancho: [.750, .580], nf: 3.6, nr: 4.8, comba: .026, combaCola: .015, altura: .47, canto: .058, techoNegro: false, lunas: lunas({ para: .04, lat: [[.07, .47], [.505, .82]], luneta: .12, v: [.10, .95], vl: [.12, .88], vt: [.18, .88] }) },
    asiento: -.10,
    detalles(E) {
      const { T, cortar } = E;
      optica(E, frente(poli([[.520, .590], [.560, .700], [.920, .750], [.980, .680], [.900, .600], [.640, .565]])), { hondo: .052, focos: [[.650, .636, .034], [.775, .656, .034]], guias: [{ P: [[.560, .610], [.590, .690], [.900, .734]], r: .008 }] }); toma(E, frente(poli([[-.58, .235], [.58, .235], [.50, .530], [-.50, .530]])), { mete: .090, marco: .014 }); lamas(E, 0, .52, [.300, .375, .450]); toma(E, frente(poli([[.70, .240], [.98, .255], [1.02, .490], [.80, .470]])), { mete: .060, marco: .012 }); hoja(E, { hasta: 1.14, y: .180, sale: .075, tirante: .40 }); canard(E, .80, 1.00, .500, .555, .080); canard(E, .84, 1.02, .390, .430, .060);
      deTramo(E, { y: .868, z: 1.80, xs: [.13, .37], r: .088 }); toma(E, arriba(poli([[.20, 1.08], [.48, 1.04], [.46, 1.26], [.22, 1.32]])), { mete: .045, marco: .012 }); E.capo(.62, 1.02, 1.90, .10); puerta(E, -.50, .84, .26, 1.0, .05); manilla(E, -.34, .820); estribo(E, { y: .185, w: .18, L: 1.58 }); faldillas(E, [.86, -1.72], { k: 'negro', h: .24, w: .27 });
      joroba(E, { z: .02, L: .40, w: .16, h: .085, sobre: (x, z) => E.R(z) - .004, k: 'carbono' }); T.tubo('negro', [[.30, 1.40, -.55], [.30, 1.70, -.72]], .004, { N: 6, espejo: false });
      optica(E, detras(E, poli([[.46, .880], [.97, .900], [.98, .690], [.80, .670], [.74, .800], [.46, .810]])), { atras: true, hondo: .038, guias: [{ P: [[.49, .846], [.880, .862], [.930, .710]], r: .010 }] }); fondo(E, { a: .94, b: .76, y0: .16, y1: .480, w: .62, alto: .26, y: .200, n: 6 }); matricula(E, .600, E.zr - .012); colas(E, [.30], .375, .064, .02);
      alaPro(E, { y: 1.500, z: -1.90, w: .84, c: .30, cab: .16, pie: .50, base: [1.180, -1.76], cuello: false, deriva: [.26, .08], dos: { c: .16, y: .10, z: .16 }, flecha: .02 }); for (const x of [.50]) T.bloque('carbono', x, 1.40, -1.88, .012, .20, .20, { r: .004 }); alaPro(E, { y: 1.345, z: -1.92, w: .84, c: .18, cab: .16, pie: 0, deriva: [.05, .05], flecha: .02 });
    },
  },
  // Cupé liso, todo cabina: una línea de luz de lado a lado y ni una rejilla a la vista
  magec: {
    tapa: { w: .60, y: .700, lado: .620, sale: .008 }, antena: -.44,
    ejes: [1.48, -1.36], radio: .372, ancho: .950, bajo: .112, frente: 2.24, cola: -2.16, nf: 3.8, nr: 3.4, aleta: .024, hueca: .060, cadera: [.010, .034],
    canto: [[-2.16, .10], [-1.36, .20], [-.4, .11], [.6, .11], [1.48, .20], [2.24, .10]],
    cintura: [[-2.16, .880], [-1.7, .950], [-1.36, .960], [-.5, .892], [.4, .842], [1.1, .838], [1.48, .830], [1.90, .735], [2.24, .575]], techo: [[-2.0, .960], [-1.5, 1.100], [-1.0, 1.205], [-.3, 1.272], [.3, 1.242], [.6, 1.165]],
    morro: [[0, .08], [.25, .01], [.5, 0], [.78, .06], [1, .17]], zaga: [[0, .20], [.28, .04], [.55, 0], [.82, .02], [1, .08]], corona: [[-2.16, .02], [-1.3, .02], [0, .02], [1.0, .008], [1.48, -.050], [2.24, .020]], valle: [[.16, .62], null],
    costado: [[0, .060], [.14, .016], [.44, 0], [.62, .006], [.80, .030], [1, .078]], nervios: [{ v: [.24, .20], a: .022, sube: .12, baja: .035 }], quilla: 0,
    cabina: { frente: [1.40, .38], cola: [-1.98, -.70], ancho: [.745, .510], nf: 2.8, nr: 2.7, comba: .040, combaCola: -.040, altura: .45, canto: .078, techoNegro: true, lunas: lunas({ para: .03, lat: [[.07, .74]], luneta: .13, v: [.10, .96], vl: [.12, .90], vt: [.20, .94], r: .07 }) },
    asiento: .06,
    detalles(E) {
      const { T, cortar } = E;
      optica(E, frente(poli([[-1.02, .600], [0, .560], [1.02, .600], [1.02, .575], [0, .535], [-1.02, .575]]), 2.2), { hondo: .020, guias: [{ P: [[0, .547], [.98, .586]], r: .008 }] }); optica(E, frente(poli([[.660, .500], [.930, .515], [.920, .420], [.700, .405]])), { hondo: .050, focos: [], guias: [0, 1, 2].flatMap(i => [0, 1].map(j => ({ P: [[.715 + i * .072, .438 + j * .044], [.752 + i * .072, .440 + j * .044]], r: .017, h: .022 }))) }); toma(E, frente(poli([[-.70, .180], [.70, .180], [.78, .250], [-.78, .250]])), { mete: .06, marco: .010 }); E.labio('carbono', 0, 1.06, .150, .020, .036, .12); E.capo(.58, 1.46, 1.92, .20);
      puerta(E, -.60, .96, .22, .95, .10); manilla(E, -.44, .770); estribo(E, { y: .130, w: .14, L: 1.98 }); toma(E, flanco(E, poli([[.92, .560], [1.00, .550], [.98, .260], [.90, .260]])), { mete: .040, marco: .008 });
      // Zaga: panel negro con dos filas de cuadros encendidos
      cortar('negro', detras(E, caja2(0, .770, .960, .072, .060)), { mete: .016 }); for (let i = 0; i < 12; i++) for (const y of [.748, .792]) { const a = .045 + i * .077; T.bloque('piloto', E.punto(E.P - a, y).p[0], y, E.punto(E.P - a, y).p[2] + .006, .056, .032, .022, { r: .006 }); } fondo(E, { a: .94, b: .84, y0: .12, y1: .360, w: .74, alto: .22, y: .140, L: .56, n: 7 }); matricula(E, .520, E.zr - .010); colas(E, [-.20, .20], .270, .050, .014); pato(E, { w: .78, h: .055, sale: .070, z0: .13 });
    },
  },
  // Gran turismo de doce cilindros: capó larguísimo, boca de barrotes y espalda musculosa
  atlante: {
    tapa: { w: .62, y: .690, lado: .640, sale: .012 }, letras: ['ATLANTE', .745, { paso: .056, alto: .026 }], ojos: [.80, .500, .060, .010],
    ejes: [1.68, -1.26], radio: .374, ancho: .980, bajo: .106, frente: 2.60, cola: -2.14, nf: 2.9, nr: 3.4, aleta: .028, hueca: .056, cadera: [.028, .060],
    canto: [[-2.14, .08], [-1.26, .19], [-.4, .09], [.6, .09], [1.68, .19], [2.2, .13], [2.60, .07]],
    cintura: [[-2.14, .850], [-1.75, .940], [-1.26, .975], [-.7, .905], [-.1, .862], [.7, .850], [1.2, .858], [1.68, .850], [2.1, .740], [2.4, .595], [2.60, .470]], techo: [[-1.95, .940], [-1.4, 1.100], [-.9, 1.208], [-.45, 1.240], [-.08, 1.212]],
    morro: [[0, .05], [.22, 0], [.5, .02], [.78, .07], [1, .15]], zaga: [[0, .18], [.28, .04], [.52, 0], [.82, .01], [1, .05]], corona: [[-2.14, .010], [-1.26, .0], [0, .02], [.9, .020], [1.68, -.055], [2.2, -.005], [2.60, .012]], valle: [[.14, .56], null],
    costado: [[0, .060], [.12, .014], [.42, 0], [.58, .008], [.76, .032], [1, .080]], nervios: [{ v: [.74, .50], a: .018, sube: .06, baja: .22 }, { v: [.24, .18], a: .020, sube: .10, baja: .035 }], quilla: .008,
    bulto: (x, z) => z > .1 ? .030 * Math.exp(-(((abs(x) - .16) / .09) ** 2)) * Math.min(1, (z - .1) / .5) * Math.min(1, Math.max(0, (2.3 - z) / .7)) : 0,
    cabina: { frente: [.54, -.22], cola: [-1.92, -.86], ancho: [.735, .515], nf: 3.0, nr: 3.0, comba: .034, combaCola: -.030, altura: .39, canto: .052, techoNegro: true, lunas: lunas({ para: .045, lat: [[.07, .60], [.635, .80]], luneta: .12, v: [.10, .95], vl: [.16, .89], vt: [.22, .93] }) },
    asiento: -.58,
    detalles(E) {
      const { T, cortar } = E;
      toma(E, frente(poli([[-.44, .185], [.44, .185], [.62, .330], [.52, .470], [-.52, .470], [-.62, .330]])), { mete: .100, marco: .016, k: 'cromo', sale: .006 }); barrotes(E, [0, ...rango(.075, .525, 7)], .328, .250, { k: 'cromo', g: .010, mete: .050 }); optica(E, frente(poli([[.740, .520], [.790, .640], [.980, .770], [1.050, .760], [.960, .620], [.850, .520]]), 1.7), { hondo: .055, focos: [[.840, .578, .028], [.905, .640, .028], [.968, .702, .026]], guias: [{ P: [[.772, .540], [.815, .636], [.985, .752]], r: .008 }] });
      toma(E, frente(poli([[.80, .190], [1.04, .215], [1.06, .420], [.92, .400]])), { mete: .060, marco: .012 }); hoja(E, { hasta: 1.16, y: .122, sale: .060, tirante: 0 }); rejas(E, .46, 1.44, .070, .190); E.capo(.64, .62, 2.34, .22);
      toma(E, flanco(E, poli([[.80, .775], [1.14, .720], [1.12, .380], [.98, .350], [.92, .560]])), { mete: .095, marco: .014 }); T.bloque('cromo', E.F.ancho - .018, .610, .96, .020, .016, .26, { r: .005, cabeceo: .10 }); puerta(E, -.80, .46, .24, .96, .07); manilla(E, -.64, .765); estribo(E, { y: .128, w: .16, L: 2.10 });
      for (const [x, r] of [[.780, .056], [.620, .056]]) piloto(E, x, .765, r); cortar('negro', detras(E, caja2(0, .765, .870, .024, .010)), { mete: .012 }); toma(E, detras(E, poli([[.76, .330], [.98, .340], [.99, .580], [.86, .540]])), { mete: .050, marco: .010 }); fondo(E, { a: .96, b: .80, y0: .115, y1: .390, w: .70, alto: .25, y: .145, L: .54, n: 6 }); matricula(E, .570, E.zr - .012); colas(E, [-.58, -.46, .46, .58], .310, .048, .016); pato(E, { w: .84, h: .085, sale: .090, z0: .14 });
    },
  },
  // Carreras puro sobre base de motor central: rejas en las aletas, ala de cuello de cisne y boca de tiburón
  tindaya: {
    tapa: { w: .64, y: .760, lado: .690, sale: .010 }, letras: ['TINDAYA', .600, { paso: .060, alto: .028 }],
    ejes: [1.42, -1.36], radio: .366, ancho: 1.000, bajo: .084, frente: 2.38, cola: -2.24, nf: 3.0, nr: 4.8, aleta: .040, hueca: .085, cadera: [.026, .040],
    canto: [[-2.24, .05], [-1.36, .12], [-.4, .06], [.7, .07], [1.42, .14], [1.9, .09], [2.38, .04]],
    cintura: [[-2.24, .830], [-1.8, .905], [-1.36, .930], [-.7, .860], [0, .782], [.7, .765], [1.10, .800], [1.42, .810], [1.8, .690], [2.1, .520], [2.38, .370]], techo: [[-2.0, .890], [-1.4, 1.010], [-.8, 1.118], [-.2, 1.168], [.3, 1.128]],
    morro: [[0, 0], [.22, .005], [.5, .045], [.78, .12], [1, .24]], zaga: [[0, .20], [.28, .05], [.55, 0], [.85, .01], [1, .04]], corona: [[-2.24, -.010], [-1.36, -.045], [0, .02], [.8, .0], [1.1, -.070], [1.42, -.115], [1.8, -.055], [2.38, .010]], valle: [[.14, .52], [.16, .58]],
    costado: [[0, .030], [.12, .006], [.40, 0], [.58, .012], [.76, .038], [1, .080]], nervios: [{ v: [.84, .52], a: .020, sube: .05, baja: .12 }], quilla: .012,
    cabina: { frente: [1.32, .28], cola: [-1.90, -.48], ancho: [.720, .480], nf: 2.7, nr: 3.0, comba: .036, combaCola: -.025, altura: .39, hunde: .03, canto: .048, techoNegro: true, lunas: lunas({ para: .03, lat: [[.07, .52]], luneta: .16, v: [.15, .95], vl: [.20, .90], vt: [.24, .92] }) },
    asiento: .02,
    detalles(E) {
      const { T, cortar } = E;
      optica(E, frente(poli([[.640, .440], [.700, .540], [.950, .690], [1.030, .690], [.960, .570], [.760, .440]]), 1.8), { hondo: .052, focos: [[.750, .500, .028], [.840, .560, .028], [.925, .622, .026]], guias: [{ P: [[.668, .450], [.720, .530], [.955, .676]], r: .007 }, { P: [[.790, .458], [.920, .560]], r: .006, k: 'ambar' }] }); toma(E, frente(poli([[-.62, .130], [.62, .130], [.56, .335], [.20, .380], [-.20, .380], [-.56, .335]])), { mete: .110, marco: .014 }); barrotes(E, [.22, .44], .240, .190); toma(E, frente(poli([[.72, .135], [1.02, .150], [1.06, .370], [.84, .345]])), { mete: .070, marco: .012 }); hoja(E, { hasta: 1.20, y: .100, sale: .110, tirante: .46 }); canard(E, .86, 1.08, .430, .500, .090); canard(E, .88, 1.08, .300, .360, .075);
      toma(E, arriba(poli([[.06, 1.48], [.36, 1.42], [.32, 1.70], [.08, 1.76]])), { mete: .022, marco: 0, luz: .25 }); rejas(E, .790, 1.44, .090, .210, .062); rejas(E, .800, -1.36, .085, .200, .062); E.capo(.52, 1.28, 2.12, .22);
      toma(E, flanco(E, poli([[-.34, .690], [-.80, .820], [-.88, .400], [-.60, .260]])), { mete: .110, marco: .014 }); toma(E, flanco(E, poli([[.80, .620], [1.02, .660], [1.00, .200], [.76, .200]])), { mete: .080, marco: .012 }); puerta(E, -.28, .74, .20, .90, .07); T.bloque('carbono', E.F.ancho - .02, .100, .02, .26, .022, 2.02, { r: .009 }); T.tubo('cromo', [[.84, .170, .02], [1.02, .170, -.08], [1.06, .170, -.20]], .040, { espejo: true, N: 14 }); (E.escapes ||= []).push([1.06, .170, -.22], [-1.06, .170, -.22]);
      joroba(E, { z: .02, L: .80, w: .15, h: .110, sobre: (x, z) => E.R(z) - .006, k: 'carbono' }); persiana(E, -.92, -1.62, 6, .70, .54, 'carbono'); placa(T, 'carbono', [[1.19, -.70], [1.16, -1.1], [1.06, -1.6]], [[1.04, -.70], [.96, -1.1], [.88, -1.6]], 0, .012);
      optica(E, detras(E, poli([[.44, .790], [1.0, .800], [1.0, .700], [.44, .715]])), { atras: true, hondo: .036, guias: [{ P: [[.47, .770], [.96, .778]], r: .009 }, { P: [[.47, .735], [.96, .724]], r: .009 }] }); toma(E, detras(E, poli([[-.90, .660], [.90, .660], [.88, .420], [-.88, .420]])), { mete: .060, marco: .012 }); lamas(E, E.P - .84, E.P, [.500, .560], { sale: -.02 }); fondo(E, { a: .98, b: .88, y0: .10, y1: .400, w: .84, alto: .30, y: .110, L: .66, n: 8 }); matricula(E, .510, E.zr - .010, .09);
      alaPro(E, { y: 1.215, z: -2.16, w: .98, c: .36, cab: .14, pie: .42, base: [.905, -1.92], deriva: [.20, .12], dos: { c: .15 } }); jaula(E, { z: -.36 });
    },
  },
  // Cuña de los ochenta: aristas vivas, costados de lamas y una reja entera por zaga
  achaman: {
    tapa: { w: .70, y: .860, lado: .470 }, letras: ['ACHAMAN', .885, { paso: .066, alto: .026 }], juntas: { d: .06 },
    ejes: [1.42, -1.20], radio: .352, ancho: .995, bajo: .115, hueco: .030, frente: 2.30, cola: -2.08, nf: 5.0, nr: 8, aleta: .014, hueca: .020, cadera: [-.030, .040], canto: .040,
    cintura: [[-2.08, .945], [-1.6, .955], [-1.20, .945], [-.6, .880], [.2, .805], [.9, .795], [1.42, .772], [1.8, .650], [2.30, .440]], techo: [[-2.0, .960], [-1.2, 1.010], [-.6, 1.085], [-.15, 1.122], [.22, 1.092]],
    morro: [[0, .06], [.25, 0], [.6, .02], [1, .10]], zaga: [[0, .16], [.25, .03], [.5, .01], [.8, 0], [1, .02]], corona: [[-2.08, .0], [-1.2, -.005], [0, .012], [1.0, .012], [2.30, .008]],
    costado: [[0, .030], [.14, .008], [.46, 0], [.62, .020], [.80, .050], [1, .080]], planta: [[-2.08, 1.0], [-1.20, 1.02], [0, .97], [1.42, .95], [2.30, .92]], nervios: [{ v: [.60, .56], a: .016, sube: .02, baja: .06 }], quilla: .010,
    cabina: { frente: [1.26, .18], cola: [-1.70, -.46], ancho: [.715, .480], nf: 4.4, nr: 4.6, comba: .014, combaCola: -.01, altura: .37, canto: .036, techoNegro: false, lunas: lunas({ para: .035, lat: [[.07, .50]], luneta: .10, v: [.08, .95], vl: [.12, .90], vt: [.20, .92], r: .03 }) },
    asiento: .02,
    detalles(E) {
      const { T, cortar } = E;
      // Faros escamoteables cerrados: tapas en el capó y luces finas en el paragolpes
      cortar('pintura', arriba(caja2(.620, 1.76, .165, .130, .012)), { junta: .010 }); optica(E, frente(caja2(.700, .385, .200, .028, .006)), { hondo: .036, focos: [[.590, .385, .020], [.680, .385, .020]], guias: [{ P: [[.750, .385], [.880, .385]], r: .016, h: .018, k: 'ambar' }] }); toma(E, frente(caja2(0, .385, .440, .034, .006)), { mete: .050, marco: .006, k: 'negro' }); lamas(E, 0, .42, [.373, .397], { g: .006 }); E.labio('negro', 0, 1.0, .315, .020, .014, .05); toma(E, frente(caja2(0, .230, .52, .046, .010)), { mete: .060, marco: .008 }); toma(E, frente(caja2(.780, .230, .130, .042, .010)), { mete: .050, marco: .008 }); hoja(E, { hasta: 1.02, y: .135, sale: .060, tirante: 0 });
      for (const x of [.30]) toma(E, arriba(poli([[x - .16, 1.30], [x + .10, 1.30], [x + .08, 1.42], [x - .15, 1.42]])), { mete: .030, marco: .008, k: 'negro' }); E.capo(.44, 1.30, 2.14, .06); puerta(E, -.26, .80, .22, .86, .03); manilla(E, -.10, .705);
      // Cinco lamas que corren por la puerta y mueren en la toma de la rueda de atrás
      toma(E, flanco(E, poli([[.30, .580], [-.74, .690], [-.80, .690], [-.80, .290], [-.10, .290]])), { mete: .070, marco: .008, k: 'pintura', sale: .002 }); for (let i = 0; i < 5; i++) { const y = .335 + i * .072, z0 = -.80, z1 = .02 + i * .060; T.bloque('pintura', E.F.ancho - .040, y + .008, (z0 + z1) / 2, .050, .022, z1 - z0, { r: .007, cabeceo: -.02 }); } estribo(E, { y: .140, w: .12, L: 1.70, k: 'negro', g: .040 });
      for (const x of [.44]) toma(E, arriba(poli([[x, -.92], [x + .24, -.86], [x + .24, -1.24], [x, -1.24]])), { mete: .060, marco: .012 }); persiana(E, -.86, -1.62, 6, .74, .64);
      cortar('negro', detras(E, caja2(0, .690, .930, .110, .010)), { mete: .040 }); optica(E, detras(E, caja2(.720, .690, .175, .078, .008)), { atras: true, hondo: .044, junta: 0, vidrio: false, guias: [-.04, 0, .04].map(d => ({ P: [[.560, .690 + d], [.880, .690 + d]], r: .015, h: .034 })) }); for (const y of rango(.605, .775, 6)) E.labio('negro', E.P - .92, E.P, y, .012, .002, .03); E.labio('pintura', E.P - 1.0, E.P, .490, .100, .026, .05); fondo(E, { a: .94, b: .84, y0: .12, y1: .360, w: .66, alto: .18, y: .150, n: 5 }); matricula(E, .490, E.zr - .030, .10); colas(E, [-.30, -.20, .20, .30], .285, .046, .020);
      alaPro(E, { y: 1.160, z: -1.98, w: .92, c: .34, cab: .08, pie: .56, base: [.930, -1.78], cuello: false, deriva: [.06, .05], flecha: .14 });
    },
  },
  // Prototipo de resistencia de segunda hornada: cabina ancha, aleta de tiburón y una hoja de luz por zaga
  sirinoque: {
    ejes: [1.56, -1.44], radio: .358, ancho: .995, bajo: .078, frente: 2.58, cola: -2.32, nf: 4.2, nr: 6.5, aleta: .020, hueca: .120, cadera: [.010, .012],
    canto: [[-2.32, .05], [-1.44, .10], [-.5, .06], [.6, .06], [1.56, .13], [2.1, .08], [2.58, .035]],
    cintura: [[-2.32, .800], [-1.9, .870], [-1.44, .880], [-.8, .770], [0, .640], [.7, .660], [1.2, .795], [1.56, .825], [1.95, .690], [2.3, .420], [2.58, .230]], techo: [[-2.1, .830], [-1.4, .950], [-.7, 1.055], [-.1, 1.100], [.4, 1.060], [.7, .980]],
    morro: [[0, 0], [.3, .02], [.6, .10], [1, .32]], zaga: [[0, .20], [.3, .04], [.6, 0], [1, .01]], corona: [[-2.32, -.03], [-1.44, -.10], [-.5, -.02], [.5, -.03], [1.1, -.18], [1.56, -.30], [2.0, -.19], [2.3, -.05], [2.58, .0]], valle: [[.22, .46], [.24, .48]],
    costado: [[0, .010], [.10, 0], [.5, .004], [.75, .024], [1, .055]], planta: [[-2.32, .99], [-1.44, 1], [-.2, .93], [1.56, 1], [2.58, .98]], quilla: 0,
    cabina: { frente: [1.36, .38], cola: [-2.02, -.60], ancho: [.590, .400], nf: 2.7, nr: 2.6, comba: .040, combaCola: -.03, altura: .50, hunde: .14, canto: .075, techoNegro: true, lunas: lunas({ para: -.01, lat: [[.07, .44]], luneta: null, v: [.30, .96], vl: [.40, .90], r: .06 }) },
    asiento: .14, asientoX: .24, retrovisor: false,
    detalles(E) {
      const { T, cortar } = E;
      // Cuatro trazos horizontales apilados a cada lado
      optica(E, frente(poli([[.780, .640], [1.080, .690], [1.100, .400], [.840, .360]])), { hondo: .060, focos: [[.905, .440, .026], [.985, .455, .026]], guias: [.520, .575, .630].map((y, i) => ({ P: [[.825 - i * .010, y - .008], [1.050, y + .024]], r: .009 })) }); toma(E, frente(poli([[-.70, .105], [.70, .105], [.62, .200], [-.62, .200]])), { mete: .080, marco: .010 }); hoja(E, { hasta: 1.22, y: .094, sale: .090, tirante: .44 }); canard(E, .86, 1.10, .270, .325, .080); rejas(E, .770, 1.52, .110, .230, .078); rejas(E, .780, -1.46, .100, .220, .078);
      cortar('carbono', v => v[2] > 1.15 ? Math.max(poli([[-.5, 1.16], [.42, 1.20], [.34, 1.9], [.30, 2.70], [-.5, 2.70]])(v[0], v[2]), (.62 - v[7]) * .4) : 1, { mete: .004 }); toma(E, flanco(E, poli([[.74, .540], [1.10, .680], [1.08, .150], [.66, .150]])), { mete: .110, marco: .010 }); toma(E, flanco(E, poli([[-.36, .520], [-.90, .710], [-.96, .280], [-.52, .180]])), { mete: .120, marco: .012 }); T.bloque('carbono', E.F.ancho - .05, .090, .05, .24, .020, 2.02, { r: .009 });
      joroba(E, { z: .16, L: .72, w: .135, h: .095, sobre: (x, z) => E.R(z) - .012 }); placa(T, 'pintura', [[1.11, -.42], [1.15, -.90], [1.12, -1.50], [1.02, -2.16]], [[.90, -.42], [.80, -.90], [.74, -1.50], [.72, -2.18]], 0, .018);
      T.tubo('negro', [[.54, .74, .86], [.70, .90, .90], [.82, .960, .92]], .012, { espejo: true, N: 8 }); T.bloque('carbono', .86, .985, .92, .20, .080, .11, { r: .036 }); T.bloque('cromo', .86, .985, .862, .155, .055, .010, { r: .005 });
      optica(E, detras(E, poli([[-1.0, .780], [1.0, .780], [1.0, .300], [.95, .300], [.93, .735], [-.93, .735], [-.95, .300], [-1.0, .300]])), { atras: true, hondo: .026, guias: [{ P: [[0, .758], [.960, .758], [.974, .330]], r: .010 }] }); toma(E, detras(E, poli([[-.84, .700], [.84, .700], [.86, .120], [-.86, .120]])), { mete: .090, marco: .012 }); T.bloque('carbono', 0, .470, E.zr + .03, 1.60, .022, .14, { r: .007 }); rampa(E, { ancho: .86, y: .090, alto: .36, fondo: .70, n: 6 }); matricula(E, .530, E.zr - .008, .085); colas(E, [0], .640, .070, .010);
      alaPro(E, { y: .960, z: -2.26, w: .95, c: .26, cab: .12, pie: .60, base: [.815, -2.06], deriva: [.20, .06], cae: 0, flecha: 0 });
    },
  },
  // Arma de circuito matriculada: cabina de gota, suelo a la vista y aletas despegadas del cuerpo
  tajogaite: {
    tapa: { w: .50, y: .600, lado: .640 }, 
    ejes: [1.48, -1.38], radio: .368, ancho: .990, bajo: .074, frente: 2.42, cola: -2.14, nf: 2.3, nr: 3.4, aleta: .018, hueca: .140, cadera: [.010, .030],
    canto: [[-2.14, .05], [-1.38, .14], [-.5, .07], [.6, .07], [1.48, .16], [2.0, .10], [2.42, .04]],
    cintura: [[-2.14, .740], [-1.75, .870], [-1.38, .905], [-.8, .780], [-.1, .640], [.6, .650], [1.1, .785], [1.48, .812], [1.85, .680], [2.15, .440], [2.42, .250]], techo: [[-2.0, .780], [-1.3, .950], [-.6, 1.060], [-.1, 1.092], [.4, 1.045], [.7, .960]],
    morro: [[0, 0], [.25, .015], [.55, .09], [1, .28]], zaga: [[0, .28], [.28, .08], [.55, 0], [.8, .01], [1, .05]], corona: [[-2.14, -.010], [-1.38, -.110], [-.5, -.02], [.6, -.03], [1.1, -.150], [1.48, -.240], [1.85, -.140], [2.15, -.030], [2.42, .0]], valle: [[.20, .48], [.22, .50]],
    costado: [[0, .010], [.10, 0], [.46, .004], [.62, .024], [.80, .044], [1, .080]], planta: [[-2.14, .98], [-1.38, 1], [-.2, .93], [1.48, 1], [2.42, .95]], quilla: 0,
    cabina: { frente: [1.34, .40], cola: [-1.98, -.52], ancho: [.600, .380], nf: 2.4, nr: 2.2, comba: .046, combaCola: -.050, altura: .46, hunde: .12, canto: .080, techoNegro: true, lunas: lunas({ para: -.02, lat: [[.07, .44]], luneta: null, v: [.28, .96], vl: [.36, .90], r: .07 }) },
    asiento: .12, asientoX: .25,
    detalles(E) {
      const { T, cortar } = E;
      optica(E, frente(gota(.915, .560, .058, .150, -.28, 2.2), 2.0), { hondo: .060, focos: [[.890, .480, .030], [.920, .560, .030], [.945, .640, .024]], guias: [{ P: [[.862, .440], [.880, .560], [.930, .680]], r: .007 }] }); toma(E, frente(poli([[-.24, .120], [.24, .120], [.18, .230], [-.18, .230]])), { mete: .070, marco: .010 }); toma(E, frente(poli([[.34, .115], [1.00, .130], [1.02, .300], [.78, .330], [.46, .240]])), { mete: .110, marco: .014 }); hoja(E, { hasta: 1.18, y: .092, sale: .100, tirante: .40 }); for (const y of [.165, .235]) T.bloque('carbono', .70, y, E.punto(.70, y).p[2] - .070, .48, .012, .09, { r: .004, cabeceo: .10 });
      rejas(E, .770, 1.46, .085, .170, .062); rejas(E, .780, -1.38, .085, .180, .062);
      toma(E, flanco(E, poli([[-.10, .560], [-.84, .800], [-.92, .300], [-.56, .160], [-.20, .200]])), { mete: .150, marco: .014 }); toma(E, flanco(E, poli([[.62, .560], [1.06, .680], [1.04, .170], [.56, .170]])), { mete: .120, marco: .010 }); { const P = [[.170, .72], [.240, .10], [.420, -.44], [.640, -.90]]; placa(T, 'pintura', P, P.map(([y, z]) => [y - .070, z + .01]), E.F.ancho - .010, .014); } T.bloque('carbono', E.F.ancho - .06, .086, .04, .28, .018, 2.02, { r: .008 }); placa(T, 'carbono', [[.10, -.30], [.18, -.66], [.28, -.92]], [[.085, -.30], [.085, -.66], [.09, -.92]], E.F.ancho + .044, .010);
      joroba(E, { z: .10, L: .66, w: .105, h: .090, sobre: (x, z) => E.R(z) - .012, k: 'carbono' }); placa(T, 'carbono', [[1.13, -.40], [1.12, -.90], [1.05, -1.50], [.98, -2.00]], [[.92, -.40], [.82, -.90], [.74, -1.50], [.70, -2.00]], 0, .014); for (let k = 0; k < 5; k++) { const z = -1.06 - k * .115; T.bloque('carbono', .20, E.R(z) - .030, z, .20, .010, .070, { r: .004, cabeceo: .34 }); }
      optica(E, detras(E, poli([[.62, .720], [1.0, .740], [1.0, .690], [.70, .640], [.62, .660]])), { atras: true, hondo: .030, guias: [{ P: [[.645, .690], [.96, .716]], r: .010 }] }); optica(E, detras(E, poli([[.90, .600], [.965, .610], [.965, .360], [.91, .350]])), { atras: true, hondo: .030, guias: [{ P: [[.935, .580], [.938, .385]], r: .009 }] }); toma(E, detras(E, poli([[-.80, .600], [.80, .600], [.84, .120], [-.84, .120]])), { mete: .100, marco: .012 }); rampa(E, { ancho: .88, y: .084, alto: .40, fondo: .80, n: 6 }); T.bloque('carbono', 0, .505, E.zr + .04, 1.50, .020, .12, { r: .006 }); matricula(E, .665, E.zr - .008, .085); colas(E, [-.075, .075], .560, .056, .014);
      alaPro(E, { y: 1.020, z: -2.06, w: .94, c: .30, cab: .14, pie: .50, base: [.840, -1.84], deriva: [.10, .10], dos: { c: .13 }, flecha: .10 });
    },
  },
  // Los dos que no se compran (0.72). El de la maestra: cola larga de los sesenta con mecánica de hoy, cuatro ojos redondos y costillas en el lomo
  bencomo: {
    tapa: { w: .48, y: .620, lado: .650 },
    ejes: [1.42, -1.42], radio: .372, ancho: .985, bajo: .086, frente: 2.40, cola: -2.52, nf: 2.2, nr: 2.6, aleta: .026, hueca: .110, cadera: [.016, .040],
    canto: [[-2.52, .05], [-1.42, .12], [-.5, .08], [.6, .08], [1.42, .15], [2.0, .11], [2.40, .05]],
    cintura: [[-2.52, .620], [-2.0, .800], [-1.42, .915], [-.8, .800], [-.1, .665], [.6, .680], [1.05, .820], [1.42, .860], [1.85, .730], [2.15, .520], [2.40, .330]], techo: [[-2.3, .700], [-1.5, .930], [-.7, 1.085], [-.1, 1.125], [.4, 1.075], [.7, .985]],
    morro: [[0, 0], [.25, .03], [.55, .12], [1, .34]], zaga: [[0, .20], [.28, .05], [.55, 0], [.8, .02], [1, .06]], corona: [[-2.52, -.010], [-1.42, -.130], [-.5, -.03], [.6, -.04], [1.05, -.170], [1.42, -.270], [1.85, -.170], [2.15, -.050], [2.40, .0]], valle: [[.22, .46], [.24, .48]],
    costado: [[0, .012], [.10, 0], [.46, .004], [.62, .020], [.80, .040], [1, .080]], planta: [[-2.52, .93], [-1.42, 1], [-.2, .92], [1.42, 1], [2.40, .90]], quilla: 0,
    cabina: { frente: [1.24, .34], cola: [-2.10, -.50], ancho: [.610, .400], nf: 2.3, nr: 2.2, comba: .050, combaCola: -.040, altura: .46, hunde: .10, canto: .085, techoNegro: false, lunas: lunas({ para: -.02, lat: [[.07, .46]], luneta: null, v: [.26, .96], vl: [.34, .90], r: .08 }) },
    asiento: .12, asientoX: .26,
    detalles(E) {
      const { T } = E;
      for (const [x, y, r] of [[.760, .560, .088], [.560, .470, .062]]) redondo(E, x, y, r, { marco: 'cromo' });
      toma(E, frente(poli([[-.40, .150], [.40, .150], [.30, .290], [-.30, .290]])), { mete: .080, marco: .014 }); barrotes(E, rango(-.26, .26, 6), .220, .12, { k: 'cromo', g: .008 }); toma(E, frente(poli([[.56, .150], [.92, .170], [.88, .270], [.60, .260]])), { mete: .080, marco: .012 }); hoja(E, { hasta: 1.10, y: .100, sale: .070, tirante: .36 });
      joroba(E, { z: 1.10, L: .62, w: .070, h: .050, x: .24 }); rejas(E, .770, 1.42, .085, .150, .060); rejas(E, .780, -1.42, .085, .170, .060);
      toma(E, flanco(E, poli([[-.14, .620], [-.80, .790], [-.86, .420], [-.50, .300]])), { mete: .140, marco: .014 }); branquias(E, .86, .480, .130, .110, .056); moldura(E, .150, -.95, .95, 'cromo', .018, .004); T.bloque('carbono', E.F.ancho - .05, .094, 0, .24, .020, 2.00, { r: .009 });
      persiana(E, -.78, -1.86, 9, .74, .50, 'pintura'); joroba(E, { z: .06, L: .60, w: .120, h: .085, sobre: (x, z) => E.R(z) - .012 });
      for (const [x, y] of [[.780, .560], [.560, .560]]) piloto(E, x, y, .072); toma(E, detras(E, poli([[-.72, .440], [.72, .440], [.80, .130], [-.80, .130]])), { mete: .090, marco: .012 }); lamas(E, -.40, .40, [.560, .600], { k: 'cromo', g: .007 }); rampa(E, { ancho: .82, y: .092, alto: .30, fondo: .62, n: 5 }); matricula(E, .480, E.zr - .008, .085); colas(E, [-.300, -.170, .170, .300], .300, .046, .030); pato(E, { w: .80, h: .070, z0: .10, sale: .100 });
    },
  },
  // La que no se para: perra negra de la leyenda. Morro partido, ojos en zarpazo, aleta de tiburón y dos planos de ala
  tibicena: {
    tapa: { w: .50, y: .600, lado: .640 },
    ejes: [1.52, -1.42], radio: .376, ancho: 1.010, bajo: .070, frente: 2.52, cola: -2.26, nf: 2.6, nr: 3.6, aleta: .024, hueca: .170, cadera: [.012, .040],
    canto: [[-2.26, .04], [-1.42, .10], [-.5, .05], [.6, .05], [1.52, .11], [2.05, .07], [2.52, .03]],
    cintura: [[-2.26, .780], [-1.85, .890], [-1.42, .920], [-.8, .770], [-.1, .620], [.6, .630], [1.12, .800], [1.52, .840], [1.9, .690], [2.25, .430], [2.52, .230]], techo: [[-2.0, .800], [-1.3, .950], [-.6, 1.050], [-.1, 1.080], [.4, 1.035], [.7, .950]],
    morro: [[0, 0], [.25, .010], [.55, .08], [1, .30]], zaga: [[0, .30], [.28, .08], [.55, 0], [.8, .01], [1, .04]], corona: [[-2.26, -.010], [-1.42, -.130], [-.5, -.02], [.6, -.03], [1.12, -.190], [1.52, -.300], [1.9, -.180], [2.25, -.040], [2.52, .0]], valle: [[.20, .46], [.22, .48]],
    costado: [[0, .006], [.10, 0], [.42, .010], [.58, .036], [.78, .050], [1, .090]], planta: [[-2.26, .99], [-1.42, 1], [-.2, .90], [1.52, 1], [2.52, .96]], quilla: 0,
    cabina: { frente: [1.36, .38], cola: [-1.98, -.56], ancho: [.580, .360], nf: 2.8, nr: 2.6, comba: .040, combaCola: -.045, altura: .46, hunde: .13, canto: .070, techoNegro: true, lunas: lunas({ para: -.01, lat: [[.07, .42]], luneta: null, v: [.28, .96], vl: [.38, .90], r: .05 }) },
    asiento: .12, asientoX: .24, retrovisor: false,
    detalles(E) {
      const { T, cortar } = E;
      // Tres zarpazos de luz a cada lado, que siguen en la aleta
      optica(E, frente(poli([[.560, .470], [1.120, .760], [1.120, .420], [.700, .330]])), { hondo: .070, focos: [[.840, .430, .024], [.920, .470, .024], [1.000, .515, .024]], guias: [0, 1, 2].map(i => ({ P: [[.620 + i * .060, .455 - i * .040], [1.060 - i * .010, .675 - i * .085]], r: .010 - i * .0015 })) });
      toma(E, frente(poli([[-.30, .100], [.30, .100], [.16, .250], [-.16, .250]])), { mete: .090, marco: .012 }); toma(E, frente(poli([[.40, .100], [1.02, .120], [1.04, .300], [.80, .310], [.52, .240]])), { mete: .120, marco: .014 }); hoja(E, { hasta: 1.26, y: .088, sale: .120, tirante: .42 }); for (const y of [.155, .225]) T.bloque('carbono', .72, y, E.punto(.72, y).p[2] - .070, .50, .012, .09, { r: .004, cabeceo: .12 }); canard(E, .90, 1.16, .300, .330, .090); canard(E, .92, 1.10, .430, .260, .070);
      cortar('carbono', v => v[2] > 1.0 ? Math.max(poli([[-.5, 1.02], [.26, 1.06], [.20, 1.9], [.12, 2.70], [-.5, 2.70]])(v[0], v[2]), (.60 - v[7]) * .4) : 1, { mete: .005 }); rejas(E, .790, 1.52, .100, .230, .058); rejas(E, .800, -1.42, .100, .230, .058);
      toma(E, flanco(E, poli([[.66, .560], [1.10, .700], [1.08, .150], [.56, .150]])), { mete: .130, marco: .010 }); toma(E, flanco(E, poli([[-.06, .540], [-.90, .820], [-1.00, .300], [-.58, .150], [-.20, .190]])), { mete: .160, marco: .014 }); { const P = [[.160, .74], [.250, .10], [.450, -.46], [.690, -.94]]; placa(T, 'pintura', P, P.map(([y, z]) => [y - .060, z + .01]), E.F.ancho - .004, .016); } T.bloque('carbono', E.F.ancho - .04, .084, .04, .30, .018, 2.10, { r: .008 });
      joroba(E, { z: .14, L: .70, w: .120, h: .100, sobre: (x, z) => E.R(z) - .012, k: 'carbono' }); placa(T, 'pintura', [[1.16, -.40], [1.24, -.90], [1.24, -1.60], [1.10, -2.18]], [[.90, -.40], [.80, -.90], [.74, -1.60], [.72, -2.18]], 0, .018); for (let k = 0; k < 6; k++) { const z = -1.02 - k * .110; T.bloque('carbono', .22, E.R(z) - .030, z, .22, .010, .070, { r: .004, cabeceo: .36 }); }
      T.tubo('negro', [[.54, .74, .88], [.72, .90, .92], [.84, .955, .94]], .012, { espejo: true, N: 8 }); T.bloque('carbono', .88, .980, .94, .20, .074, .11, { r: .034 }); T.bloque('cromo', .88, .980, .882, .155, .050, .010, { r: .005 });
      optica(E, detras(E, poli([[.16, .700], [1.03, .800], [1.03, .420], [.96, .420], [.95, .710], [.20, .650]])), { atras: true, hondo: .030, guias: [{ P: [[.200, .678], [.975, .752], [.995, .440]], r: .011 }, { P: [[.60, .640], [.90, .668]], r: .007 }] }); toma(E, detras(E, poli([[-.84, .600], [.84, .600], [.88, .110], [-.88, .110]])), { mete: .110, marco: .012 }); rampa(E, { ancho: .92, y: .080, alto: .44, fondo: .86, n: 8 }); T.bloque('carbono', 0, .520, E.zr + .04, 1.56, .020, .14, { r: .006 }); matricula(E, .600, E.zr - .008, .085); colas(E, [-.210, -.075, .075, .210], .430, .050, .016);
      alaPro(E, { y: 1.120, z: -2.20, w: .98, c: .30, cab: .15, pie: .46, base: [.860, -1.96], deriva: [.24, .12], dos: { c: .15 }, flecha: .12 });
    },
  },
};
