// Dibujo de las carrocerías propias. Metros; z hacia delante, y hacia arriba. Las medidas de contorno (a) parten del centro del morro.
import { caja, poli } from './carrocero.mjs';
import { aleron as alaPro, butaca, canard, cola, difusor as rampa, hoja, jaula, loft, optica, placa, plano, toma, torno } from './piezas.mjs';
const gota = (cx, cy, a, b, g = 0, n = 2.3) => { const c = Math.cos(g), s = Math.sin(g); return (x, y) => { const u = Math.abs((x - cx) * c + (y - cy) * s) / a, v = Math.abs((y - cy) * c - (x - cx) * s) / b, q = (u ** n + v ** n) ** (1 / n); return (q - 1) * Math.min(a, b); }; }; // óvalo girado
const frente = (f, m = 2.6) => v => v[7] <= m && v[2] > 0 ? f(v[6], v[1]) : 1, detras = (E, f, m = 2.6) => v => v[7] <= m && v[2] < 0 ? f(E.atras(v), v[1]) : 1, arriba = f => v => v[7] > 1.6 ? f(v[0], v[2]) : 1, flanco = (E, f) => v => v[7] <= 1.6 && v[0] > E.F.ancho * .5 ? f(v[2], v[1]) : 1; const caja2 = (cx, cy, a, b, r) => (x, y) => caja(x - cx, y - cy, a, b, r); void [butaca, loft, placa, plano, torno];
const hipo = Math.hypot, abs = Math.abs;
// Lunas habituales: parabrisas, laterales (partidas por montantes) y luneta
const lunas = ({ para = .05, lat = [[.07, .5], [.53, -.07]], luneta = .08, v = [.10, .94], vl = v, vt = v, r = .05 }) => ({ aF, aT, fin }) => {
  const L = aT - aF, q = k => k < 0 ? aT + k : k <= 0.069 ? aF + k : aF + L * k;
  return [[-(aF - para), aF - para, v[0], v[1], r], ...lat.map(([a, b]) => [a === .07 ? aF + .07 : q(a), q(b), vl[0], vl[1], r]), ...(luneta === null ? [] : [[aT + luneta, 2 * fin - aT - luneta, vt[0], vt[1], r]])];
};
// Puerta como línea fina sobre el costado y manilla
const puerta = (E, z0, z1, y0, y1, r = .06) => { const f = v => v[7] <= 1.02 && v[0] > E.F.ancho * .6 ? caja(v[2] - (z0 + z1) / 2, v[1] - (y0 + y1) / 2, (z1 - z0) / 2, (y1 - y0) / 2, r) : 1; E.cortar('pintura', f, { junta: .0095 }); };
const manilla = (E, z, y) => { let x = 0; for (const c of ['pintura']) { const p = E.T.c[c].p; for (let i = 0; i < p.length; i += 3) if (abs(p[i + 2] - z) < .06 && abs(p[i + 1] - y) < .05) x = Math.max(x, p[i]); } E.T.bloque('negro', x + .004, y, z, .022, .026, .17, { r: .010 }); };
const matricula = (E, y, z, alto = .115) => { const t = E.F.tapa, d = E.T.de('placa'); if (t?.sale && y < t.lado && !(y > t.y)) z -= t.sale; /* va en el paragolpes, que asoma */ for (const [x, q] of [[.26, -1], [-.26, -1], [-.26, 1], [.26, 1]]) { d.p.push(x, y + q * alto / 2, z); d.n.push(0, 0, -1); d.o.push(1); } d.i.push(0, 1, 2, 0, 2, 3); E.T.bloque('negro', 0, y, z + .012, .55, alto + .02, .018, { r: .005 }); E.zPlaca = z; };
const escape = (E, x, y, z, r = .042) => { z -= E.F.tapa?.sale || 0; cola(E.T, x, y, z, r); E.cortar(null, v => v[7] < 2.6 && v[2] < 0 ? hipo(v[0] - abs(x), v[1] - y) - r * .95 : 1); /* la chapa se abre donde sale el tubo */ (E.escapes ||= []).push([+x.toFixed(3), y, +z.toFixed(3)]); };
const trasera = (E, a, y) => E.en(E.P - a, y);

// Alerón: plano, derivas y dos pies. Va en su propia clase para poder cambiarlo en el garaje
const aleron = (E, { y, z, w = 1.6, c = .28, cab = -.12, pie = .45, base, deriva = .16, k = 'ala', gurney = true }) => { const { T } = E; T.bloque(k, 0, y, z, w, .024, c, { r: .011, cabeceo: cab }); if (gurney) T.bloque(k, 0, y + .024 - Math.sin(cab) * c * .5, z - c * .48, w, .035, .010, { r: .004 }); T.bloque(k, w / 2 + .006, y - .01, z, .014, deriva, c * 1.2, { r: .006 }); const h = y - base; T.bloque(k, pie, base + h / 2, z + .05, .022, h + .03, .13, { r: .008, cabeceo: .10 }); };
const difusor = (E, { ancho = .62, y = .235, alto = .11, fondo = .30, n = 4 } = {}) => { for (let i = 0; i < n; i++) E.T.bloque('carbono', ancho * (i + .5) / n, y, E.zr + fondo * .8, .012, alto, fondo, { r: .004 }); };
const alerilla = (E, z, y, L = .20, sube = .30) => E.T.bloque('carbono', E.ladoEn(z, y) - .030, y, z, .15, .012, L, { r: .005, cabeceo: sube });

export const PROPIOS = {
  // Motor central: cuña muy baja, aletas que asoman sobre el capó, un canal que atraviesa el costado y la zaga abierta
  guirre: {
    tapa: { w: .60, y: .795, lado: .650, z: -1.60, sale: .013 }, letras: ['GUIRRE', .665, { paso: .066, alto: .030 }],
    ejes: [1.36, -1.28], radio: .352, ancho: .960, bajo: .100, frente: 2.18, cola: -2.02, nf: 3.3, nr: 4.6, aleta: .038, hueca: .075, cadera: [.010, .036],
    canto: [[-2.02, .05], [-1.65, .10], [-1.28, .13], [-.4, .06], [.7, .07], [1.30, .14], [1.8, .10], [2.18, .04]],
    cintura: [[-2.02, .815], [-1.7, .890], [-1.28, .925], [-.7, .862], [0, .775], [.7, .745], [1.1, .768], [1.36, .772], [1.7, .665], [2.0, .500], [2.18, .375]], techo: [[-1.85, .87], [-1.2, 1.005], [-.6, 1.105], [-.05, 1.140], [.35, 1.112]],
    morro: [[0, .02], [.2, 0], [.5, .05], [.8, .16], [1, .30]], zaga: [[0, .22], [.28, .05], [.55, 0], [.85, .01], [1, .04]], corona: [[-2.02, -.010], [-1.3, -.040], [0, .02], [.85, .005], [1.15, -.070], [1.42, -.125], [1.8, -.070], [2.18, .010]], valle: [[.12, .52], [.16, .60]],
    costado: [[0, .040], [.12, .008], [.40, 0], [.58, .012], [.76, .040], [1, .085]], nervios: [{ v: [.86, .52], a: .022, sube: .05, baja: .11 }, { v: [.30, .16], a: .020, sube: .10, baja: .035 }], quilla: .018,
    cabina: { frente: [1.24, .22], cola: [-1.76, -.52], ancho: [.725, .470], nf: 2.8, nr: 3.0, comba: .035, combaCola: -.025, altura: .36, canto: .042, hunde: .04, techoNegro: true, lunas: lunas({ para: .05, lat: [[.07, .55]], luneta: .15, v: [.16, .95], vl: [.20, .90], vt: [.16, .92] }) },
    asiento: .02,
    detalles(E) {
      const { T, cortar } = E;
      // Faro en hoja: tres focos pequeños en fila bajo una ceja de luz que se parte en la punta
      optica(E, frente(poli([[.50, .402], [.60, .470], [.93, .612], [.985, .585], [.960, .515], [.72, .420]])), { hondo: .050, focos: [[.720, .478, .024], [.810, .513, .024], [.885, .542, .022]], guias: [{ P: [[.545, .420], [.620, .465], [.925, .595]], r: .0065 }, { P: [[.860, .490], [.945, .520]], r: .005 }] });
      // Tres bocas: dos triángulos altos y una central bajo el pico
      for (const q of [1, -1]) toma(E, frente(poli([[q * .36, .150], [q * .96, .160], [q * 1.02, .375], [q * .84, .350], [q * .50, .260]]))); toma(E, frente(poli([[-.28, .150], [.28, .150], [.22, .262], [-.22, .262]])));
      hoja(E, { hasta: 1.08, y: .112, sale: .062, tirante: 0 }); 
      // Conducto que sale por el capó, y branquias en la aleta
      toma(E, arriba(poli([[-.30, 1.46], [.30, 1.46], [.25, 1.65], [-.25, 1.65]])), { mete: .055, marco: .014, sale: .003 }); { const P = []; for (let i = 0; i <= 8; i++) { const x = i / 8 * .232, z = 1.56; P.push([x, E.alto(x, z) - .014, z]); } T.tubo('carbono', P, .010, { espejo: true, N: 6 }); }
      cortar('negro', v => v[7] > 1.15 && v[2] > .9 ? Math.max(caja(v[0] - .77, v[2] - 1.32, .075, .17, .03), .012 - abs(((v[2] % .068) + .068) % .068 - .034)) : 1, { mete: .03, luz: () => .3 });
      // Canal del costado: nace en la puerta y entra por delante de la rueda, con una pala que lo cruza
      const canal = poli([[-.12, .400], [-.40, .640], [-.62, .800], [-.90, .820], [-.92, .520], [-.76, .330], [-.50, .300]]); toma(E, flanco(E, canal), { mete: .105, marco: .012 }); T.bloque('carbono', E.F.ancho - .035, .575, -.60, .022, .030, .54, { r: .008, cabeceo: .42 }); puerta(E, -.10, .84, .20, .90, .07);
      T.bloque('carbono', E.F.ancho - .05, .112, .02, .17, .020, 1.80, { r: .009 }); placa(T, 'carbono', [[.12, -.36], [.17, -.66], [.26, -.84]], [[.10, -.36], [.10, -.66], [.105, -.84]], E.F.ancho + .032, .010);
      // Cubierta del motor: costillas y dos arbotantes que bajan del techo
      for (let k = 0; k < 5; k++) { const z = -1.02 - k * .145; T.bloque('carbono', 0, E.R(z) - .004, z, .62 - k * .05, .014, .085, { r: .005, cabeceo: .30 }); }
      // Zaga: panel negro de lado a lado, luz en Y y tres escapes en racimo
      optica(E, detras(E, poli([[-.99, .800], [.99, .800], [.97, .640], [.62, .600], [-.62, .600], [-.97, .640]])), { atras: true, hondo: .045, guias: [{ P: [[.935, .775], [.70, .715], [.46, .705]], r: .008 }, { P: [[.70, .715], [.935, .665]], r: .008 }] });
      toma(E, detras(E, poli([[.40, .345], [.90, .330], [.96, .565], [.44, .525]])), { mete: .06 }); cortar('carbono', detras(E, poli([[-.95, .10], [.95, .10], [.70, .330], [-.70, .330]])), { mete: .04, luz: () => .7 }); rampa(E, { ancho: .74, y: .130, alto: .20, n: 5 });
      matricula(E, .470, E.zr - .010, .100); for (const [x, y] of [[-.082, .335], [.082, .335], [0, .395]]) escape(E, x, y - .03, E.zr - .012, .050);
      alaPro(E, { y: 1.150, z: -1.88, w: .90, c: .32, cab: .13, pie: .40, base: [.885, -1.72], deriva: [.13, .10] }); jaula(E, { z: -.40 });
    },
  },
  // Músculo de motor delantero: capó interminable y plano, cabina atrasada, morro vertical con cuatro faros redondos y cola de pato
  malpais: {
    tapa: { w: .64, y: .855, lado: .692, sale: .014 }, letras: ['MALPAIS', .776, { paso: .062, alto: .032 }], ojos: [.80, .500, .075, .011], antena: -.62,
    ejes: [1.47, -1.33], radio: .372, ancho: .975, bajo: .135, frente: 2.34, cola: -2.20, nf: 5.4, nr: 5.4, aleta: .030, hueca: .040, cadera: [.014, .046],
    canto: [[-2.20, .06], [-1.7, .10], [-1.25, .14], [-.4, .07], [.6, .06], [1.47, .11], [2.0, .07], [2.34, .045]],
    cintura: [[-2.20, .955], [-1.8, .965], [-1.33, .990], [-.75, .945], [-.2, .912], [.5, .900], [1.1, .905], [1.47, .910], [1.9, .875], [2.34, .800]], techo: [[-1.85, 1.02], [-1.2, 1.175], [-.6, 1.270], [-.1, 1.290], [.25, 1.262]],
    morro: [[0, .12], [.2, .05], [.42, .035], [.55, .015], [.80, 0], [1, .035]], zaga: [[0, .16], [.3, .05], [.55, .03], [.85, .012], [1, 0]], corona: [[-2.2, .020], [-1.6, .0], [-1.1, -.01], [0, .02], [.9, .005], [1.47, -.030], [2.1, -.015], [2.34, .0]], valle: [[.10, .34], [.12, .45]],
    costado: [[0, .050], [.12, .012], [.38, 0], [.54, .006], [.66, .026], [.82, .040], [1, .070]], nervios: [{ v: [.80, .70], a: .026, sube: .035, baja: .15 }, { v: [.25, .20], a: .020, sube: .10, baja: .035 }], quilla: 0,
    bulto: (x, z) => z > .6 ? .046 * (1 - Math.min(1, Math.max(0, (abs(x) - .30) / .10)) ** 2 * (3 - 2 * Math.min(1, Math.max(0, (abs(x) - .30) / .10)))) * Math.min(1, (z - .6) / .35) * Math.min(1, Math.max(0, (2.22 - z) / .6)) : 0,
    cabina: { frente: [.66, .04], cola: [-1.92, -.86], ancho: [.770, .560], nf: 4.2, nr: 4, comba: .02, combaCola: -.01, altura: .37, canto: .040, lunas: lunas({ para: .04, lat: [[.07, .47], [.51, .72]], luneta: .15, v: [.10, .95], vl: [.16, .90], vt: [.16, .93] }) },
    asiento: -.42,
    detalles(E) {
      const { T, cortar } = E;
      // Parrilla de lado a lado hundida, con dos focos redondos por esquina y persiana horizontal
      optica(E, frente(poli([[-1.00, .752], [1.00, .752], [1.04, .705], [1.00, .590], [.90, .560], [-.90, .560], [-1.00, .590], [-1.04, .705]])), { hondo: .070, vidrio: false, hacia: .95, focos: [[.735, .658, .058, .040], [.900, .658, .050, .040]] }); for (const y of [.600, .640, .680, .720]) E.labio('carbono', 0, .62, y, .012, -.030, .03, { luz: .9 }); for (const x of [.0]) T.bloque('cromo', x, .660, E.zf - .050, .10, .060, .012, { r: .005 });
      E.labio('faro', .655, .975, .574, .008, -.012, .02); // guía de luz bajo los focos
      toma(E, frente(poli([[-.66, .215], [.66, .215], [.58, .430], [-.58, .430]])), { mete: .08 }); for (const y of [.270, .325, .380]) E.labio('carbono', 0, .60, y, .014, -.018, .03); toma(E, frente(caja2(.905, .325, .085, .095, .03)), { mete: .05 });
      hoja(E, { hasta: 1.10, y: .150, sale: .060, tirante: .46 });
      // Toma del capó que abre hacia el parabrisas, dos rejillas y pasadores
      { const G = []; for (let i = 0; i <= 10; i++) { const u = i / 10, z = .92 + u * .74, h = .085 * (1 - u * u * (3 - 2 * u)) ** .8; G.push([-1, -.86, -.5, 0, .5, .86, 1].map(q => { const w = .235 * (1 - .25 * u), x = q * w; return [x, E.alto(abs(x), z) - .004 + h * (1 - abs(q) ** 6), z]; })); } loft(T, 'pintura', G, { espejo: false, centro: i => [0, -1, G[i][0][2]] }); T.bloque('negro', 0, E.alto(0, .93) + .036, .935, .42, .070, .02, { r: .008, luz: .35 }); }
      toma(E, arriba(poli([[.44, 1.18], [.60, 1.18], [.60, 1.52], [.48, 1.52]])), { mete: .035, marco: .010, sale: .003 }); E.capo(.70, .78, 2.14, .08); for (const x of [.52]) torno(T, 'cromo', [x, E.alto(x, 2.02) - .002, 2.02], [0, 1, 0], [[.030, -.004], [.030, .004], [.010, .006], [.010, .020], [.0001, .022]], { N: 16 });
      puerta(E, -.78, .60, .24, 1.0, .05); manilla(E, -.60, .800); toma(E, flanco(E, poli([[.86, .74], [.98, .74], [.95, .46], [.82, .46]])), { mete: .035, marco: .010 }); toma(E, flanco(E, poli([[-.80, .840], [-.98, .885], [-1.00, .735], [-.86, .690]])), { mete: .05, marco: .010 });
      T.bloque('carbono', E.F.ancho - .04, .150, .07, .15, .026, 1.90, { r: .010 }); for (const s of [.30, .43]) { T.tubo('cromo', [[E.F.ancho - .10, .200, -s + .06], [E.F.ancho - .02, .200, -s - .08], [E.F.ancho + .030, .198, -s - .20]], .036, { espejo: true, N: 16 }); }
      // Zaga: seis barras verticales bajo una cola de pato, y cuatro escapes
      optica(E, detras(E, poli([[-.98, .860], [.98, .860], [.97, .690], [-.97, .690]])), { atras: true, hondo: .050, guias: [.52, .66, .80].flatMap(a => [{ P: [[a, .725], [a, .828]], r: .016 }]).concat([{ P: [[.89, .725], [.89, .828]], r: .009 }]) });
      { const G = []; for (let i = 0; i <= 14; i++) { const x = i / 14 * .84, z = E.zr + .10 + .05 * (x / .84) ** 4, y = E.alto(x, z + .10); G.push([[x, y + .000, z + .16], [x, y + .030, z + .02], [x, y + .075, z - .085], [x, y + .066, z - .100], [x, y + .012, z - .050], [x, y - .050, z - .020]]); } loft(T, 'pintura', G, { cierra: true, tapas: true }); }
      cortar('carbono', detras(E, poli([[-.96, .14], [.96, .14], [.80, .400], [-.80, .400]])), { mete: .035, luz: () => .7 }); rampa(E, { ancho: .56, y: .190, alto: .19, n: 3 }); matricula(E, .545, E.zr + .020); for (const x of [-.70, -.565, .565, .70]) escape(E, x, .315, E.zr + .030, .052);
    },
  },
  // Prototipo de resistencia: burbuja central, cuatro aletas sueltas del cuerpo, aleta dorsal y alerón colgado
  alisio: {
    ejes: [1.52, -1.42], radio: .352, ancho: .985, bajo: .080, frente: 2.56, cola: -2.34, nf: 3.4, nr: 6, aleta: .022, hueca: .110, cadera: [.008, .012],
    canto: [[-2.34, .06], [-1.42, .13], [-.5, .07], [.6, .07], [1.52, .17], [2.1, .10], [2.56, .04]],
    cintura: [[-2.34, .790], [-1.9, .850], [-1.42, .865], [-.8, .740], [-.1, .590], [.7, .640], [1.2, .775], [1.52, .815], [1.9, .690], [2.3, .420], [2.56, .240]], techo: [[-2.0, .80], [-1.3, .93], [-.6, 1.030], [-.1, 1.065], [.4, 1.025]],
    morro: [[0, 0], [.3, .03], [.6, .14], [1, .40]], zaga: [[0, .16], [.3, .03], [.6, 0], [1, .02]], corona: [[-2.34, -.06], [-1.42, -.14], [-.5, -.02], [.5, -.04], [1.0, -.18], [1.52, -.36], [2.0, -.24], [2.3, -.08], [2.56, .0]], valle: [[.20, .52], [.22, .50]],
    costado: [[0, .010], [.10, 0], [.5, .004], [.75, .026], [1, .060]], planta: [[-2.34, .985], [-1.42, 1], [-.2, .94], [1.52, 1], [2.56, .97]], quilla: 0,
    cabina: { frente: [1.22, .32], cola: [-2.0, -.55], ancho: [.540, .345], nf: 2.5, nr: 2.6, comba: .040, combaCola: -.03, altura: .50, hunde: .15, canto: .09, techoNegro: false, lunas: lunas({ para: -.02, lat: [[.07, .42]], luneta: null, v: [.32, .96], vl: [.42, .90], r: .06 }) },
    asiento: .10, asientoX: .22, retrovisor: false,
    detalles(E) {
      const { T, cortar } = E;
      // Óptica vertical en el canto de la aleta: tres focos apilados y una guía en gancho
      optica(E, frente(poli([[.760, .395], [.835, .625], [.985, .690], [1.060, .640], [1.030, .410]])), { hondo: .060, focos: [[.905, .465, .032], [.915, .545, .032], [.925, .620, .026]], guias: [{ P: [[.800, .420], [.862, .615], [.975, .668]], r: .008 }] });
      for (const q of [1, -1]) toma(E, frente(poli([[q * .14, .110], [q * .84, .110], [q * .78, .215], [q * .24, .235]])), { mete: .08, marco: .010 }); hoja(E, { hasta: 1.18, y: .098, sale: .080, tirante: .42 }); canard(E, .84, 1.05, .285, .335, .070);
      // Banda de fibra por el centro del morro y branquias sobre las cuatro ruedas
      { const f = poli([[-.4, 1.22], [.30, 1.24], [.20, 1.9], [.13, 2.70], [-.4, 2.70]]); cortar('carbono', v => v[2] > 1.0 ? Math.max(f(v[0], v[2]), (.62 - v[7]) * .4) : 1, { mete: .004 }); }
      for (const [z, x] of [[1.46, .76], [-1.46, .77]]) toma(E, arriba((X, Z) => Math.max(caja(X - x, Z - z, .100, .205, .03), .014 - abs(((Z % .082) + .082) % .082 - .041))), { mete: .035, marco: 0, luz: .3 });
      // Costados vaciados: salida tras la rueda de delante y pontón que alimenta el motor
      toma(E, flanco(E, poli([[.78, .56], [1.08, .660], [1.06, .16], [.70, .16]])), { mete: .10, marco: .010 }); toma(E, flanco(E, poli([[-.44, .52], [-.88, .690], [-.94, .30], [-.60, .20]])), { mete: .11, marco: .012 }); T.bloque('carbono', E.F.ancho - .09, .36, .92, .10, .014, .24, { r: .005 });
      T.bloque('carbono', E.F.ancho - .06, .092, .05, .22, .020, 1.95, { r: .009 }); placa(T, 'carbono', [[.10, -.30], [.16, -.66], [.26, -.92]], [[.09, -.30], [.09, -.66], [.09, -.92]], E.F.ancho + .040, .010);
      // Toma del techo, aleta dorsal y espejos en pértiga
      { const G = []; for (let i = 0; i <= 10; i++) { const u = i / 10, z = .06 - u * .62, w = .135 * (1 - .35 * u), h = .085 * (1 - u ** 2.2) + .004; G.push(Array.from({ length: 13 }, (_, j) => { const a = j / 12 * Math.PI, x = Math.cos(a) * w; return [Math.sign(x) * abs(x / w) ** .7 * w, E.R(z) - .015 + Math.sin(a) ** .6 * h, z]; })); } loft(T, 'pintura', G, { espejo: false, centro: i => [0, 0, G[i][0][2]] }); T.bloque('negro', 0, E.R(.05) + .024, .056, .235, .058, .012, { r: .024, luz: .3 }); }
      { const A = [], B = []; for (let i = 0; i <= 12; i++) { const u = i / 12, z = -.36 - u * 1.62; A.push([1.075 + .055 * Math.sin(Math.min(1, u * 1.6) * Math.PI / 2) - .03 * u, z]); B.push([.66, z]); } for (const s of [0]) placa(T, 'pintura', A, B, s, .016); }
      T.tubo('negro', [[.48, .72, .72], [.62, .86, .78], [.76, .925, .80]], .012, { espejo: true, N: 8 }); T.bloque('pintura', .80, .945, .80, .19, .085, .10, { r: .038 }); T.bloque('cromo', .80, .945, .748, .150, .060, .010, { r: .005 });
      // Zaga abierta: láminas verticales de luz en las puntas, tapa hueca y difusor alto
      optica(E, detras(E, poli([[.80, .775], [.93, .775], [.93, .33], [.84, .36]])), { atras: true, hondo: .035, guias: [{ P: [[.868, .745], [.885, .380]], r: .010 }] }); toma(E, detras(E, poli([[-.76, .755], [.76, .755], [.78, .13], [-.78, .13]])), { mete: .08, marco: .012 });
      T.bloque('carbono', 0, .50, E.zr + .03, 1.50, .020, .12, { r: .007 }); rampa(E, { ancho: .82, y: .095, alto: .34, fondo: .62, n: 5 }); T.bloque('piloto', 0, .615, E.zr + .010, .12, .045, .014, { r: .006 });
      matricula(E, .565, E.zr - .010, .085); for (const x of [-.24, .24]) escape(E, x, .405, E.zr + .004, .056);
      alaPro(E, { y: 1.045, z: -2.20, w: .92, c: .34, cab: .14, pie: .30, base: [.735, -2.02], deriva: [.22, .08], dos: { c: .12 }, cae: 0, flecha: 0 });
    },
  },
  // Speedster: curvas de los años cincuenta, sin techo, cortavientos bajo y dos jorobas tras los asientos
  jameo: {
    tapa: { w: .52, y: .560, lado: .560, sale: .014 }, letras: ['JAMEO', .648, { paso: .054, alto: .026 }], emblema: [0, .728, .027], ojos: [.72, .425, .070, .010],
    ejes: [1.30, -1.26], radio: .345, ancho: .935, bajo: .118, frente: 2.08, cola: -1.92, nf: 2.7, nr: 2.9, aleta: .024, hueca: .055, cadera: [.016, .040],
    canto: [[-1.92, .12], [-1.26, .20], [-.5, .10], [.5, .10], [1.30, .20], [1.75, .17], [2.08, .09]],
    cintura: [[-1.92, .775], [-1.6, .880], [-1.26, .930], [-.7, .862], [-.1, .800], [.5, .785], [.95, .812], [1.30, .828], [1.68, .752], [1.92, .630], [2.08, .515]], techo: [[-1, 1.05], [.1, 1.055], [.4, 1.03]],
    morro: [[0, .05], [.25, 0], [.5, .015], [.8, .10], [1, .24]], zaga: [[0, .18], [.3, .03], [.55, 0], [.85, .04], [1, .13]], corona: [[-1.92, .02], [-1.2, -.055], [-.5, -.01], [0, .02], [.85, .0], [1.30, -.095], [1.7, -.055], [2.08, .012]], valle: [[.18, .62], [.18, .60]],
    costado: [[0, .055], [.14, .012], [.42, 0], [.60, .008], [.78, .030], [1, .072]], nervios: [{ v: [.72, .50], a: .012, sube: .06, baja: .18 }, { v: [.22, .18], a: .016, sube: .10, baja: .035 }], quilla: 0,
    bulto: (x, z) => { const q = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); }; return z > .7 ? .020 * Math.exp(-((x / .16) ** 4)) * q(.7, 1.1, z) * q(2.0, 1.6, z) : 0; },
    cabina: { abierta: true, frente: [.86, .42], cola: [-.70, -.62], ancho: [.735, .640], nf: 2.8, nr: 6, comba: .03, altura: .24, canto: .030, lunas: lunas({ para: .035, lat: [], luneta: null, v: [.12, .92] }) },
    asiento: -.12, retrovisor: true,
    detalles(E) {
      const { T, cortar } = E;
      // Un gran foco redondo en cada aleta, con su aro de luz completo
      { const a = .795, y = .600, r = .106; optica(E, frente((x, h) => hipo(x - a, h - y) - r), { hondo: .050, hacia: .80, focos: [[a, y, .046, .040]], guias: [{ P: Array.from({ length: 25 }, (_, i) => { const g = i / 24 * 6.2832; return [a + Math.cos(g) * .080, y + Math.sin(g) * .080]; }), r: .0075, h: .020 }] }); }
      toma(E, frente(gota(0, .300, .50, .092, 0, 2.6)), { mete: .08, marco: .014, k: 'cromo', sale: .006 }); for (const y of [.262, .300, .338]) E.labio('cromo', 0, .44 - abs(y - .30) * 1.2, y, .008, -.018, .02); for (const q of [1]) toma(E, frente(gota(q * .80, .275, .105, .062, .15, 2.4)), { mete: .05, marco: .010 });
      E.labio('carbono', 0, 1.02, .145, .018, .040, .13); toma(E, arriba(poli([[.20, 1.10], [.42, 1.12], [.40, 1.22], [.22, 1.20]])), { mete: .035, marco: .009, sale: .003 }); E.capo(.52, .96, 1.80, .20);
      puerta(E, -.44, .72, .215, .86, .10); manilla(E, -.30, .690); toma(E, flanco(E, gota(-.72, .600, .125, .090, .55, 2.2)), { mete: .065, marco: .012 }); T.bloque('carbono', E.F.ancho - .05, .132, .02, .14, .020, 1.62, { r: .009 });
      // Dos carenados que nacen tras los apoyacabezas y mueren en la cola, con su almohadilla
      { const G = [], c = .36, n = 22, sv = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); }; for (let i = 0; i <= 26; i++) { const u = i / 26, z = -.70 - u * 1.02, w = .172 * (1 - .45 * u ** 1.6), h = .235 * (1 - sv(.06, 1, u)) * (.93 + .07 * sv(0, .12, u)); G.push(Array.from({ length: n + 1 }, (_, j) => { const g = j / n * Math.PI, x = c + Math.cos(g) * w; return [x, E.alto(x, z) - .012 + Math.sin(g) ** .85 * (h + .012), z]; })); }
        loft(T, 'pintura', G, { centro: i => [c, .7, G[i][0][2]] }); loft(T, 'pintura', [.0, .5, 1].map(f => G[0].map(([x, y, z]) => [c + (x - c) * (1 - .16 * f), y - .018 * f * (y > .84 ? 1 : 0), z + .016 * Math.sin(f * Math.PI / 2)])), { centro: () => [c, .9, -.9] });
        T.bloque('cuero', c, E.alto(c, -.70) + .100, -.700, .250, .165, .060, { r: .028, luz: .9 }); }
      // Zaga redonda: un aro por lado, un trazo fino y dos escapes centrales
      for (const [a, y] of [[.690, .640]]) optica(E, detras(E, (x, h) => hipo(x - a, h - y) - .092), { atras: true, hondo: .040, focos: [[a, y, .040, .030]], guias: [{ P: Array.from({ length: 25 }, (_, i) => { const g = i / 24 * 6.2832; return [a + Math.cos(g) * .068, y + Math.sin(g) * .068]; }), r: .007, h: .014 }] });
      cortar('carbono', detras(E, poli([[-.84, .13], [.84, .13], [.64, .360], [-.64, .360]])), { mete: .030, luz: () => .7 }); rampa(E, { ancho: .52, y: .150, alto: .17, n: 3 }); matricula(E, .480, E.zr - .008); for (const x of [-.072, .072]) escape(E, x, .300, E.zr - .012, .050);
    },
  },
  // Cupé veterano, el primero que se conduce: cuña de aristas vivas de los ochenta, cristal grande, paragolpes de goma y ruedas pequeñas
  cernicalo: {
    tapa: { w: .62, y: .749, lado: .470 }, letras: ['CERNICALO', .535, { x: -.50, paso: .032, alto: .021 }], emblema: [0, .796, .022],
    ejes: [1.24, -1.20], radio: .312, ancho: .835, bajo: .165, hueco: .046, frente: 2.02, cola: -1.90, nf: 6.5, nr: 7, aleta: .022, hueca: .010, cadera: [.012, .016], canto: .034,
    cintura: [[-1.90, .875], [-1.2, .885], [-.3, .855], [.6, .825], [1.24, .775], [2.02, .635]], techo: [[-1.75, .97], [-1.1, 1.14], [-.45, 1.245], [.0, 1.262], [.35, 1.235]],
    morro: [[0, .085], [.22, .02], [.42, 0], [.62, .012], [1, .10]], zaga: [[0, .11], [.22, .015], [.45, 0], [.7, .012], [1, .05]], corona: [[-1.9, .008], [0, .014], [1.2, .022], [2.02, .010]],
    costado: [[0, .045], [.14, .014], [.48, 0], [.66, .010], [.70, .024], [1, .048]], planta: [[-1.90, 1.0], [-1.2, 1.01], [0, 1], [1.24, 1.01], [2.02, 1.0]],
    bulto: (x, z) => z > .95 ? .020 * (1 - Math.min(1, Math.max(0, (abs(x) - .24) / .035))) : 0,
    cabina: { frente: [.96, .24], cola: [-1.74, -.78], ancho: [.735, .560], nf: 5, nr: 5.5, comba: .015, combaCola: -.01, altura: .42, canto: .040, techoNegro: false, lunas: lunas({ para: .035, lat: [[.07, .56], [.595, -.08]], luneta: .07, v: [.10, .94], vl: [.10, .90], vt: [.08, .92] }) },
    asiento: -.05,
    detalles(E) {
      const { T, cortar } = E;
      // Dos faros cuadrados por lado, cada uno en su caja y con su cristal, en una franja negra con lamas
      for (const c of [.475, .640]) optica(E, frente(caja2(c, .535, .072, .050, .010)), { hondo: .040, hacia: .92, focos: [[c, .535, .036, .030]] }); optica(E, frente(caja2(.780, .535, .046, .048, .008)), { hondo: .026, k: 'ambar', guias: [{ P: [[.750, .535], [.812, .535]], r: .022, h: .016 }] }); cortar('negro', frente(caja2(0, .535, .850, .066, .010)), { mete: .022 });
      for (const y of [.500, .523, .546, .569]) E.labio('carbono', 0, .385, y, .008, -.008, .02); T.bloque('cromo', 0, .535, E.zf - .040, .075, .034, .008, { r: .003 });
      E.labio('negro', 0, 1.02, .395, .105, .052, .04); E.labio('cromo', 0, .98, .440, .006, .054, .01); E.labio('ambar', .60, .76, .385, .034, .056, .03); E.labio('negro', 0, .98, .215, .050, .030, .12); for (const x of [.30, .42]) T.tapa('faro', [x, .285, E.zf - .030], [0, 0, 1], .030);
      toma(E, frente(caja2(0, .285, .47, .040, .010)), { mete: .045, marco: .008, k: 'negro' }); toma(E, arriba(caja2(.13, 1.42, .055, .11, .008)), { mete: .018, marco: .006, sale: .002, luz: .5 }); E.capo(.60, 1.02, 1.90, .04);
      // Costado: puerta larga, moldura de goma con filo cromado, aletas tras la ventanilla
      puerta(E, -.36, .84, .26, .855, .03); manilla(E, -.22, .70); for (const z of [-.55, .05, .55]) { T.bloque('negro', E.F.ancho - .002, .455, z * .82, .026, .046, .52, { r: .008 }); T.bloque('cromo', E.F.ancho + .010, .474, z * .82, .006, .005, .50, { r: .002 }); } T.bloque('negro', E.F.ancho - .035, .190, .02, .07, .050, 1.72, { r: .012 });
      cortar('negro', v => v[7] <= 1 && v[0] > .5 ? Math.max(caja(v[2] + .60, v[1] - .775, .110, .040, .008), .010 - abs(((v[2] % .044) + .044) % .044 - .022)) : 1, { mete: .016, luz: () => .3 });
      // Zaga: pilotos rectos con sus cajas partidas por la matrícula, labio de goma y dos escapes juntos
      for (const [c, w] of [[.405, .066], [.553, .066], [.695, .060]]) optica(E, detras(E, caja2(c, .665, w, .064, .008)), { atras: true, hondo: .022, junta: 0, guias: [-.034, 0, .034].map(d => ({ P: [[c - w * .74, .665 + d], [c + w * .74, .665 + d]], r: .012, h: .012 })) }); cortar('negro', detras(E, caja2(0, .665, .785, .086, .012)), { mete: .014 });
      matricula(E, .665, E.zr + .002); E.labio('negro', E.P - .98, E.P, .415, .110, .050, .04); E.labio('cromo', E.P - .94, E.P, .462, .006, .052, .01); for (const x of [.42, .50]) escape(E, x, .235, E.zr + .02, .026); T.bloque('negro', 0, .893, E.zr + .10, 1.34, .034, .16, { r: .012, cabeceo: -.20 }); T.tubo('negro', [[.60, .86, -1.55], [.60, 1.30, -1.78]], .004, { N: 6 });
    },
  },
  // GT de circuito con el motor detrás: aletas redondas, capó hundido entre ellas, espalda en caída continua y caderas anchas
  tabaiba: {
    tapa: { w: .56, y: .735, lado: .650, sale: .013 }, letras: ['TABAIBA', .606, { paso: .056, alto: .026 }], emblema: [0, .800, .026],
    ejes: [1.34, -1.30], radio: .356, ancho: .965, bajo: .112, frente: 2.12, cola: -2.04, nf: 3.0, nr: 3.8, aleta: .034, hueca: .050, cadera: [.012, .040],
    canto: [[-2.04, .09], [-1.6, .15], [-1.2, .17], [-.5, .10], [.6, .10], [1.2, .17], [1.7, .16], [2.12, .07]],
    cintura: [[-2.04, .770], [-1.75, .885], [-1.30, .960], [-.8, .925], [-.2, .872], [.5, .835], [1.0, .835], [1.34, .825], [1.65, .750], [1.92, .615], [2.12, .455]], techo: [[-1.95, .87], [-1.5, 1.02], [-1.0, 1.145], [-.5, 1.215], [0, 1.238], [.35, 1.205]],
    morro: [[0, .02], [.18, 0], [.45, .025], [.75, .10], [1, .22]], zaga: [[0, .20], [.25, .03], [.5, 0], [.8, .03], [1, .10]], corona: [[-2.04, .02], [-1.6, .035], [-1.1, .02], [0, .02], [.75, .0], [1.05, -.055], [1.4, -.105], [1.75, -.075], [2.12, .012]], valle: [[.14, .60], null],
    costado: [[0, .050], [.12, .010], [.38, 0], [.56, .006], [.76, .026], [1, .070]], nervios: [{ v: [.62, .50], a: .010, sube: .05, baja: .16 }, { v: [.24, .19], a: .018, sube: .10, baja: .035 }], quilla: .006,
    bulto: (x, z) => z > .3 ? .014 * Math.exp(-(((abs(x) - .30) / .07) ** 2)) : 0,
    cabina: { frente: [1.10, .14], cola: [-1.90, -.60], ancho: [.735, .520], nf: 3.0, nr: 2.8, canto: .075, comba: .035, combaCola: -.035, altura: .42, hunde: .02, techoNegro: false, lunas: lunas({ para: .05, lat: [[.07, .50], [.525, -.36]], luneta: .15, v: [.13, .95], vl: [.16, .90], vt: [.30, .93] }) },
    asiento: -.02,
    detalles(E) {
      const { T, cortar } = E;
      // Faro ovalado y tumbado sobre la aleta: dos focos y una guía que lo abraza por abajo
      optica(E, frente(gota(.80, .628, .145, .098, .42)), { hondo: .055, focos: [[.765, .622, .042], [.862, .668, .032]], guias: [{ P: [[.690, .612], [.705, .565], [.760, .553], [.830, .580], [.895, .622]], r: .008 }] });
      // Boca ancha con dos tomas de freno verticales en las esquinas
      toma(E, frente(poli([[-.60, .215], [.60, .215], [.68, .300], [.52, .385], [-.52, .385], [-.68, .300]]))); toma(E, frente(poli([[.80, .200], [.99, .215], [1.03, .420], [.86, .385]]))); for (const y of [.262, .312]) E.labio('carbono', 0, .60, y, .010, -.016, .03);
      hoja(E, { hasta: 1.10, y: .128, sale: .060, tirante: .38 }); canard(E, .70, .905, .440, .480, .050);
      // Salida en V del radiador sobre el capó, con lamas
      const uve = poli([[.07, 1.25], [.07, 1.38], [.40, 1.58], [.43, 1.42], [.38, 1.37]]); toma(E, arriba(uve), { mete: .045, marco: .012, sale: .003 }); for (const k of [.36, .70]) { const P = []; for (let i = 0; i <= 6; i++) { const x = .075 + i / 6 * .335, z = 1.25 + k * .15 + (x - .07) * .50; P.push([x, E.alto(x, z) - .010, z]); } T.tubo('carbono', P, .007, { espejo: true, N: 6 }); } E.capo(.50, .98, 1.86, .16);
      // Branquias sobre la rueda delantera
      cortar('negro', v => v[7] > 1.15 && v[2] > .9 ? Math.max(caja(v[0] - .74, v[2] - 1.30, .085, .175, .03), .012 - abs(((v[2] % .07) + .07) % .07 - .035)) : 1, { mete: .03, luz: () => .3 });
      puerta(E, -.44, .84, .215, .99, .07); manilla(E, -.30, .765); toma(E, flanco(E, poli([[-.56, .800], [-.80, .870], [-.86, .720], [-.74, .560], [-.62, .600]])), { mete: .075, marco: .012 });
      T.bloque('carbono', E.F.ancho - .05, .125, .02, .16, .020, 1.80, { r: .009 }); placa(T, 'carbono', [[.135, -.40], [.175, -.70], [.235, -.86]], [[.115, -.40], [.115, -.70], [.120, -.86]], E.F.ancho + .030, .010);
      // Techo de doble joroba, rejilla del motor y banda de luz de lado a lado
      for (let k = 0; k < 6; k++) { const z = -1.40 - k * .075; T.bloque('carbono', 0, E.R(z) - .012, z, .60 - k * .02, .010, .045, { r: .004, cabeceo: .30 }); }
      optica(E, detras(E, poli([[-1.02, .735], [1.02, .735], [1.00, .640], [.60, .665], [-.60, .665], [-1.00, .640]])), { atras: true, hondo: .035, guias: [{ P: [[.0, .702], [.60, .702], [.96, .692]], r: .009 }, { P: [[.70, .682], [.94, .668]], r: .006 }] });
      toma(E, detras(E, poli([[.74, .30], [.96, .34], [.98, .54], [.84, .50]])), { mete: .05 }); cortar('carbono', detras(E, poli([[-.94, .13], [.94, .13], [.74, .36], [-.74, .36]])), { mete: .035, luz: () => .7 }); rampa(E, { ancho: .70, y: .150, alto: .17, n: 4 });
      matricula(E, .505, E.zr - .008); for (const x of [-.085, .085]) escape(E, x, .335, E.zr - .010, .054);
      alaPro(E, { y: 1.215, z: -1.86, w: .90, c: .33, cab: .15, pie: .40, base: [.900, -1.72], deriva: [.10, .13], dos: { c: .12 } }); jaula(E, { z: -.46 });
    },
  },
  // Compacto de rally: dos volúmenes, techo largo, aletas en caja, portón casi vertical y alerón en el techo
  perenquen: {
    tapa: { w: .425, y: .478, lado: .628, sale: .014 }, letras: ['PERENQUEN', .690, { paso: .050, alto: .025 }], ojos: [.80, .520, .060, .011], antena: -1.30,
    ejes: [1.25, -1.23], radio: .350, ancho: .925, bajo: .130, frente: 2.02, cola: -1.86, nf: 4.2, nr: 5.4, aleta: .030, hueca: .050, cadera: [.034, .046],
    canto: [[-1.86, .07], [-1.23, .13], [-.3, .06], [.6, .06], [1.25, .12], [1.7, .10], [2.02, .06]], aletin: { g: .058, s: .026, k: 'pintura' },
    cintura: [[-1.86, .930], [-1.23, .950], [-.3, .895], [.6, .860], [1.25, .850], [1.65, .785], [2.02, .665]], techo: [[-1.80, 1.225], [-1.4, 1.290], [-.8, 1.338], [-.2, 1.345], [.30, 1.305]],
    morro: [[0, .06], [.22, .01], [.45, 0], [.75, .045], [1, .14]], zaga: [[0, .12], [.28, .01], [.5, 0], [.8, .03], [1, .06]], corona: [[-1.86, .01], [0, .02], [.9, .010], [1.25, -.045], [1.7, -.025], [2.02, .015]], valle: [[.10, .42], null],
    costado: [[0, .050], [.12, .012], [.42, 0], [.60, .006], [.74, .030], [1, .062]], nervios: [{ v: [.78, .62], a: .020, sube: .04, baja: .12 }, { v: [.26, .20], a: .016, sube: .10, baja: .035 }],
    cabina: { frente: [.98, .16], cola: [-1.80, -1.60], ancho: [.755, .585], nf: 3.6, nr: 5, comba: .03, combaCola: .02, altura: .46, canto: .065, techoNegro: true, lunas: lunas({ para: .04, lat: [[.07, .50], [.535, .80]], luneta: .12, v: [.10, .95], vl: [.12, .90], vt: [.16, .88] }) },
    asiento: -.12,
    detalles(E) {
      const { T, cortar } = E;
      // Faros rectangulares con marco de luz partido y dos focos dentro
      optica(E, frente(poli([[.500, .690], [.905, .735], [.960, .640], [.920, .545], [.560, .525], [.485, .600]])), { hondo: .055, focos: [[.625, .610, .040], [.775, .630, .040]], guias: [{ P: [[.525, .670], [.885, .712], [.925, .645]], r: .007 }, { P: [[.700, .553], [.890, .568]], r: .005 }] });
      E.labio('carbono', 0, .475, .632, .070, -.004, .02); T.bloque('cromo', 0, .632, E.zf - .046, .085, .030, .010, { r: .004 });
      toma(E, frente(poli([[-.62, .205], [.62, .205], [.52, .455], [-.52, .455]])), { mete: .09 }); for (const y of [.262, .325, .388]) E.labio('carbono', 0, .56, y, .014, -.020, .03); toma(E, frente(poli([[.72, .205], [.95, .220], [.99, .440], [.80, .425]])), { mete: .055 });
      hoja(E, { hasta: 1.10, y: .150, sale: .055, tirante: .40 }); canard(E, .74, .920, .470, .505, .050);
      // Toma del capó abierta hacia delante y salidas a los lados
      { const G = []; for (let i = 0; i <= 10; i++) { const u = i / 10, z = 1.42 - u * .50, h = .070 * (1 - u ** 2.4); G.push([-1, -.88, -.5, 0, .5, .88, 1].map(q => { const x = q * .205; return [x, E.alto(abs(x), z) - .004 + h * (1 - abs(q) ** 8), z]; })); } loft(T, 'pintura', G, { espejo: false, centro: i => [0, -1, G[i][0][2]] }); T.bloque('negro', 0, E.alto(0, 1.41) + .028, 1.408, .37, .054, .02, { r: .008, luz: .35 }); }
      toma(E, arriba(poli([[.34, 1.20], [.56, 1.14], [.58, 1.36], [.38, 1.42]])), { mete: .040, marco: .010, sale: .003 }); E.capo(.62, .98, 1.82, .12);
      puerta(E, -.52, .78, .26, .98, .05); manilla(E, -.36, .800); toma(E, flanco(E, poli([[.80, .70], [.89, .70], [.86, .46], [.76, .46]])), { mete: .035, marco: .009 });
      T.bloque('carbono', E.F.ancho - .03, .150, .01, .15, .026, 1.62, { r: .010 }); for (const z of [.80, -1.72]) T.bloque('negro', E.F.ancho - (z > 0 ? .10 : .16), .215, z, .20, .17, .010, { r: .003, cabeceo: .10, luz: .7 });
      // Portón: luces en C, difusor y dos escapes gruesos
      optica(E, detras(E, poli([[.44, .860], [.96, .880], [.97, .640], [.80, .620], [.76, .745], [.44, .755]])), { atras: true, hondo: .040, guias: [{ P: [[.475, .835], [.900, .850], [.915, .665]], r: .009 }, { P: [[.475, .785], [.815, .795], [.840, .660]], r: .006 }] }); E.labio('negro', E.P - .44, E.P, .805, .070, .002, .02); T.bloque('cromo', 0, .806, E.zr - .008, .24, .020, .008, { r: .003 });
      cortar('carbono', detras(E, poli([[-.92, .14], [.92, .14], [.76, .440], [-.76, .440]])), { mete: .035, luz: () => .7 }); rampa(E, { ancho: .60, y: .185, alto: .22, n: 4 }); matricula(E, .560, E.zr - .008); for (const x of [-.50, .50]) escape(E, x, .335, E.zr - .010, .062);
      // Alerón sobre el techo, toma de aire y jaula
      alaPro(E, { y: 1.415, z: -1.80, w: .74, c: .28, cab: .16, pie: .44, base: [1.225, -1.66], cuello: false, deriva: [.13, .09], dos: { c: .11, y: .070, z: .175 }, flecha: .03 }); placa(T, 'ala', [[1.36, -1.86], [1.21, -1.80]], [[1.38, -1.72], [1.22, -1.66]], .70, .012);
      T.bloque('carbono', 0, 1.372, -.20, .26, .070, .34, { r: .030, cabeceo: -.03 }); T.bloque('negro', 0, 1.374, -.026, .20, .040, .015, { r: .010, luz: .3 }); jaula(E, { z: -.52 });
    },
  },
  // Gran turismo: capó largo y abombado, habitáculo atrasado, caída continua hasta una cola corta y boca ovalada
  mencey: {
    tapa: { w: .453, y: .600, lado: .600, z: -1.88, sale: .015 }, letras: ['MENCEY', .718, { x: -.30, paso: .034, alto: .023 }], emblema: [0, .752, .030], ojos: [.80, .470, .078, .011], antena: -.70, freno: [.893, .092, .30],
    ejes: [1.50, -1.32], radio: .368, ancho: .955, bajo: .125, frente: 2.36, cola: -2.14, nf: 2.7, nr: 3.0, aleta: .024, hueca: .040, cadera: [.010, .040],
    canto: [[-2.14, .10], [-1.32, .19], [-.5, .09], [.5, .09], [1.50, .17], [2.0, .13], [2.36, .08]],
    cintura: [[-2.14, .815], [-1.75, .900], [-1.32, .945], [-.7, .895], [-.1, .862], [.6, .848], [1.1, .858], [1.50, .858], [1.95, .770], [2.2, .665], [2.36, .570]], techo: [[-1.85, .94], [-1.3, 1.115], [-.75, 1.235], [-.25, 1.285], [.15, 1.265]],
    morro: [[0, .11], [.22, .015], [.42, 0], [.7, .05], [1, .18]], zaga: [[0, .20], [.3, .04], [.55, 0], [.85, .03], [1, .10]], corona: [[-2.14, .01], [-1.4, .03], [0, .02], [.9, .025], [1.5, -.025], [2.0, -.010], [2.36, .015]], valle: [[.14, .55], null],
    costado: [[0, .060], [.14, .016], [.44, 0], [.62, .006], [.78, .028], [1, .075]], nervios: [{ v: [.80, .58], a: .012, sube: .06, baja: .18 }, { v: [.22, .20], a: .016, sube: .10, baja: .035 }], quilla: .004,
    bulto: (x, z) => z > .4 ? .034 * Math.exp(-((x / .23) ** 4)) * Math.min(1, (z - .4) / .5) * Math.min(1, Math.max(0, (2.30 - z) / .5)) : 0,
    cabina: { frente: [.74, -.08], cola: [-1.96, -.74], ancho: [.735, .525], nf: 3.0, nr: 2.8, canto: .042, comba: .03, combaCola: -.035, altura: .40, lunas: lunas({ para: .045, lat: [[.07, .58], [.61, .80]], luneta: .13, v: [.10, .95], vl: [.14, .90], vt: [.20, .94] }) },
    asiento: -.48,
    detalles(E) {
      const { T, cortar } = E;
      // Boca ovalada con costillas verticales cromadas; faros largos, estirados sobre la aleta
      toma(E, frente(gota(0, .425, .66, .125, 0, 2.6)), { mete: .085, marco: .016, k: 'cromo', sale: .006 }); for (let i = -7; i <= 7; i++) { const x = i * .078, q = E.punto(abs(x), .425), h = .118 * (1 - (abs(x) / .66) ** 2.6) ** .38; T.bloque('cromo', x, .425, q.p[2] - .040, .010, h * 2, .030, { r: .004, espejo: false, luz: .85 }); }
      optica(E, frente(gota(.885, .640, .215, .062, .40, 2.0)), { hondo: .055, focos: [[.800, .598, .036], [.895, .640, .034], [.980, .690, .024]], guias: [{ P: [[.700, .572], [.770, .553], [.880, .592], [.985, .650]], r: .0065 }] });
      toma(E, frente(poli([[.66, .195], [.95, .215], [.98, .300], [.72, .275]])), { mete: .05, marco: .010 }); E.labio('carbono', 0, 1.10, .160, .018, .035, .14); E.labio('faro', .74, .93, .345, .007, .002, .01);
      toma(E, arriba(poli([[.34, 1.18], [.44, 1.14], [.48, 1.44], [.40, 1.50]])), { mete: .035, marco: .009, sale: .003 }); E.capo(.64, .80, 2.10, .20);
      // Agalla tras la rueda con una lama cromada, puerta larga
      toma(E, flanco(E, poli([[.74, .735], [.98, .710], [.95, .455], [.86, .440], [.88, .620]])), { mete: .040, marco: .010 }); T.bloque('cromo', E.F.ancho - .012, .672, .87, .012, .012, .20, { r: .004, cabeceo: .10 }); puerta(E, -.72, .68, .22, .98, .08); manilla(E, -.56, .775);
      T.bloque('carbono', E.F.ancho - .05, .150, .08, .13, .022, 1.94, { r: .010 });
      // Zaga: dos aros por lado, difusor sobrio y labio en la tapa
      for (const [a, y, r] of [[.775, .672, .078], [.555, .665, .064]]) optica(E, detras(E, (x, h) => hipo(x - a, h - y) - r), { atras: true, hondo: .045, focos: [[a, y, r * .66, .030]] });
      optica(E, detras(E, caja2(0, .665, .42, .010, .006)), { atras: true, hondo: .012, vidrio: false, junta: 0, guias: [{ P: [[0, .665], [.40, .665]], r: .006, h: .004 }] });
      cortar('carbono', detras(E, poli([[-.92, .14], [.92, .14], [.72, .385], [-.72, .385]])), { mete: .030, luz: () => .7 }); rampa(E, { ancho: .56, y: .165, alto: .18, n: 3 }); matricula(E, .500, E.zr - .006); for (const x of [-.62, -.505, .505, .62]) escape(E, x, .300, E.zr + .050, .044);
      { const G = []; for (let i = 0; i <= 14; i++) { const x = i / 14 * .66, z = E.zr + .17 + .16 * (x / .66) ** 3, y = E.alto(x, z + .06); G.push([[x, y - .004, z + .12], [x, y + .016, z + .02], [x, y + .040 * (1 - (x / .70) ** 6), z - .055], [x, y + .030 * (1 - (x / .70) ** 6), z - .062], [x, y - .030, z - .030]]); } loft(T, 'pintura', G, { cierra: true, tapas: true }); }
    },
  },
  // Fastback de los setenta: ligero, dos ojos redondos hundidos en una boca corrida, espalda en rampa y cola de pato
  pardela: {
    tapa: { w: .62, y: .757, lado: .480 }, letras: ['PARDELA', .660, { paso: .058, alto: .026, sale: -.016 }],
    ejes: [1.26, -1.24], radio: .322, ancho: .865, bajo: .150, hueco: .040, frente: 2.08, cola: -1.98, nf: 3.8, nr: 4.2, aleta: .026, hueca: .022, cadera: [.010, .030],
    canto: [[-1.98, .06], [-1.24, .10], [-.3, .06], [.6, .06], [1.26, .10], [2.08, .05]],
    cintura: [[-1.98, .860], [-1.6, .905], [-1.24, .905], [-.6, .850], [0, .825], [.6, .815], [1.26, .800], [1.7, .755], [2.08, .670]], techo: [[-1.86, .90], [-1.4, 1.01], [-.9, 1.130], [-.4, 1.205], [.05, 1.220], [.35, 1.185]],
    morro: [[0, .10], [.22, .035], [.5, .015], [.80, 0], [1, .05]], zaga: [[0, .14], [.25, .03], [.5, .01], [.8, 0], [1, .03]], corona: [[-1.98, .01], [0, .016], [1.2, .020], [2.08, .012]], valle: [[.05, .55], null],
    costado: [[0, .055], [.14, .016], [.46, 0], [.62, .004], [.76, .024], [1, .056]], nervios: [{ v: [.70, .60], a: .014, sube: .05, baja: .12 }], quilla: .004,
    bulto: (x, z) => z > .6 ? .016 * (1 - Math.min(1, Math.max(0, (abs(x) - .20) / .07))) * Math.min(1, (z - .6) / .3) : 0,
    cabina: { frente: [.92, .20], cola: [-1.84, -.52], ancho: [.725, .540], nf: 4, nr: 3.4, comba: .022, combaCola: -.02, altura: .42, canto: .045, techoNegro: false, lunas: lunas({ para: .04, lat: [[.07, .50], [.53, .80]], luneta: .12, v: [.10, .94], vl: [.12, .90], vt: [.24, .92] }) },
    asiento: -.10,
    detalles(E) {
      const { T, cortar } = E;
      for (const [x, r] of [[.655, .082], [.462, .062]]) optica(E, frente((X, Y) => hipo(X - x, Y - .575) - r), { hondo: .055, focos: [[x, .575, r * .62, .034]], guias: [{ P: Array.from({ length: 15 }, (_, i) => [x + Math.cos(i / 14 * 6.283) * r * .82, .575 + Math.sin(i / 14 * 6.283) * r * .82]), r: .0055 }] });
      toma(E, frente(caja2(0, .575, .775, .100, .045)), { mete: .065, marco: .010, k: 'cromo', sale: .004 }); for (const y of [.520, .548, .576, .604, .632]) E.labio('carbono', 0, .365, y, .008, -.030, .02); T.disco('cromo', 0, .575, E.zf - .030, .036, 1, { espejo: false });
      E.labio('cromo', 0, .90, .425, .030, .034, .05); for (const x of [.30]) T.bloque('negro', x, .425, E.zf + .012, .05, .090, .05, { r: .014 }); toma(E, frente(caja2(0, .275, .44, .050, .020)), { mete: .055, marco: .008 }); optica(E, frente(caja2(.700, .290, .085, .034, .014)), { hondo: .028, k: 'ambar', guias: [{ P: [[.640, .290], [.760, .290]], r: .013 }] }); E.labio('negro', 0, .96, .175, .040, .030, .10);
      toma(E, arriba(poli([[.23, 1.05], [.36, 1.05], [.34, 1.22], [.25, 1.22]])), { mete: .028, marco: .008, sale: .002 }); E.capo(.58, .96, 1.94, .08);
      puerta(E, -.42, .80, .24, .92, .05); manilla(E, -.27, .725); T.bloque('negro', E.F.ancho - .030, .185, .01, .08, .036, 1.80, { r: .012 });
      for (let k = 0; k < 4; k++) toma(E, flanco(E, poli([[-.62 - k * .052, .845], [-.645 - k * .052, .845], [-.665 - k * .052, .735], [-.640 - k * .052, .735]])), { mete: .022, marco: 0, luz: .25 });
      // Persiana sobre la luneta, cola de pato y cuatro pilotos redondos
      for (let k = 0; k < 5; k++) { const z = -.84 - k * .150, q = Math.atan2(E.R(z + .06) - E.R(z - .06), .12); T.bloque('negro', 0, E.R(z) - .008 - k * .017, z, .84 - k * .02, .012, .118, { r: .005, cabeceo: q + .10 }); }
      for (const [x, r] of [[.640, .074], [.455, .060]]) optica(E, detras(E, (X, Y) => hipo(X - x, Y - .660) - r), { atras: true, hondo: .038, focos: [[x, .660, r * .55, .026]], guias: [{ P: Array.from({ length: 15 }, (_, i) => [x + Math.cos(i / 14 * 6.283) * r * .80, .660 + Math.sin(i / 14 * 6.283) * r * .80]), r: .008 }] }); cortar('negro', detras(E, caja2(0, .660, .755, .098, .045)), { mete: .020 });
      { const G = []; for (let i = 0; i <= 14; i++) { const x = i / 14 * .74, z = E.zr + .12 + .10 * (x / .74) ** 4, y = E.alto(x, z + .05), h = .085 * (1 - (x / .80) ** 8); G.push([[x, E.alto(x, z + .13) - .030, z + .13], [x, E.alto(x, z + .10) + .006, z + .10], [x, y + .022, z + .04], [x, y + h, z - .070], [x, y + h - .012, z - .080], [x, y - .030, z - .020]]); } loft(T, 'pintura', G, { cierra: true, tapas: true }); }
      E.labio('cromo', E.P - .90, E.P, .455, .030, .034, .05); matricula(E, .330, E.zr - .020); for (const x of [.56, .66]) escape(E, x, .235, E.zr - .010, .034);
    },
  },
  // Familiar deportivo: techo largo hasta un portón tumbado, cintura alta y morro bajo con una sola franja de luz
  sabina: {
    tapa: { w: .805, y: .475, lado: .642, r: .07, sale: .015 }, letras: ['SABINA', .722, { paso: .062, alto: .027 }], ojos: [.75, .530, .060, .011], antena: -1.25, freno: [1.224, .256, .34],
    ejes: [1.42, -1.36], radio: .362, ancho: .950, bajo: .130, frente: 2.24, cola: -2.16, nf: 3.2, nr: 4.0, aleta: .022, hueca: .036, cadera: [.010, .036],
    canto: [[-2.16, .08], [-1.36, .14], [-.4, .07], [.6, .07], [1.42, .15], [1.9, .12], [2.24, .06]],
    cintura: [[-2.16, .955], [-1.36, .975], [-.5, .915], [.4, .870], [1.0, .865], [1.42, .850], [1.85, .765], [2.24, .610]], techo: [[-2.06, 1.13], [-1.6, 1.235], [-1.0, 1.300], [-.4, 1.332], [.05, 1.325], [.35, 1.285]],
    morro: [[0, .08], [.22, .01], [.45, 0], [.75, .055], [1, .17]], zaga: [[0, .16], [.28, .03], [.5, 0], [.8, .015], [1, .06]], corona: [[-2.16, .01], [0, .02], [.9, .014], [1.42, -.045], [1.9, -.020], [2.24, .012]], valle: [[.12, .50], null],
    costado: [[0, .056], [.12, .012], [.42, 0], [.58, .006], [.76, .028], [1, .068]], nervios: [{ v: [.74, .60], a: .014, sube: .04, baja: .16 }, { v: [.24, .19], a: .016, sube: .10, baja: .035 }], quilla: .004,
    cabina: { frente: [1.06, .18], cola: [-2.08, -1.60], ancho: [.755, .570], nf: 3.4, nr: 4.2, comba: .032, combaCola: .01, altura: .43, canto: .055, techoNegro: true, lunas: lunas({ para: .045, lat: [[.07, .40], [.425, .68], [.705, .90]], luneta: .13, v: [.10, .95], vl: [.14, .90], vt: [.18, .90] }) },
    asiento: -.10,
    detalles(E) {
      const { T, cortar } = E;
      optica(E, frente(poli([[-.98, .665], [.0, .640], [.98, .665], [.985, .600], [.62, .580], [.0, .592], [-.62, .580], [-.985, .600]])), { hondo: .040, focos: [[.715, .620, .026], [.800, .626, .026], [.885, .632, .026]], guias: [{ P: [[0, .617], [.62, .612]], r: .006 }, { P: [[.66, .646], [.955, .652]], r: .007 }] });
      toma(E, frente(poli([[-.42, .200], [.42, .200], [.56, .470], [-.56, .470]])), { mete: .085, marco: .014 }); for (let i = -4; i <= 4; i++) for (const y of [.265, .335, .405]) T.bloque('carbono', i * .105 + (y === .335 ? .05 : 0), y, E.punto(Math.min(.5, abs(i * .105)), y).p[2] - .045, .070, .010, .02, { r: .003, espejo: false });
      toma(E, frente(poli([[.68, .215], [.94, .235], [.98, .455], [.86, .470], [.76, .330]])), { mete: .055, marco: .012 }); hoja(E, { hasta: 1.10, y: .150, sale: .045, tirante: 0 });
      E.capo(.60, 1.06, 2.02, .14); puerta(E, .02, .92, .24, 1.0, .05); puerta(E, -.98, -.02, .24, 1.0, .06); manilla(E, .16, .800); manilla(E, -.84, .815); toma(E, flanco(E, poli([[.97, .700], [1.03, .690], [1.00, .420], [.93, .430]])), { mete: .035, marco: .009 });
      T.bloque('carbono', E.F.ancho - .04, .155, .03, .13, .022, 1.90, { r: .010 }); for (const s of [0]) 
      // Portón: hoja de luz corrida con las puntas hacia abajo, visera y cuatro escapes
      optica(E, detras(E, poli([[-1.0, .865], [1.0, .865], [1.0, .640], [.90, .640], [.86, .790], [-.86, .790], [-.90, .640], [-1.0, .640]])), { atras: true, hondo: .034, guias: [{ P: [[0, .828], [.90, .828], [.945, .670]], r: .010 }] });
      cortar('carbono', detras(E, poli([[-.92, .14], [.92, .14], [.80, .395], [-.80, .395]])), { mete: .032, luz: () => .7 }); rampa(E, { ancho: .54, y: .180, alto: .20, n: 4 }); matricula(E, .560, E.zr - .010); for (const x of [-.70, -.585, .585, .70]) escape(E, x, .305, E.zr + .010, .048);
      { const G = []; for (let i = 0; i <= 12; i++) { const x = i / 12 * .56, z = -1.70 + .05 * (x / .56) ** 4, y = E.R(-1.60) - .004 - .030 * (x / .56) ** 2; G.push([[x, y - .020, z + .16], [x, y + .010, z + .06], [x, y + .004, z - .20], [x, y - .012, z - .20], [x, y - .075, z + .02]]); } loft(T, 'carbono', G, { cierra: true, tapas: true }); }
    },
  },
  // Berlina de circuito: cuatro puertas, tres volúmenes de regla, aletas ensanchadas en caja y un alerón de lado a lado
  cardon: {
    tapa: { w: .345, y: .440, lado: .600, sale: .012 }, letras: ['CARDON', .660, { paso: .052, alto: .026 }], ojos: [.72, .500, .060, .010],
    ejes: [1.42, -1.38], radio: .360, ancho: .905, bajo: .120, hueco: .040, frente: 2.22, cola: -2.20, nf: 6, nr: 6.5, aleta: .030, hueca: .016, cadera: [.062, .072], canto: .042, aletin: { g: .070, s: .030, k: 'pintura' },
    cintura: [[-2.20, .930], [-1.38, .945], [-.4, .900], [.6, .875], [1.42, .845], [2.22, .720]], techo: [[-1.62, 1.02], [-1.2, 1.215], [-.8, 1.305], [-.2, 1.325], [.10, 1.310], [.36, 1.260]],
    morro: [[0, .05], [.22, .01], [.45, 0], [.70, .020], [1, .09]], zaga: [[0, .10], [.25, .015], [.5, 0], [.8, .010], [1, .035]], corona: [[-2.20, .008], [0, .014], [1.2, .020], [2.22, .012]],
    costado: [[0, .045], [.14, .012], [.46, 0], [.64, .008], [.70, .022], [1, .048]], planta: [[-2.20, .97], [-1.38, 1.01], [0, 1], [1.42, 1.01], [2.22, .97]],
    bulto: (x, z) => z > .9 ? .026 * (1 - Math.min(1, Math.max(0, (abs(x) - .30) / .05))) * Math.min(1, (z - .9) / .25) : 0,
    cabina: { frente: [.96, .16], cola: [-1.60, -1.02], ancho: [.750, .585], nf: 4.6, nr: 5, comba: .020, combaCola: 0, altura: .44, canto: .048, techoNegro: false, lunas: lunas({ para: .04, lat: [[.07, .485], [.515, .885]], luneta: .08, v: [.10, .94], vl: [.10, .90], vt: [.12, .92] }) },
    asiento: -.10,
    detalles(E) {
      const { T, cortar } = E;
      // Cuatro faros redondos tras un cristal corrido y dos riñones altos sin copiar a nadie: aquí, una reja en panel
      for (const [x, r] of [[.760, .066], [.590, .062]]) optica(E, frente((X, Y) => hipo(X - x, Y - .625) - r), { hondo: .050, focos: [[x, .625, r * .60, .030]], guias: [{ P: Array.from({ length: 9 }, (_, i) => [x + Math.cos(3.3 + i / 8 * 2.8) * r * .82, .625 + Math.sin(3.3 + i / 8 * 2.8) * r * .82]), r: .007 }] }); cortar('negro', frente(caja2(0, .625, .845, .078, .012)), { mete: .024 });
      for (let i = -5; i <= 5; i++) T.bloque('carbono', i * .082, .625, E.zf - .040, .010, .130, .02, { r: .003, espejo: false }); T.bloque('cromo', .30, .655, E.zf - .026, .12, .022, .008, { r: .003, espejo: false });
      toma(E, frente(caja2(0, .330, .56, .100, .020)), { mete: .090, marco: .012 }); for (const y of [.285, .330, .375]) E.labio('carbono', 0, .53, y, .010, -.020, .03); toma(E, frente(poli([[.66, .240], [.90, .240], [.92, .440], [.70, .440]])), { mete: .055, marco: .012 }); hoja(E, { hasta: 1.10, y: .135, sale: .085, tirante: .36 });
      for (const x of [.20]) toma(E, arriba(poli([[x, 1.36], [x + .17, 1.30], [x + .17, 1.52], [x, 1.58]])), { mete: .040, marco: .010, sale: .003 }); E.capo(.62, 1.00, 2.08, .05); for (const z of [2.0]) for (const x of [.44]) T.disco('cromo', x, E.alto(x, z) + .006, z, .020, 1, {});
      puerta(E, -.06, .86, .23, .985, .04); puerta(E, -.96, -.10, .23, .985, .05); manilla(E, .08, .800); manilla(E, -.82, .805);
      T.bloque('carbono', E.F.ancho + .010, .145, .02, .17, .022, 1.98, { r: .010 }); T.tubo('cromo', [[.80, .165, .20], [.99, .165, .02], [1.02, .165, -.16]], .036, { espejo: true, N: 14 }); (E.escapes ||= []).push([1.02, .165, -.16], [-1.02, .165, -.16]);
      // Zaga: pilotos en L tumbada, difusor de carreras y alerón alto
      optica(E, detras(E, poli([[.36, .800], [.86, .815], [.86, .600], [.66, .600], [.64, .715], [.36, .715]])), { atras: true, hondo: .036, guias: [{ P: [[.39, .778], [.825, .790], [.825, .630]], r: .009 }, { P: [[.39, .742], [.665, .748], [.690, .630]], r: .006 }] }); E.labio('negro', E.P - .36, E.P, .757, .075, .002, .02);
      cortar('carbono', detras(E, poli([[-.90, .13], [.90, .13], [.78, .420], [-.78, .420]])), { mete: .035, luz: () => .7 }); rampa(E, { ancho: .70, y: .160, alto: .24, fondo: .54, n: 5 }); matricula(E, .520, E.zr - .010);
      alaPro(E, { y: 1.345, z: -2.08, w: .93, c: .31, cab: .13, pie: .42, base: [.935, -1.92], deriva: [.16, .12], dos: { c: .13 } }); jaula(E, { z: -.36 }); T.tubo('negro', [[0, 1.30, -.6], [0, 1.52, -.74]], .004, { N: 6, espejo: false });
    },
  },
  // GT de motor delantero: capó interminable con branquias, cabina echada sobre el eje de atrás, escapes al costado y cola cortada
  hubara: {
    tapa: { w: .64, y: .798, lado: .732, sale: .012 }, emblema: [0, .838, .027], ojos: [.82, .560, .055, .010],
    ejes: [1.58, -1.24], radio: .362, ancho: .975, bajo: .098, frente: 2.46, cola: -1.98, nf: 2.8, nr: 4.4, aleta: .030, hueca: .058, cadera: [.034, .050],
    canto: [[-1.98, .06], [-1.24, .15], [-.4, .08], [.6, .08], [1.58, .17], [2.1, .13], [2.46, .06]],
    cintura: [[-1.98, .890], [-1.6, .945], [-1.24, .955], [-.7, .885], [-.2, .845], [.5, .835], [1.1, .840], [1.58, .835], [2.0, .725], [2.28, .570], [2.46, .430]], techo: [[-1.80, .96], [-1.4, 1.085], [-.95, 1.170], [-.50, 1.198], [-.15, 1.180]],
    morro: [[0, 0], [.25, .005], [.5, .035], [.75, .080], [1, .150]], zaga: [[0, .17], [.28, .04], [.5, .015], [.75, 0], [1, .02]], corona: [[-1.98, .008], [-1.2, .025], [0, .02], [.8, .012], [1.58, -.045], [2.0, .0], [2.46, .010]], valle: [[.13, .55], null],
    costado: [[0, .058], [.12, .012], [.40, 0], [.56, .010], [.74, .034], [1, .076]], nervios: [{ v: [.66, .54], a: .016, sube: .05, baja: .20 }], quilla: .008,
    bulto: (x, z) => z > .2 ? .040 * Math.exp(-((x / .26) ** 6)) * Math.min(1, (z - .2) / .5) * Math.min(1, Math.max(0, (1.78 - z) / .5)) : 0,
    cabina: { frente: [.42, -.32], cola: [-1.78, -.92], ancho: [.725, .520], nf: 3.0, nr: 3.2, comba: .034, combaCola: -.020, altura: .38, canto: .048, techoNegro: false, lunas: lunas({ para: .045, lat: [[.07, .62], [.655, .84]], luneta: .10, v: [.10, .95], vl: [.16, .88], vt: [.24, .92] }) },
    asiento: -.68,
    detalles(E) {
      const { T, cortar } = E;
      // Boca baja y ancha; faros altos y afilados que siguen la aleta, con tres láminas
      toma(E, frente(poli([[-.60, .185], [.60, .185], [.72, .265], [.62, .395], [-.62, .395], [-.72, .265]])), { mete: .10, marco: .014 }); for (const x of [-.36, -.18, 0, .18, .36]) T.bloque('carbono', x, .290, E.punto(abs(x), .29).p[2] - .055, .010, .19, .05, { r: .003, espejo: false }); E.labio('carbono', 0, .62, .290, .010, -.030, .04);
      optica(E, frente(poli([[.700, .560], [.780, .645], [.930, .735], [1.030, .750], [1.010, .680], [.860, .585]]), 1.5), { hondo: .055, focos: [[.790, .612, .030], [.880, .668, .030], [.962, .722, .024]], guias: [{ P: [[.728, .572], [.860, .604], [.985, .692]], r: .007 }] });
      toma(E, frente(poli([[.82, .195], [1.01, .215], [1.03, .455], [.90, .420]])), { mete: .055, marco: .012 }); hoja(E, { hasta: 1.16, y: .115, sale: .075, tirante: .40 }); canard(E, .84, 1.02, .480, .525, .060);
      // Capó: dos salidas largas a los lados de la joroba y branquias sobre las ruedas
      toma(E, arriba(poli([[.34, 1.02], [.52, .96], [.56, 1.40], [.40, 1.50]])), { mete: .045, marco: .012, sale: .003 }); for (const k of [.25, .5, .75]) { const z = 1.0 + k * .46; T.bloque('carbono', .455 + k * .03, E.alto(.46, z) - .012, z, .17, .008, .035, { r: .003, cabeceo: .35 }); }
      cortar('negro', v => v[7] > 1.15 && v[2] > 1.2 ? Math.max(caja(v[0] - .80, v[2] - 1.56, .075, .200, .03), .012 - abs(((v[2] % .066) + .066) % .066 - .033)) : 1, { mete: .03, luz: () => .3 }); E.capo(.62, .50, 2.20, .18);
      toma(E, flanco(E, poli([[.74, .790], [1.10, .740], [1.04, .400], [.92, .370], [.84, .560]])), { mete: .085, marco: .012 }); for (const y of [.52, .62]) T.bloque('carbono', E.F.ancho - .040, y, .95, .018, .012, .20, { r: .004, cabeceo: .14 }); puerta(E, -.74, .38, .24, .97, .07); manilla(E, -.60, .770);
      // Escapes por delante de la rueda trasera
      T.bloque('carbono', E.F.ancho - .02, .115, .06, .18, .022, 2.02, { r: .010 }); for (const z of [-.50, -.62]) T.tubo('cromo', [[.82, .195, z + .24], [.95, .195, z + .08], [1.03, .195, z]], .036, { espejo: true, N: 14 }); (E.escapes ||= []).push([1.03, .195, -.50]);
      // Zaga cortada: una raya de luz fina, panel hueco y labio
      optica(E, detras(E, poli([[-.98, .800], [.98, .800], [.98, .735], [.72, .735], [.68, .765], [-.68, .765], [-.72, .735], [-.98, .735]])), { atras: true, hondo: .030, guias: [{ P: [[0, .783], [.94, .783]], r: .007 }, { P: [[.74, .756], [.94, .756]], r: .007 }] }); toma(E, detras(E, poli([[-.70, .700], [.70, .700], [.62, .480], [-.62, .480]])), { mete: .040, marco: .010 }); matricula(E, .590, E.zr + .020);
      cortar('carbono', detras(E, poli([[-.94, .12], [.94, .12], [.80, .400], [-.80, .400]])), { mete: .035, luz: () => .7 }); rampa(E, { ancho: .74, y: .140, alto: .25, fondo: .56, n: 6 });
      alaPro(E, { y: 1.185, z: -1.90, w: .92, c: .32, cab: .14, pie: .34, base: [.955, -1.74], deriva: [.14, .12], dos: { c: .12 }, flecha: .04 });
    },
  },
  // Hiperdeportivo: burbuja adelantada, contrafuertes volando hasta la cola, costado vaciado y una espina de luz
  garoe: {
    tapa: { w: .52, y: .628, lado: .700, sale: .010 }, 
    ejes: [1.42, -1.34], radio: .364, ancho: .985, bajo: .092, frente: 2.26, cola: -2.10, nf: 2.7, nr: 3.6, aleta: .024, hueca: .115, cadera: [.010, .044],
    canto: [[-2.10, .06], [-1.34, .16], [-.5, .08], [.6, .08], [1.42, .18], [1.9, .12], [2.26, .05]],
    cintura: [[-2.10, .800], [-1.75, .895], [-1.34, .925], [-.8, .860], [-.2, .765], [.5, .735], [1.0, .775], [1.42, .800], [1.8, .690], [2.08, .500], [2.26, .345]], techo: [[-1.95, .84], [-1.4, .985], [-.8, 1.090], [-.2, 1.135], [.25, 1.115], [.6, 1.040]],
    morro: [[0, .03], [.22, 0], [.5, .035], [.75, .090], [1, .170]], zaga: [[0, .24], [.28, .06], [.55, 0], [.8, .02], [1, .08]], corona: [[-2.10, .0], [-1.34, -.035], [-.6, .0], [.6, -.010], [1.0, -.070], [1.42, -.105], [1.75, -.020], [2.0, .0], [2.26, .008]], valle: [[.18, .56], [.30, .55]],
    costado: [[0, .040], [.10, .004], [.42, 0], [.58, .016], [.76, .036], [1, .074]], planta: [[-2.10, .985], [-1.34, 1], [-.2, .955], [1.42, 1], [2.26, .95]], quilla: .004,
    cabina: { frente: [1.36, .42], cola: [-1.96, -.36], ancho: [.690, .455], nf: 2.4, nr: 2.4, comba: .050, combaCola: -.050, altura: .42, hunde: .05, canto: .080, techoNegro: true, lunas: lunas({ para: -.01, lat: [[.07, .46]], luneta: .30, v: [.18, .96], vl: [.24, .90], vt: [.40, .90], r: .07 }) },
    asiento: .10, asientoX: .30,
    detalles(E) {
      const { T, cortar } = E;
      // Faro en Y: una rama sube por la aleta y otra entra hacia el centro
      optica(E, frente(poli([[.600, .430], [.780, .470], [.900, .640], [1.010, .735], [1.030, .660], [.940, .520], [.985, .430], [.930, .395], [.800, .420]]), 1.6), { hondo: .045, focos: [[.800, .447, .022], [.880, .500, .024], [.925, .580, .024]], guias: [{ P: [[.640, .432], [.800, .462], [.885, .565], [.985, .695]], r: .0075 }, { P: [[.900, .480], [.955, .425]], r: .006 }] });
      toma(E, frente(poli([[-.34, .150], [.34, .150], [.26, .300], [-.26, .300]])), { mete: .07, marco: .012 }); toma(E, frente(poli([[.44, .150], [.98, .165], [1.0, .335], [.80, .345], [.56, .290]])), { mete: .085, marco: .014 }); hoja(E, { hasta: 1.16, y: .112, sale: .070, tirante: .36 }); T.bloque('carbono', .70, .245, E.punto(.70, .245).p[2] - .06, .40, .012, .06, { r: .004 });
      // Branquias en la aleta, detrás del eje
      toma(E, arriba((X, Z) => Math.max(caja(X - .76, Z - 1.10, .075, .150, .02), .012 - abs(((Z % .06) + .06) % .06 - .03))), { mete: .030, marco: 0, luz: .3 });
      // Costado hueco con hoja flotante de carbono
      toma(E, flanco(E, poli([[-.30, .700], [-.82, .830], [-.90, .420], [-.66, .230], [-.36, .330]])), { mete: .13, marco: .014 }); toma(E, flanco(E, poli([[.74, .600], [1.02, .660], [1.00, .230], [.80, .230]])), { mete: .09, marco: .010 }); puerta(E, -.26, .70, .22, .90, .10); { const P = [[.250, .62], [.330, -.10], [.560, -.62], [.700, -.90]]; placa(T, 'carbono', P, P.map(([y, z]) => [y - .055, z + .01]), E.F.ancho - .004, .012); }
      T.bloque('carbono', E.F.ancho - .05, .108, .04, .19, .020, 1.90, { r: .009 }); placa(T, 'carbono', [[.120, -.40], [.190, -.72], [.270, -.88]], [[.100, -.40], [.100, -.72], [.105, -.88]], E.F.ancho + .034, .010);
      // Contrafuertes: dos cintas que caen del techo a la aleta de atrás
      { const G = []; for (let i = 0; i <= 14; i++) { const u = i / 14, z = -.52 - u * 1.10, x = .415 + .27 * u ** 1.3, y = E.R(-.52) - .045 + (E.alto(.72, -1.62) + .010 - E.R(-.52) + .045) * (u * u * (3 - 2 * u)), w = .040 + .030 * u; G.push([[x - w, y, z], [x - w * .6, y + .020, z], [x + w * .6, y + .018, z], [x + w, y - .004, z], [x + w * .5, y - .030, z], [x - w * .6, y - .026, z]]); } loft(T, 'pintura', G, { cierra: true, tapas: true }); }
      for (let k = 0; k < 6; k++) { const z = -1.18 - k * .085; T.bloque('carbono', 0, E.R(z) + .004, z, .50 - k * .025, .010, .055, { r: .004, cabeceo: .34 }); }
      // Zaga: espina vertical de luz, dos hojas finas, salida ancha y tres escapes en triángulo
      optica(E, detras(E, poli([[.34, .705], [1.0, .775], [1.0, .725], [.90, .690], [.36, .660]])), { atras: true, hondo: .030, guias: [{ P: [[.38, .685], [.70, .712], [.96, .746]], r: .009 }] }); toma(E, detras(E, poli([[.18, .610], [.92, .640], [.90, .400], [.24, .420]])), { mete: .070, marco: .012 });
      for (const [x, y] of [[-.085, .560], [.085, .560], [0, .455]]) escape(E, x, y, E.zr - .008, .054); cortar('carbono', detras(E, poli([[-.96, .11], [.96, .11], [.80, .370], [-.80, .370]])), { mete: .035, luz: () => .7 }); rampa(E, { ancho: .82, y: .125, alto: .27, fondo: .62, n: 6 }); matricula(E, .715, E.zr - .006, .085);
      alaPro(E, { y: 1.030, z: -1.92, w: .88, c: .30, cab: .12, pie: .46, base: [.840, -1.78], deriva: [.06, .10], flecha: .06 });
    },
  },
  // El coche de Polvo: una cuña partida a cuchillo, morro en flecha, ruedas de atrás carenadas y dos derivas que sostienen el ala
  timanfaya: {
    tapa: { w: .62, y: .730, lado: .745 },
    ejes: [1.54, -1.40], radio: .366, ancho: 1.0, bajo: .080, frente: 2.44, cola: -2.32, nf: 2.3, nr: 6, aleta: .026, hueca: .090, cadera: [.010, .014],
    canto: [[-2.32, .03], [-1.40, .05], [-.4, .035], [.8, .035], [1.54, .07], [2.44, .025]],
    cintura: [[-2.32, .860], [-1.8, .880], [-1.40, .870], [-.6, .790], [.2, .700], [1.0, .735], [1.54, .775], [1.9, .640], [2.2, .455], [2.44, .270]], techo: [[-2.1, .87], [-1.4, .965], [-.7, 1.045], [-.2, 1.075], [.15, 1.060], [.5, .985]],
    morro: [[0, 0], [.3, .012], [.6, .070], [1, .200]], zaga: [[0, .20], [.3, .04], [.55, 0], [1, .02]], corona: [[-2.32, -.02], [-1.4, -.03], [-.4, -.01], [.6, -.02], [1.0, -.07], [1.54, -.090], [1.85, -.015], [2.2, .0], [2.44, 0]], valle: [[.24, .60], [.30, .60]],
    costado: [[0, .010], [.12, 0], [.46, .002], [.54, .040], [.80, .058], [1, .085]], planta: [[-2.32, 1], [-1.40, 1.01], [-.3, .95], [1.54, 1], [2.44, .93]], nervios: [{ v: [.56, .50], a: .026, sube: .02, baja: .10 }], quilla: 0,
    cabina: { frente: [1.52, .36], cola: [-2.10, -.42], ancho: [.640, .400], nf: 2.6, nr: 3.4, comba: .020, combaCola: -.02, altura: .45, hunde: .06, canto: .030, techoNegro: true, lunas: lunas({ para: .0, lat: [[.07, .44]], luneta: null, v: [.16, .96], vl: [.24, .90], r: .035 }) },
    asiento: .06, asientoX: .27,
    detalles(E) {
      const { T, cortar } = E;
      // Mirada: dos rendijas cruzadas bajo el canto, sin faro a la vista
      optica(E, frente(poli([[.420, .345], [.980, .590], [1.010, .515], [.560, .310]]), 1.6), { hondo: .036, focos: [[.690, .410, .020], [.790, .454, .020], [.890, .500, .020]], guias: [{ P: [[.470, .345], [.970, .562]], r: .0075 }] });
      toma(E, frente(poli([[-.98, .110], [.98, .110], [.94, .190], [.50, .225], [.0, .175], [-.50, .225], [-.94, .190]])), { mete: .10, marco: .012 }); hoja(E, { hasta: 1.22, y: .095, sale: .100, tirante: .46 }); canard(E, .88, 1.05, .300, .365, .070); canard(E, .90, 1.05, .210, .260, .060);
      // Capó: chevrón de carbono y salidas en uve
      cortar('carbono', v => v[2] > 1.2 ? Math.max(abs(abs(v[0]) - .10 - (2.40 - v[2]) * .30) - .045, (.70 - v[7]) * .4) : 1, { mete: .004 });
      for (const [z, x] of [[1.50, .80]]) toma(E, arriba((X, Z) => Math.max(caja(X - x, Z - z, .085, .195, .012), .012 - abs(((Z % .066) + .066) % .066 - .033))), { mete: .035, marco: 0, luz: .3 });
      // Costado: corte de cuchillo que abre la toma y falda en sierra
      toma(E, flanco(E, poli([[.86, .590], [1.12, .610], [1.08, .170], [.78, .170]])), { mete: .10, marco: .010 }); toma(E, flanco(E, poli([[-.10, .640], [-.86, .770], [-.92, .520], [-.70, .340]])), { mete: .12, marco: .012 }); puerta(E, -.08, .76, .20, .84, .03); T.bloque('faro', E.F.ancho - .020, .455, .30, .008, .008, .62, { r: .003, cabeceo: -.10 });
      T.bloque('carbono', E.F.ancho - .05, .092, .06, .24, .020, 2.02, { r: .009 }); for (const z of [.40, .05, -.30, -.65]) placa(T, 'carbono', [[.100, z + .16], [.185, z - .12]], [[.092, z + .16], [.092, z - .12]], E.F.ancho + .050, .009);
      // Lomo: láminas en espina y toma doble tras la cabina
      for (let k = 0; k < 7; k++) { const z = -.78 - k * .165; for (const s of [0]) T.bloque('carbono', 0, E.R(z) + .012, z, .60 - k * .030, .012, .110, { r: .003, cabeceo: .26 }); } T.bloque('negro', .26, E.R(-.30) - .010, -.36, .16, .070, .10, { r: .010, luz: .35 });
      // Zaga: una rasgadura de luz en zigzag, hueco completo y difusor de dos pisos
      optica(E, detras(E, poli([[-1.0, .800], [-.30, .740], [0, .775], [.30, .740], [1.0, .800], [1.0, .750], [.30, .692], [0, .727], [-.30, .692], [-1.0, .750]])), { atras: true, hondo: .030, guias: [{ P: [[0, .752], [.30, .716], [.96, .775]], r: .0095 }] }); toma(E, detras(E, poli([[-.90, .660], [.90, .660], [.94, .130], [-.94, .130]])), { mete: .085, marco: .012 });
      T.bloque('carbono', 0, .420, E.zr + .02, 1.70, .018, .14, { r: .006 }); rampa(E, { ancho: .86, y: .100, alto: .30, fondo: .66, n: 7 }); for (const x of [-.40, .40]) { escape(E, x, .535, E.zr + .004, .060); } matricula(E, .545, E.zr - .012, .085);
      // Dos derivas en vela y el ala entre ellas
      placa(T, 'pintura', [[.86, -1.20], [1.00, -1.60], [1.120, -2.05], [1.125, -2.34]], [[.84, -1.20], [.84, -1.60], [.83, -2.05], [.80, -2.30]], .800, .018); T.bloque('ala', 0, 1.085, -2.20, 1.60, .022, .30, { r: .010, cabeceo: -.13 }); T.bloque('ala', 0, 1.140, -2.36, 1.60, .014, .11, { r: .006, cabeceo: -.34 });
    },
  },
  // El premio de los 44 atajos: deportivo de motor central hecho para saltar. Alto de suelo, aletas negras atornilladas, focos en el capó y barra en el techo
  drago: {
    tapa: { w: .60, y: .895, lado: .702, sale: .012 }, letras: ['DRAGO', .800, { paso: .072, alto: .036 }],
    ejes: [1.38, -1.32], radio: .378, ancho: .960, bajo: .195, frente: 2.14, cola: -1.96, nf: 3.8, nr: 5.0, aleta: .030, hueca: .070, cadera: [.026, .046], hueco: .050,
    canto: [[-1.96, .06], [-1.32, .13], [-.5, .06], [.8, .07], [1.38, .13], [1.8, .10], [2.14, .06]], aletin: { g: .062, s: .034, k: 'carbono' },
    cintura: [[-1.96, .935], [-1.32, 1.000], [-.6, .945], [.2, .885], [.9, .868], [1.38, .880], [1.75, .795], [2.14, .625]], techo: [[-1.75, 1.05], [-1.2, 1.175], [-.6, 1.258], [-.05, 1.285], [.40, 1.250]],
    morro: [[0, .13], [.2, .05], [.42, .005], [.55, 0], [.80, .06], [1, .17]], zaga: [[0, .20], [.28, .05], [.52, 0], [.85, .01], [1, .04]], corona: [[-1.96, .0], [-1.3, -.040], [0, .02], [.95, .0], [1.38, -.085], [1.75, -.055], [2.14, .010]], valle: [[.12, .48], [.14, .5]],
    costado: [[0, .050], [.12, .012], [.42, 0], [.60, .004], [.78, .026], [1, .060]], nervios: [{ v: [.82, .60], a: .024, sube: .04, baja: .12 }, { v: [.26, .20], a: .018, sube: .10, baja: .035 }],
    cabina: { frente: [1.18, .22], cola: [-1.64, -.74], ancho: [.745, .535], nf: 3.2, nr: 4.0, comba: .03, combaCola: -.01, altura: .42, hunde: .03, techoNegro: true, lunas: lunas({ para: .05, lat: [[.07, .56]], luneta: .14, v: [.13, .95], vl: [.16, .90], vt: [.16, .92] }) },
    asiento: -.03,
    detalles(E) {
      const { T, cortar } = E;
      // Faros en garra: tres uñas de luz tras un cristal ahumado y un foco en la punta
      optica(E, frente(poli([[.44, .560], [.54, .700], [.96, .790], [1.03, .720], [.98, .600], [.62, .540]])), { hondo: .055, focos: [[.905, .690, .036]], guias: [0, 1, 2].map(k => ({ P: [[.545 + k * .095, .572 + k * .016], [.600 + k * .095, .690 + k * .022]], r: .0095 })) });
      toma(E, frente(poli([[-.56, .330], [.56, .330], [.46, .520], [-.46, .520]])), { mete: .08 }); toma(E, frente(poli([[.66, .320], [.94, .335], [1.00, .530], [.76, .490]])), { mete: .055 }); for (const y of [.385, .450]) E.labio('carbono', 0, .50, y, .014, -.018, .03);
      // Protección de bajos, defensa tubular y ganchos
      { const G = []; for (let i = 0; i <= 6; i++) { const u = i / 6; G.push([0, .5, 1].map(q => [q * .46, .315 - u * .125, E.zf - .010 - u * .17 - q * q * .035])); } loft(T, 'cromo', G, { centro: () => [0, .6, .9], luz: .8 }); }
      T.tubo('negro', [[0, .300, E.zf + .055], [.34, .300, E.zf + .040], [.50, .330, E.zf - .010], [.54, .470, E.zf - .055]], .022, { espejo: true, N: 10 }); T.tubo('negro', [[.24, .300, E.zf + .050], [.24, .530, E.zf - .020]], .018, { espejo: true, N: 10 }); T.tubo('negro', [[0, .530, E.zf - .010], [.24, .530, E.zf - .020], [.54, .470, E.zf - .055]], .018, { espejo: true, N: 10 });
      // Cuatro focos redondos sobre el capó
      for (const x of [.135, .385]) { const z = 1.80, y = E.alto(x, z) + .085; torno(T, 'negro', [x, y, z], [0, .04, -1], [[.084, -.010], [.080, .012], [.050, .066], [.0001, .080]], { N: 24 }); torno(T, 'negro', [x, y, z], [0, -.04, 1], [[.084, .010], [.076, .014]], { N: 24 }); torno(T, 'cromo', [x, y, z], [0, -.04, 1], [[.076, .012], [.060, -.004], [.040, -.010]], { N: 24 }); torno(T, 'faro', [x, y, z], [0, -.04, 1], [[.040, -.010], [.034, .004], [.0001, .012]], { N: 20 }); T.tubo('negro', [[x, y - .06, z - .02], [x, y - .11, z - .02]], .012, { espejo: true, N: 8 }); }
      toma(E, arriba(poli([[.10, 1.30], [.40, 1.36], [.42, 1.50], [.13, 1.46]])), { mete: .040, marco: .010, sale: .003 }); E.capo(.52, 1.02, 1.72, .10);
      cortar('negro', v => v[7] > 1.15 && v[2] > .9 ? Math.max(caja(v[0] - .75, v[2] - 1.34, .08, .18, .03), .014 - abs(((v[2] % .076) + .076) % .076 - .038)) : 1, { mete: .03, luz: () => .3 });
      // Tornillos de los aletines, puerta, toma y faldones de barro
      for (const e of E.zE) for (let i = 0; i < 7; i++) { const g = (.10 + i / 6 * .80) * Math.PI, R = E.paso + .030, z = e + Math.cos(g) * R, y = E.rueda + Math.sin(g) * R, x = E.ladoEn(z, Math.min(y, .80)); torno(T, 'cromo', [x + .038 - (y > .72 ? (y - .72) * .30 : 0), y, z], [1, 0, 0], [[.010, -.006], [.010, .004], [.0001, .006]], { N: 8 }); }
      puerta(E, -.42, .84, .30, 1.02, .06); manilla(E, -.28, .850); toma(E, flanco(E, poli([[-.50, .880], [-.84, .955], [-.90, .640], [-.62, .520]])), { mete: .085, marco: .012 }); for (const y of [.68, .80]) T.bloque('carbono', E.F.ancho - .060, y, -.70, .05, .014, .26, { r: .005 });
      T.tubo('negro', [[E.F.ancho - .06, .225, .80], [E.F.ancho + .030, .225, .66], [E.F.ancho + .030, .225, -.62], [E.F.ancho - .06, .225, -.76]], .026, { espejo: true, N: 10 }); // Faldillas de goma: una lámina fina con nervios, las esquinas redondas y el vuelo que les da el aire
      for (const zF of [.82, -1.86]) { const xF = E.F.ancho - (zF > 0 ? .10 : .155), G = []; for (let i = 0; i <= 14; i++) { const u = i / 14, y = .365 - u * .200, d = y - .165, r = .045, w = .092 - (d < r ? r - Math.sqrt(Math.max(0, r * r - (r - d) ** 2)) : 0), z = zF - u * .016 - u * u * .040 + (u > .1 && u < .82 ? Math.sin(u * 22) * .0035 : 0); G.push(Array.from({ length: 12 }, (_, j) => { const a = j / 12 * 6.283185, c = Math.cos(a), s = Math.sin(a); return [xF + Math.sign(c) * abs(c) ** .35 * w, y, z + s * .006]; })); } loft(T, 'negro', G, { cierra: true, tapas: true, luz: .62 }); }
      // Barra de luz y toma en el techo, persiana sobre el motor
      T.bloque('negro', 0, 1.330, .235, .92, .046, .050, { r: .016 }); T.bloque('faro', 0, 1.330, .262, .86, .026, .008, { r: .004 }); T.bloque('negro', .40, 1.295, .220, .020, .050, .030, { r: .006 });
      { const G = []; for (let i = 0; i <= 10; i++) { const u = i / 10, z = -.10 - u * .62, w = .17 * (1 - .25 * u), h = .100 * (1 - u ** 2.4) + .004; G.push(Array.from({ length: 13 }, (_, j) => { const a = j / 12 * Math.PI, x = Math.cos(a) * w; return [Math.sign(x) * abs(x / w) ** .6 * w, E.R(z) + .008 + Math.sin(a) ** .5 * h, z]; })); } loft(T, 'carbono', G, { espejo: false, centro: i => [0, 0, G[i][0][2]] }); T.bloque('negro', 0, E.R(-.1) + .058, -.104, .30, .072, .012, { r: .024, luz: .3 }); }
      for (let k = 0; k < 5; k++) { const z = -1.02 - k * .125; T.bloque('carbono', 0, E.R(z) + .004, z, .72 - k * .04, .014, .085, { r: .005, cabeceo: .30 }); }
      // Zaga: tres uñas rojas por lado, parrilla entera, protección y dos escapes altos
      optica(E, detras(E, poli([[-.96, .900], [.96, .900], [.94, .700], [-.94, .700]])), { atras: true, hondo: .050, guias: [0, 1, 2].map(k => ({ P: [[.565 + k * .125, .728], [.630 + k * .125, .872]], r: .012 })) });
      toma(E, detras(E, poli([[-.72, .420], [.72, .420], [.82, .660], [-.82, .660]])), { mete: .06 }); cortar('carbono', detras(E, poli([[-.94, .16], [.94, .16], [.78, .395], [-.78, .395]])), { mete: .035, luz: () => .7 }); rampa(E, { ancho: .60, y: .245, alto: .16, n: 4 });
      matricula(E, .585, E.zr - .010); for (const x of [-.125, .125]) escape(E, x, .470, E.zr - .006, .056);
      alaPro(E, { y: 1.270, z: -1.84, w: .86, c: .30, cab: .16, pie: .44, base: [.985, -1.66], deriva: [.12, .11], dos: { c: .13 } }); jaula(E, { z: -.46 });
    },
  },
};

// Siroco RS: cupé corto de montaña, techo de contraste, antinieblas y pilotos de tres barras.
PROPIOS.siroco = {
  ...PROPIOS.pardela, ancho: .914, radio: .331, bajo: .135, aleta: .043, nf: 4.6,
  tapa: { w: .455, y: .350, lado: .632, sale: .013 }, letras: ['SIROCO', .725, { paso: .070, alto: .030 }], ojos: [.70, .455, .060, .011], freno: [1.187, .33, .30],
  cintura: [[-1.98,.91],[-1.24,.975],[-.65,.91],[0,.86],[1.26,.84],[1.72,.780],[2.08,.72]],
  techo: [[-1.86,.94],[-1.53,1.14],[-1,1.255],[-.28,1.283],[.18,1.265],[.42,1.21]],
  cabina: { ...PROPIOS.pardela.cabina, frente: [1,.31], cola: [-1.84,-1.13], ancho: [.76,.61], techoNegro: true },
  detalles(E) {
    const { T } = E;
    toma(E, frente(caja2(0,.35,.495,.116,.024)), { mete:.09, marco:.014 });
    for (const y of [.29,.35,.41]) E.labio('carbono',0,.46,y,.012,-.04,.04);
    optica(E, frente(caja2(.61,.635,.21,.057,.032)), { hondo:.055, focos:[[.704,.63,.036],[.584,.63,.028]], guias:[{ P:[[.422,.656],[.767,.656],[.792,.61]],r:.008 }] });
    optica(E, frente(gota(.694,.35,.091,.091)), { k:'ambar', hondo:.052, focos:[[.694,.35,.058]] });
    E.labio('carbono',0,.98,.158,.036,.038,.115);
    for (let i=0;i<3;i++) toma(E,arriba(caja2(.29,1.08+i*.115,.13,.033,.016)),{ mete:.024, marco:.005 });
    E.capo(.60,1.01,1.92,.1); puerta(E,-.64,.804,.25,.96); manilla(E,-.50,.775);
    T.bloque('negro',.88,.17,.02,.105,.055,1.81,{ r:.018 });
    for (const x of [.53,.655,.78]) optica(E,detras(E,caja2(x,.731,.046,.09,.024)),{ atras:true,hondo:.04,guias:[{ P:[[x,.667],[x,.795]],r:.018 }] });
    toma(E,detras(E,caja2(0,.48,.35,.10,.018)),{ mete:.034,marco:.01 });
    matricula(E,.48,E.zr-.015); escape(E,.68,.247,E.zr-.03,.055);
    T.bloque('carbono',0,1.166,-1.55,1.29,.033,.24,{ espejo:false,r:.015 });
  },
};

// Nácar R: gran turismo de techo bajo, capó de doble canal y difusor de rampa.
PROPIOS.nacar = {
  ...PROPIOS.hubara, ancho: .995, bajo: .09, nf: 3.65, nr: 3.5, radio: .354,
  tapa: { w: .66, y: .800, lado: .680, sale: .014 }, letras: ['NACAR', .632, { paso: .060, alto: .027 }], emblema: [0, .838, .027], ojos: [.76, .420, .070, .011], antena: -.60,
  techo: [[-1.8,.98],[-1.35,1.086],[-.8,1.154],[-.32,1.166],[.02,1.126]],
  cabina: { ...PROPIOS.hubara.cabina, frente:[.72,-.06], cola:[-1.78,-.81], ancho:[.78,.545], techoNegro:true },
  asiento: -.38,
  bulto: (x,z) => -.044 * Math.exp(-(((abs(x)-.355)/.135)**2 + ((z-1.39)/.59)**4)),
  detalles(E) {
    const { T } = E;
    toma(E,frente(caja2(0,.262,.44,.087,.032)),{ mete:.112,marco:.012 });
    toma(E,frente(poli([[.52,.185],[.95,.208],[.895,.462],[.69,.418]])),{ mete:.074,marco:.016 });
    for(const y of [.265,.335]) E.labio('carbono',.655,.864,y,.01,-.025,.07);
    optica(E,frente(poli([[.61,.495],[.78,.616],[1.02,.715],[.97,.608],[.763,.508]]),1.55),{ hondo:.042,focos:[[.788,.56,.026],[.87,.609,.026]],guias:[{ P:[[.654,.51],[.80,.604],[.995,.69]],r:.009 }] });
    hoja(E,{ hasta:1.13,y:.11,sale:.065,tirante:.42 }); E.capo(.63,.78,2.18,.13);
    toma(E,arriba(poli([[.264,1.12],[.456,1.01],[.418,1.445],[.32,1.48]])),{ mete:.045,marco:.009 });
    puerta(E,-.76,.66,.23,.96); manilla(E,-.655,.754);
    toma(E,flanco(E,poli([[.76,.36],[.99,.40],[1.12,.75],[.845,.70]])),{ mete:.07,marco:.012 });
    T.bloque('carbono',.962,.127,.1,.115,.052,1.98,{ r:.018 });
    optica(E,detras(E,caja2(0,.741,.94,.06,.031)),{ atras:true,hondo:.032,guias:[{ P:[[0,.769],[.82,.769],[.891,.714],[.49,.714]],r:.008 }] });
    matricula(E,.515,E.zr-.016);
    E.cortar('carbono',detras(E,poli([[-.60,.08],[.60,.08],[.52,.265],[-.52,.265]])),{ mete:.045,luz:()=>.7 }); rampa(E,{ ancho:.55,y:.105,alto:.165,n:5 });
    for(const x of [.62,.739]) escape(E,x,.273,E.zr-.045,.044);
    alaPro(E,{ y:1.028,z:-1.84,w:.905,c:.205,cab:.09,pie:.48,base:[.888,-1.72],deriva:[.08,.065] });
  },
};

// Con esto se dibujan los demás coches, en modelos2.mjs
export { aleron, arriba, caja2, detras, escape, flanco, frente, gota, lunas, manilla, matricula, puerta };
