// Dibujo de las carrocerías propias. Metros; z hacia delante, y hacia arriba. Las medidas de contorno (a) parten del centro del morro.
import { caja, poli } from './carrocero.mjs';
const hipo = Math.hypot, abs = Math.abs;
// Lunas habituales: parabrisas, laterales (partidas por montantes) y luneta
const lunas = ({ para = .05, lat = [[.07, .5], [.53, -.07]], luneta = .08, v = [.10, .94], vl = v, vt = v, r = .05 }) => ({ aF, aT, fin }) => {
  const L = aT - aF, q = k => k < 0 ? aT + k : k <= 0.069 ? aF + k : aF + L * k;
  return [[-(aF - para), aF - para, v[0], v[1], r], ...lat.map(([a, b]) => [a === .07 ? aF + .07 : q(a), q(b), vl[0], vl[1], r]), ...(luneta === null ? [] : [[aT + luneta, 2 * fin - aT - luneta, vt[0], vt[1], r]])];
};
// Puerta como línea fina sobre el costado y manilla
const puerta = (E, z0, z1, y0, y1, r = .06) => { const f = v => v[7] <= 1.02 && v[0] > E.F.ancho * .6 ? caja(v[2] - (z0 + z1) / 2, v[1] - (y0 + y1) / 2, (z1 - z0) / 2, (y1 - y0) / 2, r) : 1; E.cortar('pintura', f, { junta: .0095 }); };
const manilla = (E, z, y) => { let x = 0; for (const c of ['pintura']) { const p = E.T.c[c].p; for (let i = 0; i < p.length; i += 3) if (abs(p[i + 2] - z) < .06 && abs(p[i + 1] - y) < .05) x = Math.max(x, p[i]); } E.T.bloque('negro', x + .004, y, z, .022, .026, .17, { r: .010 }); };
const matricula = (E, y, z, alto = .115) => { const d = E.T.de('placa'); for (const [x, q] of [[.26, -1], [-.26, -1], [-.26, 1], [.26, 1]]) { d.p.push(x, y + q * alto / 2, z); d.n.push(0, 0, -1); d.o.push(1); } d.i.push(0, 1, 2, 0, 2, 3); E.T.bloque('negro', 0, y, z + .012, .55, alto + .02, .018, { r: .005 }); E.zPlaca = z; };
const escape = (E, x, y, z, r = .042) => { E.T.tubo('cromo', [[x, y, z + .16], [x, y, z]], r, { N: 18 }); E.T.disco('negro', x, y, z + .010, r * .92, -1, { luz: .2, espejo: false }); (E.escapes ||= []).push([+x.toFixed(3), y, +z.toFixed(3)]); };
const trasera = (E, a, y) => E.en(E.P - a, y);

// Alerón: plano, derivas y dos pies. Va en su propia clase para poder cambiarlo en el garaje
const aleron = (E, { y, z, w = 1.6, c = .28, cab = -.12, pie = .45, base, deriva = .16, k = 'ala', gurney = true }) => { const { T } = E; T.bloque(k, 0, y, z, w, .024, c, { r: .011, cabeceo: cab }); if (gurney) T.bloque(k, 0, y + .024 - Math.sin(cab) * c * .5, z - c * .48, w, .035, .010, { r: .004 }); T.bloque(k, w / 2 + .006, y - .01, z, .014, deriva, c * 1.2, { r: .006 }); const h = y - base; T.bloque(k, pie, base + h / 2, z + .05, .022, h + .03, .13, { r: .008, cabeceo: .10 }); };
const difusor = (E, { ancho = .62, y = .235, alto = .11, fondo = .30, n = 4 } = {}) => { for (let i = 0; i < n; i++) E.T.bloque('carbono', ancho * (i + .5) / n, y, E.zr + fondo * .8, .012, alto, fondo, { r: .004 }); };
const alerilla = (E, z, y, L = .20, sube = .30) => E.T.bloque('carbono', E.ladoEn(z, y) - .030, y, z, .15, .012, L, { r: .005, cabeceo: sube });

export const PROPIOS = {
  // Motor central: cuña con dos alas de luz, aletas por encima del capó y gran toma tras la puerta
  guirre: {
    ejes: [1.36, -1.28], radio: .352, ancho: .965, bajo: .112, frente: 2.18, cola: -2.02, nf: 3.4, nr: 4.4, aleta: .050, hueca: .055, canto: .038,
    cintura: [[-2.02, .855], [-1.35, .925], [-.6, .885], [.2, .80], [.9, .775], [1.36, .775], [1.8, .655], [2.18, .475]], techo: [[-1.75, .93], [-1.2, 1.015], [-.6, 1.105], [-.1, 1.142], [.3, 1.12]],
    morro: [[0, .02], [.2, 0], [.5, .05], [.8, .16], [1, .32]], zaga: [[0, .20], [.28, .03], [.55, 0], [.85, .02], [1, .06]], corona: [[-2.02, -.005], [-1.3, -.015], [0, .02], [1.0, -.035], [1.4, -.055], [2.18, .015]],
    costado: [[0, .040], [.12, .008], [.40, 0], [.58, .010], [.76, .040], [1, .085]],
    bulto: (x, z) => z > .8 ? .030 * Math.exp(-((x / (.10 + .10 * Math.max(0, 2.1 - z))) ** 2)) : 0,
    cabina: { frente: [1.16, .20], cola: [-1.72, -.62], ancho: [.750, .505], nf: 3, nr: 3.4, comba: .03, combaCola: -.02, altura: .36, hunde: .04, techoNegro: true, lunas: lunas({ para: .05, lat: [[.07, .60]], luneta: .15, v: [.16, .95], vl: [.20, .90], vt: [.16, .92] }) },
    asiento: .02,
    detalles(E) {
      const { T, cortar } = E;
      // Alas de luz: una pluma larga y dos cortas debajo
      const pl = [poli([[.40, .455], [.98, .610], [1.02, .588], [.46, .428]]), poli([[.60, .455], [.96, .550], [.99, .530], [.65, .432]]), poli([[.76, .448], [.94, .494], [.97, .475], [.80, .428]])], hu = poli([[.34, .455], [1.04, .635], [1.06, .455], [.44, .395]]);
      cortar('faro', v => v[7] <= 1.2 ? Math.min(...pl.map(f => f(v[6], v[1]))) : 1, { mete: .005 }); cortar('negro', v => v[7] <= 1.2 ? hu(v[6], v[1]) : 1, { mete: .012 });
      for (const s of [-1, 1]) cortar('negro', v => v[7] <= 1 ? poli([[s * .10, .175], [s * .62, .165], [s * .74, .345], [s * .22, .30]])(v[6], v[1]) : 1, { mete: .05, luz: () => .4 }); cortar('negro', v => v[7] <= 1 ? poli([[.80, .17], [.98, .18], [1.02, .37], [.90, .35]])(v[6], v[1]) : 1, { mete: .035, luz: () => .4 });
      E.labio('carbono', 0, 1.06, .140, .020, .055, .14); E.capo(.56, 1.06, 1.88, .10); { const f = poli([[-.01, 1.62], [.06, 1.80], [.11, 2.06], [.17, 2.30], [-.01, 2.30]]); cortar('carbono', v => v[2] > 1.4 ? Math.max(f(v[0], v[2]), (.52 - v[7]) * .4) : 1, { mete: .004 }); } E.labio('carbono', .10, .70, .250, .012, -.012, .03); alerilla(E, 1.93, .34); alerilla(E, 1.86, .43, .18);
      // Rejillas del capó y sobre la rueda
      cortar('negro', v => v[7] > 1.9 && v[2] > 1 ? poli([[.14, 1.30], [.42, 1.46], [.46, 1.70], [.17, 1.52]])(v[0], v[2]) : 1, { mete: .035, luz: () => .4 });
      // Gran toma lateral y puerta
      puerta(E, -.40, .82, .22, .92); cortar('negro', v => v[7] <= 1 && v[0] > .5 ? poli([[-.46, .74], [-.80, .80], [-.84, .44], [-.62, .36]])(v[2], v[1]) : 1, { mete: .07, luz: () => .35 }); T.bloque('carbono', E.F.ancho - .05, .57, -.66, .05, .016, .30, { r: .006 });
      T.bloque('carbono', E.F.ancho - .045, .125, .03, .13, .020, 1.75, { r: .009 }); T.bloque('carbono', E.F.ancho + .012, .150, -.62, .014, .07, .34, { r: .005 });
      // Zaga: alas rojas, parrilla de lado a lado y tres salidas
      const al = [poli([[.10, .625], [.92, .775], [.94, .752], [.16, .602]]), poli([[.46, .635], [.90, .715], [.92, .695], [.50, .614]])], ho = poli([[-.92, .80], [.92, .80], [.88, .56], [-.88, .56]]);
      cortar('piloto', v => v[7] <= 1.05 ? Math.min(...al.map(f => f(E.atras(v), v[1]))) : 1, { mete: .004 }); cortar('negro', v => v[7] <= 1.05 ? ho(E.atras(v), v[1]) : 1, { mete: .022, luz: () => .6 });
      cortar('negro', v => v[7] <= 1 ? poli([[-.90, .15], [.90, .15], [.70, .40], [-.70, .40]])(E.atras(v), v[1]) : 1, { mete: .04, luz: () => .4 }); E.labio('carbono', E.P - .98, E.P, .150, .020, .020, .18); difusor(E, { ancho: .66, y: .225, alto: .13, n: 4 });
      matricula(E, .478, E.zr - .008); for (const x of [-.13, 0, .13]) escape(E, x, .350 + (x ? 0 : .0), E.zr + .010, .048);
      for (let k = 0; k < 4; k++) T.bloque('carbono', 0, .985 - k * .032, -1.10 - k * .18, .74 - k * .04, .014, .13, { r: .005, cabeceo: .10 });
      aleron(E, { y: 1.115, z: -1.93, w: 1.72, c: .27, pie: .50, base: .86 });
    },
  },
  // Cupé de motor delantero: hombros altos, capó con toma y zaga ancha
  malpais: {
    ejes: [1.47, -1.33], radio: .372, ancho: .985, bajo: .130, frente: 2.34, cola: -2.20, nf: 4.6, nr: 5, aleta: .045, hueca: .045, canto: .060, aletin: { g: .055, s: .022, k: 'carbono' },
    cintura: [[-2.20, .925], [-1.5, .965], [-.7, .925], [.3, .905], [1.3, .885], [1.9, .845], [2.34, .735]], techo: [[-1.80, 1.02], [-1.2, 1.165], [-.5, 1.262], [0, 1.272], [.35, 1.245]],
    morro: [[0, .09], [.2, .02], [.5, .01], [.78, 0], [1, .07]], zaga: [[0, .16], [.3, .03], [.6, .01], [.85, 0], [1, .05]], corona: [[-2.2, .005], [-1.3, .01], [0, .02], [1.4, .035], [2.34, .012]],
    costado: [[0, .050], [.12, .012], [.40, 0], [.56, .004], [.66, .026], [.82, .040], [1, .075]],
    bulto: (x, z) => z > .7 ? .038 * (1 - Math.min(1, Math.max(0, (abs(x) - .34) / .09))) * Math.min(1, (z - .7) / .3) * Math.min(1, Math.max(0, (2.25 - z) / .5)) : 0,
    cabina: { frente: [.80, .16], cola: [-1.82, -.92], ancho: [.780, .575], nf: 3.8, nr: 4, comba: .02, combaCola: .0, altura: .37, techoNegro: false, lunas: lunas({ para: .04, lat: [[.07, .62]], luneta: .16, v: [.10, .95], vl: [.16, .90], vt: [.12, .92] }) },
    asiento: -.32,
    detalles(E) {
      const { T, cortar } = E;
      // Frente partido: visera oscura con grietas de luz que bajan hacia la esquina
      const gr = [poli([[.52, .735], [.98, .735], [1.02, .705], [.60, .705]]), poli([[.60, .705], [.69, .705], [.80, .600], [.74, .600]]), poli([[.86, .640], [1.03, .640], [1.05, .612], [.89, .612]])];
      cortar('faro', v => v[7] <= 1.05 ? Math.min(...gr.map(f => f(v[6], v[1]))) : 1, { mete: .006 }); cortar('negro', v => v[7] <= 1.05 ? poli([[-1.06, .765], [1.06, .765], [1.10, .585], [.60, .555], [-.60, .555], [-1.10, .585]])(v[6], v[1]) : 1, { mete: .024, luz: () => .6 });
      for (let k = 0; k < 7; k++) { const x = -.42 + k * .14; T.bloque('carbono', x, .655, E.zf - .028, .016, .15, .03, { r: .005, espejo: false }); }
      cortar('negro', v => v[7] <= 1 ? poli([[-.72, .20], [.72, .20], [.60, .44], [-.60, .44]])(v[6], v[1]) : 1, { mete: .05, luz: () => .4 }); for (const y of [.26, .32, .38]) E.labio('carbono', 0, .62, y, .014, -.014, .03); cortar('negro', v => v[7] <= 1 ? caja(v[6] - .92, v[1] - .33, .075, .10, .03) : 1, { mete: .035, luz: () => .4 });
      E.labio('carbono', 0, 1.02, .160, .024, .060, .14); E.capo(.70, .92, 2.10, .10); alerilla(E, 2.10, .30, .2);
      // Toma del capó, abierta hacia delante, y dos rejillas
      T.bloque('pintura', 0, .985, 1.30, .50, .11, .62, { r: .045, cabeceo: .05 }); T.bloque('negro', 0, .985, 1.605, .42, .062, .03, { r: .012, luz: .35 }); T.bloque('carbono', 0, .985, 1.612, .012, .062, .03, { r: .004 });
      cortar('negro', v => v[7] > 2 && v[2] > .9 ? Math.max(caja(v[0] - .50, v[2] - 1.42, .075, .17, .02), .012 - abs(((v[2] % .07) + .07) % .07 - .035)) : 1, { mete: .02, luz: () => .4 });
      puerta(E, -.62, .74, .25, .965); manilla(E, -.46, .80); cortar('negro', v => v[7] <= 1 && v[0] > .5 ? poli([[.92, .70], [1.00, .70], [.98, .44], [.86, .44]])(v[2], v[1]) : 1, { mete: .03, luz: () => .4 });
      T.bloque('carbono', E.F.ancho - .04, .145, .07, .13, .024, 1.92, { r: .010 }); for (const s of [.34, .48]) T.tubo('cromo', [[E.F.ancho - .06, .205, -s - .1], [E.F.ancho + .015, .205, -s - .16]], .036, { espejo: true, N: 14 });
      // Zaga: la misma grieta, en rojo
      const es = [poli([[.90, .815], [.90, .790], [.66, .790], [.58, .735], [.46, .735], [.40, .690], [.36, .705], [.44, .760], [.56, .760], [.64, .815]]), poli([[.90, .765], [.90, .742], [.76, .742], [.72, .765]])]; cortar('piloto', v => v[7] <= 1.05 ? Math.min(...es.map(f => f(E.atras(v), v[1]))) : 1, { mete: .005 }); cortar('negro', v => v[7] <= 1.05 ? poli([[-.93, .845], [.93, .845], [.93, .735], [.36, .660], [-.36, .660], [-.93, .735]])(E.atras(v), v[1]) : 1, { mete: .018 });
      cortar('negro', v => v[7] <= 1 ? poli([[-.90, .19], [.90, .19], [.72, .43], [-.72, .43]])(E.atras(v), v[1]) : 1, { mete: .03, luz: () => .4 }); E.labio('carbono', E.P - 1.0, E.P, .185, .022, .015, .16); difusor(E, { ancho: .56, y: .26, alto: .12, n: 3 });
      matricula(E, .565, E.zr - .010); for (const x of [-.60, -.46, .46, .60]) escape(E, x, .315, E.zr + .055, .050); E.labio('carbono', E.P - .92, E.P, .905, .018, .055, .06);
    },
  },
  // Prototipo de resistencia: burbuja central, aletas altas, aleta dorsal y alerón colgado
  alisio: {
    ejes: [1.52, -1.42], radio: .352, ancho: .985, bajo: .080, frente: 2.56, cola: -2.34, nf: 3.6, nr: 6, aleta: .030, hueca: .085, canto: .070,
    cintura: [[-2.34, .80], [-1.9, .845], [-1.42, .855], [-.7, .72], [.1, .60], [.8, .665], [1.52, .805], [1.95, .640], [2.3, .425], [2.56, .255]], techo: [[-2.0, .80], [-1.3, .93], [-.6, 1.025], [-.1, 1.055], [.4, 1.02]],
    morro: [[0, 0], [.3, .03], [.6, .14], [1, .40]], zaga: [[0, .16], [.3, .03], [.6, 0], [1, .02]], corona: [[-2.34, -.06], [-1.42, -.10], [-.4, .0], [.6, -.02], [1.52, -.30], [2.0, -.20], [2.3, -.07], [2.56, .0]],
    costado: [[0, .010], [.10, 0], [.5, .004], [.75, .030], [1, .070]], planta: [[-2.34, .985], [-1.42, 1], [-.2, .95], [1.52, 1], [2.56, .97]],
    cabina: { frente: [1.18, .32], cola: [-2.0, -.55], ancho: [.560, .355], nf: 2.6, nr: 2.6, comba: .035, combaCola: -.03, altura: .50, hunde: .15, canto: .08, techoNegro: false, lunas: lunas({ para: -.02, lat: [[.07, .42]], luneta: null, v: [.34, .96], vl: [.42, .90], r: .06 }) },
    asiento: .10, asientoX: .22, retrovisor: false,
    detalles(E) {
      const { T, cortar } = E;
      // Persiana de luz en cada aleta
      const lam = [0, 1, 2, 3].map(k => poli([[.80 + k * .012, .430 + k * .050], [1.05, .455 + k * .050], [1.05, .437 + k * .050], [.80 + k * .012, .408 + k * .050]])); cortar('faro', v => v[7] <= 1.4 ? Math.min(...lam.map(f => f(v[6], v[1]))) : 1, { mete: .006 }); cortar('negro', v => v[7] <= 1.4 ? poli([[.74, .375], [1.09, .400], [1.09, .645], [.82, .630]])(v[6], v[1]) : 1, { mete: .014 });
      cortar('negro', v => v[7] <= 1 ? Math.min(...[-1, 1].map(s => poli([[s * .16, .115], [s * .78, .115], [s * .72, .200], [s * .22, .215]])(v[6], v[1]))) : 1, { mete: .06, luz: () => .35 }); E.labio('carbono', 0, 1.16, .105, .020, .075, .18); alerilla(E, 2.20, .25, .24, .30); alerilla(E, 2.08, .35, .22, .34); { const f = poli([[-.01, 1.20], [.34, 1.26], [.20, 2.0], [.15, 2.70], [-.01, 2.70]]); cortar('carbono', v => v[2] > 1.0 ? Math.max(f(v[0], v[2]), (.62 - v[7]) * .4) : 1, { mete: .004 }); }
      // Branquias sobre las ruedas
      for (const [z, x] of [[1.42, .74], [-1.44, .76]]) cortar('negro', v => v[7] > 1.2 ? Math.max(caja(v[0] - x, v[2] - z, .115, .20, .03), .014 - abs(((v[2] % .08) + .08) % .08 - .04)) : 1, { mete: .03, luz: () => .3 });
      cortar('negro', v => v[7] <= 1.0 && v[0] > .4 ? poli([[.86, .56], [1.03, .60], [1.00, .16], [.78, .16]])(v[2], v[1]) : 1, { mete: .06, luz: () => .35 }); cortar('negro', v => v[7] <= 1.0 && v[0] > .4 ? poli([[-.52, .58], [-.88, .66], [-.92, .30], [-.66, .24]])(v[2], v[1]) : 1, { mete: .07, luz: () => .35 });
      T.bloque('carbono', E.F.ancho - .06, .092, .05, .20, .020, 1.95, { r: .009 });
      // Toma del techo, aleta dorsal y espejos en pértiga
      T.bloque('carbono', 0, 1.085, -.12, .26, .09, .34, { r: .035 }); T.bloque('negro', 0, 1.088, .046, .20, .055, .02, { r: .012, luz: .3 }); { const n = 14, M = { V: [], I: [] }; for (const s of [1, -1]) { const b = M.V.length; for (let i = 0; i <= n; i++) { const z = -.30 - i / n * 1.62, a = .66, c = 1.05 - .05 * i / n + .06 * Math.sin(Math.min(1, i / n * 1.6) * Math.PI / 2); M.V.push([s * .008, a, z, s, 0, 0, 0, 0], [s * .008, c, z, s, 0, 0, 0, 0]); if (i) { const k = b + i * 2; M.I.push(...(s > 0 ? [[k - 2, k + 1, k - 1], [k - 2, k, k + 1]] : [[k - 2, k - 1, k + 1], [k - 2, k + 1, k]])); } } } T.malla('pintura', M, { espejo: false });  }
      T.tubo('negro', [[.50, .74, .72], [.74, .93, .78]], .012, { espejo: true, N: 8 }); T.bloque('carbono', .78, .955, .78, .17, .085, .09, { r: .035 }); T.bloque('cromo', .78, .955, .732, .135, .060, .010, { r: .005 });
      // Zaga abierta con dos trazos verticales y difusor alto
      cortar('piloto', v => v[7] <= 1.05 ? Math.min(poli([[.80, .75], [.845, .75], [.845, .43], [.80, .48]])(E.atras(v), v[1]), poli([[.62, .75], [.80, .75], [.80, .722], [.64, .722]])(E.atras(v), v[1])) : 1, { mete: .004 }); cortar('negro', v => v[7] <= 1.02 ? poli([[-.92, .775], [.92, .775], [.90, .10], [-.90, .10]])(E.atras(v), v[1]) : 1, { mete: .05, luz: () => .5 });
      T.bloque('carbono', 0, .50, E.zr + .02, 1.46, .020, .10, { r: .007 }); E.labio('carbono', E.P - 1.0, E.P, .110, .018, .010, .26); difusor(E, { ancho: .80, y: .24, alto: .27, fondo: .46, n: 5 }); T.bloque('piloto', 0, .615, E.zr - .004, .10, .045, .014, { r: .006 });
      matricula(E, .565, E.zr - .022, .085); for (const x of [-.24, .24]) escape(E, x, .405, E.zr + .004, .056);
      aleron(E, { y: 1.02, z: -2.20, w: 1.84, c: .32, cab: -.14, pie: .30, base: .72, deriva: .20 });
    },
  },
  // Descapotable biplaza: parabrisas bajo, dos jorobas tras los asientos y ópticas de boca de túnel
  jameo: {
    ejes: [1.30, -1.26], radio: .345, ancho: .950, bajo: .118, frente: 2.08, cola: -1.92, nf: 3.2, nr: 3.8, aleta: .052, hueca: .045, canto: .058, aletin: { g: .045, s: .016, k: 'pintura' },
    cintura: [[-1.92, .84], [-1.26, .905], [-.6, .865], [.2, .815], [.8, .785], [1.3, .785], [1.75, .70], [2.08, .555]], techo: [[-1, 1.09], [.1, 1.105], [.4, 1.09]],
    morro: [[0, .04], [.25, 0], [.5, .015], [.8, .10], [1, .26]], zaga: [[0, .16], [.3, .02], [.55, 0], [.85, .03], [1, .10]], corona: [[-1.92, .0], [-1.2, -.01], [0, .02], [1.1, .0], [1.4, -.02], [2.08, .012]],
    costado: [[0, .045], [.12, .010], [.42, 0], [.60, .008], [.78, .034], [1, .080]],
    bulto: (x, z) => { const q = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); }; return z < 0 ? .150 * Math.exp(-(((abs(x) - .36) / .165) ** 2)) * q(-.58, -.76, z) * q(-1.86, -.95, z) : z > .8 ? .016 * Math.exp(-(((abs(x) - .34) / .10) ** 2)) : 0; },
    cabina: { abierta: true, frente: [.90, .34], cola: [-.70, -.62], ancho: [.755, .640], nf: 3.2, nr: 6, comba: .02, altura: .30, canto: .035, lunas: lunas({ para: .035, lat: [], luneta: null, v: [.14, .90] }) },
    asiento: -.12, retrovisor: true,
    detalles(E) {
      const { T, cortar } = E;
      // Boca de túnel: aro de luz con el fondo negro y una ranura que lo cruza
      const an = (a, y) => hipo(a - .80, y - .575), aro = (a, y) => abs(an(a, y) - .068) - .013; cortar('faro', v => v[7] <= 1.3 ? Math.min(aro(v[6], v[1]), caja(v[6] - .80, v[1] - .575, .040, .010, .006)) : 1, { mete: .005 }); cortar('negro', v => v[7] <= 1.3 ? Math.min(an(v[6], v[1]) - .092, caja(v[6] - .92, v[1] - .600, .11, .030, .02)) : 1, { mete: .012 });
      cortar('negro', v => v[7] <= 1 ? poli([[-.46, .185], [.46, .185], [.56, .375], [-.56, .375]])(v[6], v[1]) : 1, { mete: .045, luz: () => .4 }); for (const y of [.235, .285, .335]) E.labio('cromo', 0, .47, y, .008, -.012, .03); cortar('negro', v => v[7] <= 1 ? poli([[.68, .20], [.90, .21], [.88, .36], [.72, .34]])(v[6], v[1]) : 1, { mete: .035, luz: () => .4 });
      E.labio('carbono', 0, .96, .148, .020, .045, .12); E.capo(.58, 1.02, 1.82, .16); alerilla(E, 1.84, .33, .18); puerta(E, -.46, .74, .23, .90); manilla(E, -.32, .73);
      cortar('negro', v => v[7] <= 1 && v[0] > .5 ? poli([[-.56, .66], [-.78, .72], [-.82, .46], [-.66, .40]])(v[2], v[1]) : 1, { mete: .045, luz: () => .35 }); T.bloque('carbono', E.F.ancho - .045, .130, .02, .12, .020, 1.62, { r: .009 });
      // Arcos de seguridad y cubierta entre jorobas
      for (const s of [-1, 1]) { const P = []; for (let i = 0; i <= 12; i++) { const g = i / 12 * Math.PI; P.push([s * .36 + Math.cos(g) * .165, .86 + Math.sin(g) * .245, -.66]); } T.tubo('cromo', P, .019, { N: 10, eje: [0, 0, 1] }); }
      // Zaga: un aro por lado y un trazo fino entre ambos
      const at = (a, y) => hipo(a - .70, y - .690); cortar('piloto', v => v[7] <= 1.2 ? Math.min(abs(at(E.atras(v), v[1]) - .062) - .014, caja(E.atras(v) - .30, v[1] - .690, .28, .006, .004)) : 1, { mete: .004 }); cortar('negro', v => v[7] <= 1.2 ? Math.min(at(E.atras(v), v[1]) - .090, caja(E.atras(v), v[1] - .690, .64, .022, .015)) : 1, { mete: .014 });
      cortar('negro', v => v[7] <= 1 ? poli([[-.80, .17], [.80, .17], [.62, .40], [-.62, .40]])(E.atras(v), v[1]) : 1, { mete: .03, luz: () => .4 }); E.labio('carbono', E.P - .92, E.P, .165, .020, .015, .15); difusor(E, { ancho: .54, y: .235, alto: .11, n: 3 }); matricula(E, .515, E.zr - .008); for (const x of [-.065, .065]) escape(E, x, .325, E.zr + .010, .050);
      T.bloque('carbono', 0, .915, E.zr + .13, 1.34, .016, .15, { r: .006, cabeceo: -.24 });
    },
  },
  // Cupé veterano, el primero que se conduce: cuña de aristas vivas, cristal grande, paragolpes de goma y ruedas pequeñas
  cernicalo: {
    ejes: [1.24, -1.20], radio: .312, ancho: .835, bajo: .165, hueco: .046, frente: 2.02, cola: -1.90, nf: 6.5, nr: 7, aleta: .022, hueca: .010, canto: .036,
    cintura: [[-1.90, .875], [-1.2, .885], [-.3, .855], [.6, .825], [1.24, .775], [2.02, .635]], techo: [[-1.75, .97], [-1.1, 1.14], [-.45, 1.245], [.0, 1.262], [.35, 1.235]],
    morro: [[0, .085], [.22, .02], [.42, 0], [.62, .012], [1, .10]], zaga: [[0, .11], [.22, .015], [.45, 0], [.7, .012], [1, .05]], corona: [[-1.9, .008], [0, .014], [1.2, .022], [2.02, .010]],
    costado: [[0, .045], [.14, .014], [.48, 0], [.66, .010], [.70, .024], [1, .048]], planta: [[-1.90, 1.0], [-1.2, 1.01], [0, 1], [1.24, 1.01], [2.02, 1.0]],
    bulto: (x, z) => z > .95 ? .020 * (1 - Math.min(1, Math.max(0, (abs(x) - .24) / .035))) : 0,
    cabina: { frente: [.96, .24], cola: [-1.74, -.78], ancho: [.735, .560], nf: 5, nr: 5.5, comba: .015, combaCola: -.01, altura: .42, canto: .040, techoNegro: false, lunas: lunas({ para: .035, lat: [[.07, .56], [.595, -.08]], luneta: .07, v: [.10, .94], vl: [.10, .90], vt: [.08, .92] }) },
    asiento: -.05,
    detalles(E) {
      const { T, cortar } = E;
      // Dos faros cuadrados por lado en una franja negra con lamas
      for (const c of [.475, .635]) cortar('faro', v => v[7] <= 1.02 ? caja(v[6] - c, v[1] - .535, .066, .046, .010) : 1, { mete: .010 }); cortar('ambar', v => v[7] <= 1.02 ? caja(v[6] - .775, v[1] - .535, .040, .044, .008) : 1, { mete: .008 }); cortar('negro', v => v[7] <= 1.02 ? caja(v[6], v[1] - .535, .835, .064, .010) : 1, { mete: .020 });
      for (const y of [.510, .535, .560]) E.labio('carbono', 0, .385, y, .008, -.010, .02); E.labio('negro', 0, 1.02, .395, .105, .052, .04); E.labio('ambar', .60, .76, .395, .034, .056, .03); E.labio('negro', 0, .98, .215, .050, .030, .12);
      cortar('negro', v => v[7] <= 1 ? caja(v[6], v[1] - .285, .46, .036, .010) : 1, { mete: .025, luz: () => .4 }); E.capo(.60, 1.02, 1.90, .04); cortar('negro', v => v[7] > 1.9 && v[2] > 1 ? caja(v[0] - .13, v[2] - 1.42, .055, .11, .008) : 1, { mete: .014, luz: () => .5 });
      // Costado: puerta larga, moldura de goma y toma tras la ventanilla
      puerta(E, -.36, .84, .26, .855, .03); manilla(E, -.22, .70); for (const z of [-.55, .05, .55]) T.bloque('negro', E.F.ancho - .002, .455, z * .82, .026, .046, .52, { r: .008 }); T.bloque('negro', E.F.ancho - .035, .190, .02, .07, .050, 1.72, { r: .012 });
      // Zaga: pilotos rectos partidos por la matrícula, labio de goma y un solo escape
      for (const [c, w] of [[.40, .062], [.545, .062], [.685, .058]]) cortar('piloto', v => v[7] <= 1.02 ? caja(E.atras(v) - c, v[1] - .665, w, .062, .008) : 1, { mete: .006 }); cortar('negro', v => v[7] <= 1.02 ? caja(E.atras(v), v[1] - .665, .775, .084, .012) : 1, { mete: .014 });
      matricula(E, .665, E.zr + .002); E.labio('negro', E.P - .98, E.P, .415, .110, .050, .04); escape(E, .46, .235, E.zr + .02, .030); T.bloque('negro', 0, .893, E.zr + .10, 1.34, .034, .16, { r: .012, cabeceo: -.20 });
    },
  },
  // Deportivo de cuatro ruedas motrices: cabina adelantada, hombros enormes y una quilla que baja por el techo
  tabaiba: {
    ejes: [1.34, -1.30], radio: .356, ancho: .975, bajo: .118, frente: 2.12, cola: -2.04, nf: 4.2, nr: 5, aleta: .062, hueca: .060, canto: .044,
    cintura: [[-2.04, .900], [-1.3, .955], [-.7, .905], [.1, .825], [.85, .790], [1.34, .800], [1.8, .690], [2.12, .540]], techo: [[-1.85, .985], [-1.2, 1.085], [-.5, 1.185], [.05, 1.212], [.42, 1.185]],
    morro: [[0, .03], [.2, 0], [.48, .035], [.78, .12], [1, .26]], zaga: [[0, .22], [.28, .04], [.52, 0], [.82, .015], [1, .05]], corona: [[-2.04, .0], [-1.3, -.012], [0, .02], [1.0, -.020], [1.4, -.035], [2.12, .012]],
    costado: [[0, .045], [.12, .008], [.40, 0], [.56, .012], [.74, .042], [1, .078]],
    bulto: (x, z) => z > .8 ? .034 * Math.exp(-(((abs(x) - .30) / .085) ** 2)) : 0,
    cabina: { frente: [1.24, .26], cola: [-1.82, -.72], ancho: [.775, .530], nf: 3.4, nr: 4, comba: .03, combaCola: -.02, altura: .40, hunde: .03, techoNegro: true, lunas: lunas({ para: .05, lat: [[.07, .43], [.465, -.16]], luneta: .13, v: [.14, .95], vl: [.16, .90], vt: [.14, .92] }) },
    asiento: .0,
    detalles(E) {
      const { T, cortar } = E;
      // Cada faro son cuatro rombos en escalera; debajo, dos bocas altas y una central estrecha
      const ro = (a, y) => (abs(a) / .062 + abs(y) / .042 - 1) * .035, F4 = [[.58, .468], [.70, .500], [.82, .532], [.94, .564]];
      cortar('faro', v => v[7] <= 1.2 ? Math.min(...F4.map(([a, y]) => ro(v[6] - a, v[1] - y))) : 1, { mete: .008 }); cortar('negro', v => v[7] <= 1.2 ? poli([[.48, .458], [.98, .622], [1.06, .575], [1.00, .505], [.56, .405]])(v[6], v[1]) : 1, { mete: .014 });
      cortar('negro', v => v[7] <= 1 ? poli([[.52, .17], [.90, .18], [.98, .43], [.72, .36]])(v[6], v[1]) : 1, { mete: .05, luz: () => .4 }); cortar('negro', v => v[7] <= 1 ? poli([[-.44, .19], [.44, .19], [.34, .36], [-.34, .36]])(v[6], v[1]) : 1, { mete: .04, luz: () => .4 }); for (const y of [.235, .285]) E.labio('carbono', 0, .40, y, .010, -.010, .03);
      E.labio('carbono', 0, 1.06, .145, .020, .055, .15); E.capo(.58, 1.06, 1.90, .12); alerilla(E, 1.90, .32, .20); cortar('negro', v => v[7] > 1.9 && v[2] > 1 ? poli([[.05, 1.42], [.20, 1.36], [.22, 1.60], [.07, 1.70]])(v[0], v[2]) : 1, { mete: .03, luz: () => .4 });
      puerta(E, -.44, .90, .22, .95); cortar('negro', v => v[7] <= 1 && v[0] > .5 ? poli([[-.50, .60], [-.88, .84], [-.90, .60], [-.66, .34], [-.54, .34]])(v[2], v[1]) : 1, { mete: .075, luz: () => .35 });
      T.bloque('carbono', E.F.ancho - .05, .130, .02, .14, .022, 1.78, { r: .009 }); for (const z of [-.52, .62]) T.bloque('carbono', E.F.ancho + .014, .165, z, .014, .085, .26, { r: .005 });
      // Quilla del techo a la cola y persiana sobre el motor
      T.bloque('carbono', 0, 1.222, -.30, .30, .060, .44, { r: .025, cabeceo: -.03 }); T.bloque('carbono', 0, 1.110, -1.26, .020, .130, 1.06, { r: .008, cabeceo: -.17 }); for (let k = 0; k < 4; k++) T.bloque('carbono', .28, 1.128 - k * .030, -1.02 - k * .17, .34, .013, .12, { r: .005, cabeceo: -.06 });
      // Zaga: tres rombos por lado, difusor alto y cuatro salidas
      cortar('piloto', v => v[7] <= 1.05 ? Math.min(...[[.60, .700], [.735, .725], [.87, .750]].map(([a, y]) => ro(E.atras(v) - a, v[1] - y)), caja(E.atras(v), v[1] - .700, .50, .006, .004)) : 1, { mete: .004 }); cortar('negro', v => v[7] <= 1.05 ? poli([[-.98, .815], [-.60, .760], [.60, .760], [.98, .815], [.92, .62], [-.92, .62]])(E.atras(v), v[1]) : 1, { mete: .020, luz: () => .6 });
      cortar('negro', v => v[7] <= 1 ? poli([[-.92, .16], [.92, .16], [.74, .42], [-.74, .42]])(E.atras(v), v[1]) : 1, { mete: .04, luz: () => .4 }); E.labio('carbono', E.P - .98, E.P, .155, .020, .020, .18); difusor(E, { ancho: .62, y: .225, alto: .12, n: 4 }); matricula(E, .520, E.zr - .008); for (const x of [.30, .41]) { escape(E, x, .365, E.zr + .012, .040); escape(E, -x, .365, E.zr + .012, .040); }
      T.bloque('carbono', 0, .945, E.zr + .13, 1.52, .020, .18, { r: .008, cabeceo: -.22 });
    },
  },
  // Deportivo de rally: aletas muy anchas, morro con tomas y alerón de doble pie
  perenquen: {
    ejes: [1.25, -1.23], radio: .350, ancho: .940, bajo: .115, frente: 2.02, cola: -1.86, nf: 3.8, nr: 4.6, aleta: .055, hueca: .040, canto: .055,
    cintura: [[-1.86, .885], [-1.2, .915], [-.3, .87], [.6, .835], [1.25, .79], [2.02, .62]], techo: [[-1.55, 1.08], [-.9, 1.24], [-.2, 1.305], [.35, 1.275]],
    morro: [[0, .05], [.25, 0], [.5, .015], [.8, .08], [1, .20]], zaga: [[0, .14], [.3, .01], [.5, 0], [.8, .02], [1, .05]], corona: [[-1.86, .01], [0, .02], [1.3, .05], [2.02, .02]],
    costado: [[0, .050], [.12, .012], [.42, 0], [.60, .006], [.74, .030], [1, .070]],
    bulto: (x, z) => .022 * Math.exp(-(((abs(x) - .47) / .13) ** 2)) * (z > .8 ? 1 : 0),
    cabina: { frente: [.98, .18], cola: [-1.66, -1.02], ancho: [.765, .560], nf: 3.4, nr: 4, comba: .03, combaCola: .02, altura: .46, techoNegro: true, lunas: lunas({ para: .04, lat: [[.07, .60], [.635, -.16]], luneta: .12, v: [.10, .95], vl: [.12, .90], vt: [.12, .92] }) },
    asiento: -.05,
    detalles(E) {
      const { T, cortar } = E;
      // Faros en cuña con tres lamas de luz
      const cu = poli([[.44, .565], [.86, .635], [.90, .560], [.52, .500]]); cortar('faro', v => v[7] <= 1.2 ? Math.max(cu(v[6], v[1]) + .016, abs(((v[6] - .44) % .13 + .13) % .13 - .065) - .045) : 1, { mete: .006 }); cortar('negro', v => v[7] <= 1.2 ? cu(v[6], v[1]) : 1, { mete: .012 });
      cortar('negro', v => v[7] <= 1 ? poli([[-.44, .20], [.44, .20], [.34, .42], [-.34, .42]])(v[6], v[1]) : 1, { mete: .045, luz: () => .4 }); cortar('negro', v => v[7] <= 1 ? poli([[.54, .20], [.80, .22], [.86, .42], [.60, .38]])(v[6], v[1]) : 1, { mete: .040, luz: () => .4 });
      for (const y of [.26, .315, .37]) E.labio('carbono', 0, .40, y, .012, -.012, .03); E.labio('carbono', 0, 1.10, .172, .020, .045, .12); E.labio('carbono', .66, 1.06, .315, .012, .030, .02); E.capo(.62, 1.0, 1.78, .14);
      cortar('negro', v => v[7] > 2 ? caja(v[0] - .22, v[2] - 1.42, .13, .055, .03) : 1, { mete: .015, luz: () => .4 });
      // Zaga: dos trazos de luz inclinados y difusor grande
      const pi = poli([[.40, .735], [.93, .775], [.93, .715], [.43, .690]]); cortar('piloto', v => v[7] <= 1.2 ? pi(E.atras(v), v[1]) + .010 : 1, { mete: .004 }); cortar('negro', v => v[7] <= 1.2 ? Math.min(pi(E.atras(v), v[1]), caja(E.atras(v), v[1] - .712, .46, .012, .008)) : 1, { mete: .012 });
      cortar('negro', v => v[7] <= 1 ? poli([[-.80, .20], [.80, .20], [.62, .47], [-.62, .47]])(E.atras(v), v[1]) : 1, { mete: .03 }); E.labio('carbono', E.P - .92, E.P, .185, .020, .020, .16); for (const x of [.16, .34, .52]) T.bloque('carbono', x, .245, E.zr + .235, .012, .11, .26, { r: .004 });
      matricula(E, .575, E.zr - .006); for (const x of [-.075, .075]) escape(E, x, .385, E.zr + .012, .050);
      puerta(E, -.42, .80, .26, .93); manilla(E, -.30, .76);
      cortar('negro', v => v[7] <= 1 && v[0] > .6 ? poli([[-.58, .62], [-.80, .73], [-.86, .50], [-.66, .42]])(v[2], v[1]) : 1, { mete: .035, luz: () => .35 });
      T.bloque('carbono', E.F.ancho - .055, .155, .01, .10, .022, 1.60, { r: .010 });
      // Alerón
      T.bloque('ala', 0, 1.255, -1.72, 1.52, .022, .27, { r: .010, cabeceo: -.12 }); T.bloque('ala', .765, 1.245, -1.72, .014, .15, .32, { r: .006 }); T.bloque('ala', .42, 1.09, -1.66, .020, .33, .12, { r: .007, cabeceo: .10 }); T.bloque('piloto', 0, .905, -1.80, .34, .014, .014, { r: .004 });
      T.bloque('negro', 0, 1.338, -.28, .22, .055, .30, { r: .025, cabeceo: -.05 });
    },
  },
  // Gran turismo: capó largo, habitáculo atrasado y caída continua hasta la cola
  mencey: {
    ejes: [1.50, -1.32], radio: .368, ancho: .960, bajo: .125, frente: 2.36, cola: -2.14, nf: 3.2, nr: 3.4, aleta: .040, hueca: .026, canto: .07,
    cintura: [[-2.14, .80], [-1.5, .885], [-.7, .87], [.3, .845], [1.3, .82], [1.9, .75], [2.36, .62]], techo: [[-1.65, .98], [-1.1, 1.14], [-.45, 1.265], [0, 1.285], [.3, 1.26]],
    morro: [[0, .10], [.22, .01], [.42, 0], [.7, .05], [1, .20]], zaga: [[0, .20], [.3, .03], [.55, 0], [.85, .02], [1, .08]], corona: [[-2.14, .005], [-1.4, .02], [0, .02], [1.4, .055], [2.36, .015]],
    costado: [[0, .060], [.14, .016], [.44, 0], [.62, .006], [.78, .032], [1, .085]], planta: [[-2.14, .93], [-1.32, 1], [0, .965], [1.50, .985], [2.36, .93]],
    bulto: (x, z) => z > .5 ? .024 * Math.exp(-((x / .24) ** 4)) * Math.min(1, (z - .5) / .4) : 0,
    cabina: { frente: [.86, .02], cola: [-1.90, -.78], ancho: [.750, .545], nf: 3.2, nr: 3, comba: .03, combaCola: -.03, altura: .40, lunas: lunas({ para: .045, lat: [[.07, .70], [.735, -.28]], luneta: .13, v: [.10, .95], vl: [.14, .90], vt: [.10, .94] }) },
    asiento: -.35,
    detalles(E) {
      const { T, cortar } = E;
      // Boca baja y ancha con lamas horizontales, faros finos en flecha
      const fa = poli([[.60, .565], [1.02, .640], [1.04, .600], [.66, .505]]); cortar('faro', v => v[7] <= 1.2 ? fa(v[6], v[1]) + .010 : 1, { mete: .005 }); cortar('negro', v => v[7] <= 1.2 ? fa(v[6], v[1]) - .008 : 1, { mete: .010 });
      cortar('negro', v => v[7] <= 1 ? poli([[-.56, .245], [.56, .245], [.44, .435], [-.44, .435]])(v[6], v[1]) : 1, { mete: .05, luz: () => .4 }); for (const y of [.29, .335, .38]) E.labio('cromo', 0, .52 - (y - .29) * .7, y, .009, -.010, .03);
      cortar('negro', v => v[7] <= 1 ? caja(v[6] - .84, v[1] - .315, .10, .050, .03) : 1, { mete: .035, luz: () => .4 }); E.labio('carbono', 0, 1.10, .185, .018, .022, .10); E.capo(.60, .92, 2.05, .16);
      // Salidas de aire tras la rueda y línea de puerta
      cortar('negro', v => v[7] <= 1 && v[0] > .6 ? poli([[.93, .66], [1.03, .66], [1.00, .42], [.90, .40]])(v[2], v[1]) : 1, { mete: .025, luz: () => .4 }); puerta(E, -.62, .80, .25, .92); manilla(E, -.48, .755);
      // Zaga: cuatro trazos cortos a cada lado
      cortar('piloto', v => v[7] <= 1.2 ? Math.max(caja(E.atras(v) - .66, v[1] - .685, .24, .026, .008), abs(((E.atras(v) - .42) % .12 + .12) % .12 - .06) - .048) : 1, { mete: .004 }); cortar('negro', v => v[7] <= 1.2 ? caja(E.atras(v) - .66, v[1] - .685, .262, .044, .03) : 1, { mete: .014 });
      cortar('negro', v => v[7] <= 1 ? poli([[-.86, .22], [.86, .22], [.66, .42], [-.66, .42]])(E.atras(v), v[1]) : 1, { mete: .025 }); E.labio('carbono', E.P - .95, E.P, .215, .018, .010, .14); for (const x of [.12, .30]) T.bloque('carbono', x, .27, E.zr + .27, .012, .10, .24, { r: .004 });
      matricula(E, .54, E.zr - .006); for (const x of [-.56, -.45, .45, .56]) escape(E, x, .325, E.zr + .115, .042);
      cortar('pintura', v => v[7] > 1.6 || v[7] <= 1 && 0 ? caja(v[0], v[2] + 2.02, .64, .055, .03) : 1, { junta: .0095 }); T.bloque('carbono', 0, .835, E.zr + .10, 1.18, .016, .10, { r: .006, cabeceo: -.22 });
      T.bloque('carbono', E.F.ancho - .06, .165, .08, .09, .022, 1.95, { r: .010 });
      cortar('negro', v => v[7] > 2 && v[2] > 1 ? caja(v[0] - .40, v[2] - 1.36, .035, .16, .02) : 1, { mete: .012, luz: () => .4 });
    },
  },
  // El premio de los 44 atajos: motor central, corto y alto de suelo, con aletas en caja, cuatro focos en el capó y alerón de dos pisos
  drago: {
    ejes: [1.38, -1.32], radio: .368, ancho: .990, bajo: .165, frente: 2.16, cola: -1.98, nf: 4.4, nr: 5.6, aleta: .070, hueca: .075, canto: .040,
    cintura: [[-1.98, .960], [-1.32, 1.000], [-.6, .945], [.2, .865], [.9, .830], [1.38, .845], [1.8, .745], [2.16, .600]], techo: [[-1.75, 1.06], [-1.2, 1.165], [-.6, 1.240], [-.05, 1.268], [.40, 1.240]],
    morro: [[0, .06], [.2, .01], [.45, 0], [.78, .07], [1, .20]], zaga: [[0, .20], [.28, .03], [.52, 0], [.85, .01], [1, .04]], corona: [[-1.98, .0], [-1.3, -.020], [0, .02], [1.0, -.030], [1.4, -.050], [2.16, .010]],
    costado: [[0, .050], [.12, .012], [.42, 0], [.60, .004], [.78, .026], [1, .060]],
    bulto: (x, z) => z > .8 ? .026 * Math.exp(-(((abs(x) - .40) / .11) ** 2)) : 0,
    cabina: { frente: [1.20, .22], cola: [-1.60, -.80], ancho: [.770, .560], nf: 3.4, nr: 4.2, comba: .03, combaCola: 0, altura: .42, hunde: .03, techoNegro: true, lunas: lunas({ para: .05, lat: [[.07, .50], [.535, -.16]], luneta: .14, v: [.13, .95], vl: [.16, .90], vt: [.16, .92] }) },
    asiento: -.03,
    detalles(E) {
      const { T, cortar } = E;
      // Faros en garra: tres uñas de luz que suben hacia la aleta
      const un = [0, 1, 2].map(k => poli([[.50 + k * .15, .500 + k * .030], [.585 + k * .15, .612 + k * .030], [.625 + k * .15, .606 + k * .030], [.560 + k * .15, .500 + k * .030]])), hu = poli([[.44, .490], [.54, .632], [.98, .720], [1.04, .640], [.96, .545]]);
      cortar('faro', v => v[7] <= 1.2 ? Math.min(...un.map(f => f(v[6], v[1]))) : 1, { mete: .007 }); cortar('negro', v => v[7] <= 1.2 ? hu(v[6], v[1]) : 1, { mete: .016 });
      // Boca ancha con dos dientes y tomas de freno
      cortar('negro', v => v[7] <= 1 ? poli([[-.52, .250], [.52, .250], [.40, .440], [-.40, .440]])(v[6], v[1]) : 1, { mete: .055, luz: () => .4 }); cortar('negro', v => v[7] <= 1 ? poli([[.62, .245], [.92, .255], [1.00, .470], [.72, .420]])(v[6], v[1]) : 1, { mete: .045, luz: () => .4 });
      for (const y of [.310, .372]) E.labio('carbono', 0, .46, y, .012, -.012, .03); E.labio('carbono', 0, 1.06, .205, .026, .045, .16); E.capo(.60, 1.04, 1.84, .13); alerilla(E, 1.94, .40, .20, .28);
      cortar('negro', v => v[7] > 1.9 && v[2] > 1 ? poli([[.10, 1.34], [.44, 1.44], [.46, 1.62], [.13, 1.52]])(v[0], v[2]) : 1, { mete: .035, luz: () => .4 });
      // Branquias en las aletas, puerta y toma detrás
      cortar('negro', v => v[7] > 1.2 && v[2] > 1 ? Math.max(caja(v[0] - .78, v[2] - 1.36, .10, .19, .03), .014 - abs(((v[2] % .076) + .076) % .076 - .038)) : 1, { mete: .03, luz: () => .3 });
      puerta(E, -.42, .86, .28, .99); manilla(E, -.30, .82); cortar('negro', v => v[7] <= 1 && v[0] > .5 ? poli([[-.50, .86], [-.86, .92], [-.92, .52], [-.62, .46]])(v[2], v[1]) : 1, { mete: .075, luz: () => .35 }); for (const y of [.60, .74]) T.bloque('carbono', E.F.ancho - .035, y, -.70, .05, .014, .28, { r: .005 });
      T.bloque('carbono', E.F.ancho - .045, .180, .03, .13, .028, 1.72, { r: .010 }); for (const z of [-.50, .58]) T.bloque('carbono', E.F.ancho + .016, .215, z, .014, .095, .28, { r: .005 });
      // Tornillos de las aletas y faldones de barro detrás de cada rueda
      for (const z of [.86, -1.84]) T.bloque('negro', E.F.ancho - (z > 0 ? .13 : .20), .225, z, .20, .15, .012, { r: .004, cabeceo: .10 });
      // Toma del techo, con su boca, y persiana sobre el motor
      T.bloque('carbono', 0, 1.310, -.34, .36, .105, .52, { r: .040, cabeceo: -.05 }); T.bloque('negro', 0, 1.314, -.082, .29, .062, .02, { r: .014, luz: .3 }); for (let k = 0; k < 4; k++) T.bloque('carbono', 0, 1.150 - k * .040, -1.08 - k * .16, .78 - k * .03, .015, .13, { r: .005, cabeceo: .12 });
      // Zaga: tres uñas rojas por lado, parrilla y difusor alto
      const al = [0, 1, 2].map(k => poli([[.52 + k * .15, .760], [.60 + k * .15, .885], [.645 + k * .15, .885], [.585 + k * .15, .760]]));
      cortar('piloto', v => v[7] <= 1.05 ? Math.min(...al.map(f => f(E.atras(v), v[1]))) : 1, { mete: .005 }); cortar('negro', v => v[7] <= 1.05 ? poli([[-.96, .920], [.96, .920], [.92, .660], [-.92, .660]])(E.atras(v), v[1]) : 1, { mete: .022, luz: () => .6 });
      cortar('negro', v => v[7] <= 1 ? poli([[-.90, .200], [.90, .200], [.72, .470], [-.72, .470]])(E.atras(v), v[1]) : 1, { mete: .05, luz: () => .4 }); E.labio('carbono', E.P - .98, E.P, .200, .022, .020, .18); difusor(E, { ancho: .68, y: .285, alto: .16, fondo: .34, n: 4 });
      matricula(E, .575, E.zr - .010); for (const x of [-.10, .10]) escape(E, x, .420, E.zr + .012, .056);
      // Alerón de dos pisos
      aleron(E, { y: 1.330, z: -1.86, w: 1.74, c: .30, cab: -.14, pie: .46, base: .95, deriva: .26 }); T.bloque('ala', 0, 1.175, -1.80, 1.70, .020, .20, { r: .009, cabeceo: -.16 }); T.bloque('piloto', 0, .940, E.zr - .002, .36, .014, .014, { r: .004 });
    },
  },
};
