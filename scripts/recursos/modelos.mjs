// Dibujo de las carrocerías propias. Metros; z hacia delante, y hacia arriba. Las medidas de contorno (a) parten del centro del morro.
import { caja, poli } from './carrocero.mjs';
const hipo = Math.hypot, abs = Math.abs;
// Lunas habituales: parabrisas, laterales (partidas por montantes) y luneta
const lunas = ({ para = .05, lat = [[.07, .5], [.53, -.07]], luneta = .08, v = [.10, .94], vl = v, vt = v, r = .05 }) => ({ aF, aT, fin }) => {
  const L = aT - aF, q = k => k < 0 ? aT + k : k <= 0.069 ? aF + k : aF + L * k;
  return [[-(aF - para), aF - para, v[0], v[1], r], ...lat.map(([a, b]) => [a === .07 ? aF + .07 : q(a), q(b), vl[0], vl[1], r]), ...(luneta === null ? [] : [[aT + luneta, 2 * fin - aT - luneta, vt[0], vt[1], r]])];
};
// Puerta como línea fina sobre el costado y manilla
const puerta = (E, z0, z1, y0, y1, r = .06) => { const f = v => v[7] <= 1.02 && v[0] > E.F.ancho * .6 ? caja(v[2] - (z0 + z1) / 2, v[1] - (y0 + y1) / 2, (z1 - z0) / 2, (y1 - y0) / 2, r) : 1; E.cortar('pintura', f, { junta: .006 }); };
const manilla = (E, z, y) => { let x = 0; for (const c of ['pintura']) { const p = E.T.c[c].p; for (let i = 0; i < p.length; i += 3) if (abs(p[i + 2] - z) < .06 && abs(p[i + 1] - y) < .05) x = Math.max(x, p[i]); } E.T.bloque('negro', x + .004, y, z, .022, .026, .17, { r: .010 }); };
const matricula = (E, y, z, alto = .115) => { const d = E.T.de('placa'); for (const [x, q] of [[.26, -1], [-.26, -1], [-.26, 1], [.26, 1]]) { d.p.push(x, y + q * alto / 2, z); d.n.push(0, 0, -1); d.o.push(1); } d.i.push(0, 1, 2, 0, 2, 3); E.T.bloque('negro', 0, y, z + .012, .55, alto + .02, .018, { r: .005 }); E.zPlaca = z; };
const escape = (E, x, y, z, r = .042) => { E.T.tubo('cromo', [[x, y, z + .16], [x, y, z]], r, { N: 18 }); E.T.disco('negro', x, y, z + .010, r * .92, -1, { luz: .2, espejo: false }); (E.escapes ||= []).push([+x.toFixed(3), y, +z.toFixed(3)]); };
const trasera = (E, a, y) => E.en(E.P - a, y);

export const PROPIOS = {
  // Compacto de tres puertas: voladizos cortos, techo largo y portón inclinado
  cernicalo: {
    ejes: [1.23, -1.21], radio: .325, ancho: .865, bajo: .17, frente: 1.93, cola: -1.80, nf: 3.6, nr: 4.4, aleta: .042, hueca: .018, canto: .06,
    cintura: [[-1.80, .90], [-1.2, .925], [-.2, .905], [.7, .87], [1.25, .81], [1.93, .69]], techo: [[-1.55, 1.335], [-.9, 1.415], [-.1, 1.44], [.5, 1.40]],
    morro: [[0, .10], [.25, .01], [.45, 0], [.75, .03], [1, .13]], zaga: [[0, .12], [.25, .015], [.42, 0], [.7, .025], [1, .07]], corona: [[-1.8, .01], [0, .02], [1.2, .045], [1.93, .02]],
    bulto: (x, z) => .014 * Math.exp(-(((abs(x) - .40) / .10) ** 2)) * (z > .9 ? 1 : 0),
    cabina: { frente: [1.02, .30], cola: [-1.70, -1.34], ancho: [.785, .600], nf: 3.4, nr: 4.2, comba: .03, combaCola: .035, altura: .50, techoNegro: false, lunas: lunas({ para: .035, lat: [[.07, .53], [.565, -.10]], luneta: .10, v: [.09, .94], vl: [.10, .90], vt: [.12, .86] }) },
    asiento: .0, detras: true,
    detalles(E) {
      const { T, cortar } = E;
      // Faro de cristal ancho con dos focos, unido por una franja fina
      cortar('negro', v => v[7] <= 1.05 ? Math.min(caja(v[6] - .68, v[1] - .605, .165, .066, .055), caja(v[6], v[1] - .605, .60, .020, .01)) : 1, { mete: .010 }); E.foco(.615, .600, .044); E.foco(.735, .600, .044); E.labio('faro', .54, .83, .655, .014, .001, .02); E.labio('cromo', 0, .52, .605, .008, .001, .02);
      cortar('negro', v => v[7] <= 1 ? poli([[-.50, .27], [.50, .27], [.62, .43], [-.62, .43]])(v[6], v[1]) : 1, { mete: .030, luz: () => .5 }); for (const y of [.315, .355, .395]) E.labio('carbono', 0, .50, y, .010, -.008, .03);
      cortar('faro', v => v[7] <= 1 ? caja(v[6] - .77, v[1] - .375, .045, .018, .015) : 1, { mete: .006 });
      E.labio('carbono', 0, .98, .205, .020, .022, .10); E.capo(.60, 1.02, 1.80, .12);
      // Pilotos en escuadra que abrazan la esquina del portón
      cortar('piloto', v => v[7] <= 1.05 ? Math.min(caja(E.atras(v) - .80, v[1] - .735, .115, .032, .02), caja(E.atras(v) - .715, v[1] - .66, .030, .105, .02)) : 1, { mete: .004 }); cortar('negro', v => v[7] <= 1.05 ? Math.min(caja(E.atras(v) - .80, v[1] - .735, .135, .050, .03), caja(E.atras(v) - .715, v[1] - .66, .048, .125, .03)) : 1, { mete: .010 });
      cortar('pintura', v => Math.max(caja(E.atras(v), v[1] - .82, .60, .32, .06), v[2] + 1.4), { junta: .005 });
      cortar('negro', v => v[7] <= 1 ? poli([[-.62, .24], [.62, .24], [.50, .42], [-.50, .42]])(E.atras(v), v[1]) : 1, { mete: .018 });
      matricula(E, .60, E.zr - .006); for (const x of [-.09, .09]) escape(E, x, .315, E.zr + .035, .044); E.labio('carbono', E.P - .78, E.P, .225, .020, .012, .12); for (const x of [.24, .40]) T.bloque('carbono', x, .25, E.zr + .15, .012, .07, .18, { r: .004 });
      puerta(E, -.30, .86, .27, .97); manilla(E, -.18, .79);
      T.bloque('pintura', 0, 1.372, -1.40, 1.02, .034, .34, { r: .015, cabeceo: -.10 }); T.bloque('piloto', 0, 1.354, -1.572, .30, .014, .012, { r: .004 });
      T.bloque('negro', E.F.ancho - .015, .215, .01, .035, .06, 1.62, { r: .015 });
    },
  },
  // Todoterreno de raid: cuerpo alto y recto, protecciones negras, rueda de repuesto y barra de luces
  tabaiba: {
    ejes: [1.36, -1.30], radio: .415, ancho: .925, bajo: .40, sube: .16, subeF: .16, hueco: .075, frente: 1.98, cola: -1.90, nf: 5.2, nr: 6, aleta: .05, hueca: .02, canto: .05, faldon: .60,
    cintura: [[-1.90, 1.13], [-.6, 1.135], [.6, 1.13], [1.2, 1.10], [1.98, 1.03]], techo: [[-1.75, 1.72], [-.8, 1.77], [.2, 1.765], [.6, 1.73]],
    morro: [[0, .16], [.3, .02], [.5, 0], [.85, .015], [1, .06]], zaga: [[0, .14], [.3, .01], [.5, 0], [1, .02]], corona: [[-1.9, .01], [0, .02], [1.3, .03], [1.98, .015]],
    bulto: (x, z) => z > .95 ? .030 * (1 - Math.min(1, Math.max(0, (abs(x) - .30) / .08))) : 0,
    cabina: { frente: [.98, .58], cola: [-1.80, -1.70], ancho: [.845, .725], nf: 5, nr: 6, comba: .02, combaCola: .01, altura: .55, canto: .05, lunas: lunas({ para: .03, lat: [[.07, .40], [.435, .72], [.755, -.07]], luneta: .10, v: [.12, .92], vt: [.16, .88] }) },
    asiento: .05, detras: true,
    detalles(E) {
      const { T, cortar } = E;
      // Frente: visera oscura con dos lamas y faros en rombo
      cortar('faro', v => v[7] <= 1 ? (abs(v[6] - .66) / .13 + abs(v[1] - .885) / .085 - 1) * .07 : 1, { mete: .008 }); cortar('negro', v => v[7] <= 1 ? caja(v[6], v[1] - .885, .83, .105, .05) : 1, { mete: .020 });
      for (const y of [.850, .920]) E.labio('carbono', 0, .50, y, .030, .004, .04); E.labio('ambar', .20, .44, .885, .012, .002, .03);
      E.labio('negro', 0, 1.06, .655, .15, .085, .04); T.tubo('cromo', [[-.46, .68, E.zf + .06], [-.43, .755, E.zf + .115], [.43, .755, E.zf + .115], [.46, .68, E.zf + .06]], .022); T.bloque('carbono', 0, .515, E.zf - .10, .86, .025, .26, { r: .01, cabeceo: .45 }); E.capo(.66, 1.0, 1.86, .06);
      for (const x of [.62]) { T.tubo('negro', [[x, .655, E.zf + .02], [x, .655, E.zf + .088]], .054, { espejo: true, N: 18 }); T.disco('faro', x, .655, E.zf + .086, .046, 1); }
      // Trasera: pilotos verticales, repuesto y paragolpes
      cortar('piloto', v => v[7] <= 1 ? caja(E.atras(v) - .785, v[1] - .93, .045, .105, .015) : 1, { mete: .004 }); cortar('negro', v => v[7] <= 1 ? caja(E.atras(v) - .785, v[1] - .93, .060, .125, .025) : 1, { mete: .008 });
      cortar('pintura', v => v[7] <= 1.3 ? caja(E.atras(v), v[1] - .92, .69, .30, .04) : 1, { junta: .006 });
      E.labio('negro', E.P - 1.06, E.P, .655, .15, .080, .04); matricula(E, .655, E.zr - .095); for (const x of [-.58, .58]) escape(E, x, .485, E.zr + .06, .036);
      { const N = 40, zR = E.zr - .015, y = 1.06, x = .0, P = []; for (let i = 0; i <= N; i++) { const g = i / N * Math.PI * 2; P.push([x + Math.cos(g) * .285, y + Math.sin(g) * .285, zR - .11]); } T.tubo('negro', P, .095, { N: 14, luz: .9, eje: [0, 0, 1] }); T.disco('carbono', x, y, zR - .125, .23, -1, { N: 36 }); T.disco('cromo', x, y, zR - .13, .085, -1); T.bloque('negro', x, y, zR - .04, .24, .24, .10); }
      // Aletas anchas, estriberas, baca y luces
      T.bloque('negro', E.F.ancho + .015, .47, .03, .13, .045, 1.45, { r: .02 }); T.bloque('carbono', E.F.ancho - .02, .50, .03, .05, .10, 1.55, { r: .015 });
      const yT = 1.855; for (const x of [.60]) { T.tubo('negro', [[x, yT, .42], [x, yT, -1.62]], .020, { espejo: true }); for (const z of [.30, -.62, -1.5]) T.bloque('negro', x, yT - .045, z, .035, .10, .05, { r: .008 }); } for (let k = 0; k < 6; k++) T.bloque('negro', 0, yT, .36 - k * .39, 1.20, .022, .04, { r: .008 });
      T.bloque('negro', 0, yT + .055, .46, 1.10, .095, .07, { r: .02 }); for (let k = 0; k < 6; k++) T.bloque('faro', (k - 2.5) * .175, yT + .055, .497, .145, .068, .014, { r: .006, espejo: false });
      T.tubo('negro', [[.86, 1.16, .90], [.86, 1.62, .82], [.86, 1.70, .70]], .032, { espejo: false }); T.bloque('negro', .86, 1.72, .66, .11, .11, .13, { espejo: false });
      puerta(E, -.12, .84, .66, 1.20); puerta(E, -.96, -.16, .66, 1.20); manilla(E, .0, 1.03); manilla(E, -.86, 1.03);
    },
  },
  // Deportivo de rally: aletas muy anchas, morro con tomas y alerón de doble pie
  perenquen: {
    ejes: [1.25, -1.23], radio: .345, ancho: .925, bajo: .14, frente: 2.02, cola: -1.86, nf: 3.8, nr: 4.6, aleta: .055, hueca: .040, canto: .055,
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
      T.bloque('carbono', 0, 1.255, -1.72, 1.52, .022, .27, { r: .010, cabeceo: -.12 }); T.bloque('carbono', .765, 1.245, -1.72, .014, .15, .32, { r: .006 }); T.bloque('negro', .42, 1.09, -1.66, .020, .33, .12, { r: .007, cabeceo: .10 }); T.bloque('piloto', 0, .905, -1.80, .34, .014, .014, { r: .004 });
      T.bloque('negro', 0, 1.338, -.28, .22, .055, .30, { r: .025, cabeceo: -.05 });
    },
  },
  // Gran turismo: capó largo, habitáculo atrasado y caída continua hasta la cola
  mencey: {
    ejes: [1.50, -1.32], radio: .365, ancho: .945, bajo: .15, frente: 2.36, cola: -2.14, nf: 3.2, nr: 3.4, aleta: .040, hueca: .026, canto: .07,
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
      cortar('pintura', v => v[7] > 1.6 || v[7] <= 1 && 0 ? caja(v[0], v[2] + 2.02, .64, .055, .03) : 1, { junta: .005 }); T.bloque('carbono', 0, .835, E.zr + .10, 1.18, .016, .10, { r: .006, cabeceo: -.22 });
      T.bloque('carbono', E.F.ancho - .06, .165, .08, .09, .022, 1.95, { r: .010 });
      cortar('negro', v => v[7] > 2 && v[2] > 1 ? caja(v[0] - .40, v[2] - 1.36, .035, .16, .02) : 1, { mete: .012, luz: () => .4 });
    },
  },
};
