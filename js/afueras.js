// Las afueras: lo que hay entre las seis ciudades. Carreteras, relieve, pueblos y arbolado. Todo inventado y sin gráficos.
// Las carreteras son curvas que se cruzan solo en los nudos. El monte se corta o se rellena para que pasen, y se guarda en una rejilla de alturas.
import { aBorde, aLinea, dentroDe } from './cruces.js';
import { azar, cresta, fbm, ruido, suave } from './ruido.js';
import { global } from './ciudades.js';
import { montarAutodromo } from './autodromo.js';
import { crearCampos, crearTendido, crearVinas } from './campos.js';
import { hipo } from './hipo.js';

export const MUNDO = { X0: -2680, X1: 3960, Z0: -2680, Z1: 760 }, CEL = 4;
const NXM = (MUNDO.X1 - MUNDO.X0) / CEL + 1, NZM = (MUNDO.Z1 - MUNDO.Z0) / CEL + 1, FINO = 2, MXM = (MUNDO.X1 - MUNDO.X0) / FINO, MZM = (MUNDO.Z1 - MUNDO.Z0) / FINO;
export const VOLCAN = { x: 1330, z: -1400, radio: 540, alto: 215, boca: 88 }, PUENTE = { x: 700, z: -480, largo: 74 };
const CIMA = { x: -1130, z: -1590 };

// Nudos: [x, z]. Los que llevan el nombre de una ciudad son cruces suyos, por donde se sale
const NUDOS = {
  oeste: [-715, -60], cruce: [-600, -560], norte: [12, -485], centro: [456, -484], loma: [960, -480], este: [1290, -330], llano: [1400, 40], puerto: [876, -8], medio: [402, -100], bahia: [346, 235], sur: [13, 326],
  pago: [-1330, -1060], pinar: [-150, -1480], laurel: [-130, -1010], cabo: [-1810, -1290], punta: [-280, -2150], ceniza: [880, -1980], horno: [860, -1270], coladas: [1960, -1250], pistaO: [1430, 215], pistaE: [2170, 170],
  // Ciudad Circuito, en su islote. Los que acaban en 1 están en plena recta: son salidas, no cruces
  verja: [2640, 60], boxesO: [2766, -415], boxesE: [3236, -415], salitreO: [2772, -540], salitre1: [2950, -500], salitreE: [3598, -575], eses: [3330, -735], horca: [2962, -728], corto1: [3140, -662], ovaloO: [2742, -290], ovalo1: [2900, -318], ovaloN: [3080, -312], ovaloE: [3112, -112], ovalo2: [2880, -72], erizoN: [3290, -372], erizo1: [3400, -388], erizoE: [3676, -322], erizoO: [3236, -92],
};
/** Curvas de horquilla entre dos puntos: n vueltas de radio R que se abren `amp` metros a cada lado */
function horquillas([x0, z0], [x1, z1], n, amp, R, lado = 1) {
  const L = hipo(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, S = [], paso = L / (n + 1); for (let k = 1; k <= n; k++) { const l = k % 2 ? lado : -lado; for (const [a, b] of [[-1.05, .35], [-.72, .80], [0, 1], [.72, .80], [1.05, .35]]) { const u = paso * k + a * R, v = l * (amp - R + b * R); S.push([x0 + ux * u - uz * v, z0 + uz * u + ux * v]); } } return S;
}
// zona: cómo se viste. w: ancho. g: cuesta máxima. Cada curva pasa por sus puntos; los nudos van por su nombre
export const ZONAS_ISLA = { autopista: 'La Circunvalación', cumbre: 'La Cumbre', pago: 'Pago Alto', pinar: 'El Pinar', costa: 'Costa del Viento', norte: 'Acantilados del Norte', lava: 'Las Coladas', aero: 'El Aeródromo', sur: 'Playa Larga', circuito: 'Ciudad Circuito' };
const VIAS = [
  // La Circunvalación rodea Las Torres y pasa por la puerta de las otras
  { id: 'circ', zona: 'autopista', w: 22, g: .055, P: ['oeste', [-735, -320], 'cruce', [-330, -515], 'norte', [240, -480], 'centro', [700, -486], 'loma', [1150, -440], 'este', [1345, -150], 'llano'] },
  { id: 'circ2', zona: 'autopista', w: 22, g: .055, P: ['llano', [1180, 0], 'puerto', [620, -25], 'medio', [362, 60], 'bahia', [220, 322], 'sur', [-330, 318], [-600, 210], 'oeste'] },
  { id: 'eje', zona: 'autopista', w: 18, g: .07, P: ['centro', [470, -300], 'medio'] },
  // Entradas de cada ciudad
  { id: 'subeN', zona: 'autopista', w: 18, g: .08, P: ['torres:3,0', 'norte'] }, { id: 'subeS', zona: 'autopista', w: 18, g: .08, P: ['torres:3,5', 'sur'] }, { id: 'subeO', zona: 'autopista', w: 18, g: .08, P: ['torres:0,2', [-560, -110], 'oeste'] }, { id: 'subeE', zona: 'autopista', w: 18, g: .08, P: ['torres:5,2', 'medio'] },
  { id: 'baja', zona: 'autopista', w: 18, g: .08, P: ['darsena:3,0', 'puerto'] }, { id: 'bajaO', zona: 'autopista', w: 16, g: .08, P: ['darsena:0,1', 'bahia'] }, { id: 'flor', zona: 'autopista', w: 16, g: .08, P: ['riscos:5,2', 'oeste'] }, { id: 'negra', zona: 'autopista', w: 18, g: .08, P: ['picon:3,3', 'centro'] }, { id: 'cero', zona: 'autopista', w: 18, g: .08, P: ['hangares:0,2', 'este'] },
  // El monte
  { id: 'risco1', zona: 'cumbre', w: 12.6, g: .095, P: ['riscos:2,0', [-1275, -270], ...horquillas([-1275, -270], [-1330, -900], 4, 112, 27), 'pago'] },
  { id: 'cumbre1', zona: 'cumbre', w: 12.6, g: .095, P: ['brezal:3,3', [-790, -1130], ...horquillas([-790, -1130], [-650, -690], 3, 118, 28, -1), 'cruce'] },
  { id: 'cumbre2', zona: 'cumbre', w: 12.6, g: .095, P: ['brezal:0,1', [-1230, -1500], ...horquillas([-1230, -1500], [-1350, -1150], 2, 104, 28), 'pago'] },
  { id: 'brezo', zona: 'pinar', w: 13, g: .09, P: ['brezal:6,1', [-300, -1400], 'pinar'] },
  { id: 'pinar1', zona: 'pinar', w: 13, g: .09, P: ['norte', [-60, -548], [-200, -680], [-70, -820], [-210, -920], 'laurel', [-70, -1210], [-200, -1260], [-40, -1370], 'pinar'] }, { id: 'laurel1', zona: 'pinar', w: 13, g: .09, P: ['picon:0,2', [70, -1170], [-30, -1120], 'laurel'] },
  { id: 'pinar2', zona: 'pinar', w: 13, g: .09, P: ['pinar', [-60, -1620], [-230, -1730], [-90, -1870], [-300, -1960], 'punta'] },
  { id: 'costa1', zona: 'costa', w: 14.5, g: .07, P: ['riscos:0,2', [-1690, 160], [-1870, 290], [-2020, 90], [-1950, -190], [-2090, -420], [-1990, -680], [-2070, -930], [-1930, -1130], 'cabo'] },
  { id: 'costa2', zona: 'pago', w: 12.6, g: .095, P: ['cabo', [-1690, -1180], [-1640, -1310], [-1510, -1180], [-1430, -1170], 'pago'] },
  { id: 'norte1', zona: 'norte', w: 13.4, g: .085, P: ['cabo', [-1890, -1520], [-1730, -1720], [-1770, -1920], [-1500, -2060], [-1240, -2010], [-990, -2170], [-690, -2090], 'punta'] },
  { id: 'norte2', zona: 'norte', w: 13.4, g: .08, P: ['punta', [-20, -2210], [170, -2100], [420, -2190], [640, -2080], 'ceniza'] },
  { id: 'lava0', zona: 'lava', w: 14.5, g: .08, P: ['picon:6,2', 'horno'] }, { id: 'lava4', zona: 'lava', w: 14.5, g: .08, P: ['horno', [930, -1130], [1010, -950], [900, -790], [1020, -650], 'loma'] },
  { id: 'lava1', zona: 'lava', w: 14.5, g: .08, P: ['horno', [720, -1390], [820, -1560], [680, -1720], 'ceniza'] },
  { id: 'lava2', zona: 'lava', w: 14.5, g: .08, P: ['ceniza', [1130, -2090], [1380, -2010], [1600, -2110], [1820, -1900], [1780, -1690], [1990, -1500], 'coladas'] },
  { id: 'lava3', zona: 'lava', w: 14.5, g: .08, P: ['este', [1325, -420], [1325, -570], [1390, -760], [1540, -810], [1620, -980], [1790, -1030], 'coladas'] },
  { id: 'aero1', zona: 'aero', w: 15, g: .07, P: ['hangares:2,0', [1800, -760], [1960, -850], [1930, -1000], [2060, -1110], 'coladas'] },
  { id: 'aero2', zona: 'aero', w: 15, g: .07, P: ['hangares:2,4', [2010, 10], [2190, -10], 'pistaE'] }, { id: 'pista', zona: 'aero', w: 36, g: .02, llano: 34, P: ['pistaO', [1800, 200], 'pistaE'] }, { id: 'aero3', zona: 'aero', w: 15, g: .07, P: ['pistaO', 'llano'] },
  { id: 'costera', zona: 'sur', w: 15, g: .07, P: ['darsena:6,1', [1370, 290], [1450, 400], [1620, 370], [1780, 420], [1960, 350], [2110, 400], [2230, 290], 'pistaE'] },
  // Ciudad Circuito: el dique, la calle de los boxes y tres circuitos que se pueden enlazar
  { id: 'dique', zona: 'circuito', w: 16, g: .05, P: ['pistaE', [2330, 120], [2500, 90], 'verja'] },
  { id: 'boxes', zona: 'circuito', w: 14, g: .05, P: ['verja', [2652, -90], [2640, -240], [2668, -370], 'boxesO', [2900, -420], [3080, -420], 'boxesE', 'erizoN'] },
  { id: 'salitre', zona: 'circuito', w: 17, g: .055, llano: 13, P: ['salitre1', [3120, -500], [3300, -500], [3480, -502], 'salitreE', [3572, -668], [3440, -652], 'eses', [3420, -838], [3560, -812], [3690, -870], [3706, -990], [3596, -1062], [3420, -1040], [3260, -1068], [3130, -1000], [3010, -1062], [2850, -1050], [2742, -960], [2800, -862], [2940, -884], [3036, -810], 'horca', [2820, -752], [2738, -654], 'salitreO', 'salitre1'] },
  { id: 'corto', zona: 'circuito', w: 15, g: .055, llano: 9, P: ['eses', [3230, -678], 'corto1', [3050, -674], 'horca'] },
  { id: 'ovalo', zona: 'circuito', w: 21, g: .04, llano: 13, P: ['ovalo1', 'ovaloN', [3166, -272], [3182, -190], 'ovaloE', [3010, -72], 'ovalo2', [2768, -88], [2706, -150], [2702, -232], 'ovaloO', [2810, -318], 'ovalo1'] },
  { id: 'erizo', zona: 'circuito', w: 14.5, g: .06, llano: 11, P: ['erizo1', [3540, -388], 'erizoE', [3690, -230], [3600, -206], [3500, -282], [3400, -252], [3420, -150], [3540, -118], [3680, -130], [3730, -30], [3660, 66], [3560, 20], [3470, -40], [3390, 50], [3270, 76], [3222, -10], 'erizoO', [3308, -164], [3262, -258], 'erizoN', 'erizo1'] },
  { id: 'enlaceE', zona: 'circuito', w: 15, g: .055, llano: 7, P: ['salitreE', [3652, -480], [3690, -400], 'erizoE'] }, { id: 'enlaceO', zona: 'circuito', w: 15, g: .055, llano: 7, P: ['salitreO', 'boxesO', 'ovaloO'] },
  { id: 'enlaceN', zona: 'circuito', w: 15, g: .055, llano: 7, P: ['erizoN', [3190, -340], 'ovaloN'] }, { id: 'enlaceS', zona: 'circuito', w: 15, g: .055, llano: 7, P: ['ovaloE', 'erizoO'] },
];
// Pistas de tierra: atajos entre dos puntos de la carretera. de, a: [vía, parte recorrida entre 0 y 1]
const PISTAS = [
  { id: 'cabras', de: ['risco1', .137], a: ['risco1', .361], nombre: 'Vereda de las Cabras', loma: 6 }, { id: 'lenador', de: ['cumbre1', .567], a: ['cumbre1', .913], nombre: 'Corta del Leñador', salto: true, loma: 4 },
  { id: 'arrieros', de: ['cumbre2', .244], a: ['cumbre2', .673], nombre: 'Paso de los Arrieros', loma: 2.5 }, { id: 'resina', de: ['pinar1', .232], a: ['pinar1', .415], nombre: 'Pista de la Resina', salto: true, loma: 6 },
  { id: 'laurel', de: ['pinar1', .551], a: ['pinar1', .763], nombre: 'Senda del Laurel', loma: 6 }, { id: 'helecho', de: ['pinar2', .190], a: ['pinar2', .484], nombre: 'Barranco del Helecho', loma: 4 }, { id: 'niebla', de: ['pinar2', .619], a: ['pinar2', .944], nombre: 'Paso de la Niebla', loma: 5 },
  { id: 'molinos', de: ['costa1', .142], a: ['costa1', .301], nombre: 'Pista de los Molinos', salto: true, loma: 6 }, { id: 'pescador', de: ['norte1', .244], a: ['norte1', .386], nombre: 'Salto del Pescador', salto: true, loma: 6 },
  { id: 'cantera', de: ['lava4', .416], a: ['lava4', .779], nombre: 'Pista de la Cantera', loma: 7 }, { id: 'azufre', de: ['lava1', .230], a: ['lava1', .604], nombre: 'Senda del Azufre', salto: true, loma: 5 }, { id: 'lapilli', de: ['lava2', .628], a: ['lava2', .800], nombre: 'Camino del Lapilli', loma: 6 },
  { id: 'baliza', de: ['aero1', .624], a: ['aero1', .936], losa: true, nombre: 'Pista de la Baliza', loma: 6 }, { id: 'antena', de: ['aero1', .229], a: ['aero1', .578], losa: true, nombre: 'Salto de la Antena', salto: true, loma: 5 },
  { id: 'salina', de: ['aero2', .370], a: ['aero2', .904], losa: true, nombre: 'Pista de la Salina', loma: 6 }, { id: 'tarajal', de: ['costera', .711], a: ['costera', .958], nombre: 'Paso del Tarajal', salto: true, loma: 6 }, { id: 'palmeral', de: ['circ2', .799], a: ['circ2', .967], nombre: 'Salto del Palmeral', salto: true, loma: 5 }, { id: 'duna', de: ['costera', .114], a: ['costera', .355], nombre: 'Lomo de la Duna', loma: 6 },
];
export const NOMBRES_PISTA = Object.fromEntries(PISTAS.map(p => [p.id, p]));
// Casas junto a la carretera: vía, tramo y estilo de la ciudad que le toca
const PUEBLOS = [
  { via: 'risco1', de: -150, a: -20, estilo: 'riscos' }, { via: 'costa2', de: -240, a: -20, estilo: 'riscos' }, { via: 'costa1', de: 60, a: 300, estilo: 'riscos' }, { via: 'norte1', de: -200, a: -30, estilo: 'brezal' }, { via: 'norte2', de: 30, a: 170, estilo: 'brezal' }, { via: 'pinar2', de: 30, a: 120, estilo: 'brezal' },
  { via: 'costera', de: 60, a: 140, estilo: 'darsena' }, { via: 'costera', de: 520, a: 860, estilo: 'riscos' }, { via: 'aero2', de: 90, a: 200, estilo: 'hangares' }, { via: 'lava4', de: 40, a: 210, estilo: 'picon' }, { via: 'lava1', de: -160, a: -30, estilo: 'picon' }, { via: 'eje', de: 60, a: 330, estilo: 'torres' }, { via: 'subeO', de: 110, a: 300, estilo: 'torres' }, { via: 'flor', de: 90, a: 220, estilo: 'riscos' }, { via: 'laurel1', de: -200, a: -30, estilo: 'brezal' },
  { via: 'boxes', de: 40, a: 420, estilo: 'hangares', lejos: 26 }, { via: 'boxes', de: 590, a: 990, estilo: 'torres', lejos: 26 },
];

const hip = hipo, ac = (v, a, b) => Math.min(b, Math.max(a, v));
/** Metros tierra adentro desde la orilla; negativo en el mar */
function adentro(x, z) {
  const quieto = 1 - suave(620, 420, Math.abs(x - 870)) * suave(-150, 120, z) /* ante el puerto, la costa va recta */, on = 170 * (fbm(x / 540 + 31, z / 540 + 7, 4) - .5) * 2 * quieto, k = 150;
  return Math.max(islote(x, z), -k * Math.log(Math.exp(-(x + 2290) / k) + Math.exp(-(2310 - x) / k) + Math.exp(-(z + 2400) / k) + Math.exp(-(500 - z) / k)) + on);
}
// El islote de Ciudad Circuito: casi un rectángulo con las esquinas muy redondas
const ISLOTE = { x: 3200, z: -490, a: 650, b: 730 };
const islote = (x, z) => x < 2300 ? -1e3 : ISLOTE.a * (1 - (Math.abs((x - ISLOTE.x) / ISLOTE.a) ** 3.4 + Math.abs((z - ISLOTE.z) / ISLOTE.b) ** 3.4) ** (1 / 3.4)) + 46 * (fbm(x / 210 + 5, z / 210 + 3, 3) - .5);
// El monte antes de abrir las carreteras
function monte(x, z, ciudades) {
  const D = adentro(x, z), dentro = suave(40, 700, D), risco = suave(-.1, .9, fbm(x / 700 + 3, z / 700 + 11, 2) * 1.6 - .3) * (.35 + .65 * Math.max(suave(-600, -1300, x), suave(-1200, -1800, z)));
  let h = -15 + 20 * suave(-70, 30, D) + (5 + 40 * risco) * suave(6, 120, D) + 22 * dentro + 46 * (fbm(x / 430, z / 430, 5) - .5) * suave(60, 500, D);
  const r = hip((x - CIMA.x) * .92, z - CIMA.z), r2 = hip(x + 520, (z + 1640) * 1.3), c = cresta(x / 640 + 5, z / 640 + 2, 4); h += (290 * Math.exp(-(r ** 2) / 260000) + 75 * Math.exp(-(r2 ** 2) / 120000)) * (.62 + .62 * c) * suave(20, 330, D);
  const v = hip(x - VOLCAN.x, z - VOLCAN.z), f = Math.max(0, 1 - v / VOLCAN.radio); h += VOLCAN.alto * f ** 1.35 * (.93 + .14 * ruido(x / 60, z / 60)); if (v < VOLCAN.boca) h -= 78 * (1 - (v / VOLCAN.boca) ** 2) ** .8;
  let t = h; for (const C of ciudades) { const c = C.limites, d = hip(Math.max(c.X0 - x, 0, x - c.X1), Math.max(c.Z0 - z, 0, z - c.Z1)); if (d < C.llega) { const Y = C.alto(x, z); t = Y + (t - Y) * suave(0, C.llega, d); } }
  t -= 27 * Math.exp(-(((x - PUENTE.x - 14 * Math.sin(z / 60)) / 32) ** 2)) * suave(PUENTE.z - 66, PUENTE.z - 20, z) * suave(PUENTE.z + 330, PUENTE.z + 120, z); // barranco bajo el viaducto
  if (x > 2300) { const I = islote(x, z), q = suave(-120, -40, I); if (q > 0) t += (-15 + 22 * suave(-60, 26, I) + 24 * (fbm(x / 330 + 9, z / 330 + 2, 2) - .35) * suave(30, 220, I) - t) * q; } /* llano, con lomas suaves */
  const mar = suave(25, -45, D); return t + (Math.min(t, -15) - t) * mar;
}

/** ciudades: las fichas de ciudades.js ya con sus límites. salida(id): sitio de un cruce y puntos por los que sale la calle */
/** A trozos: cada `yield` es un buen momento para soltar el turno (callejero.js) */
export function* crearAfueras({ ciudades, salida }) {
  const ciudadEn = (x, z, m = 0) => { for (const C of ciudades) { const c = C.limites; if (x > c.X0 - m && x < c.X1 + m && z > c.Z0 - m && z < c.Z1 + m) return C; } return null; }, ciudad = (x, z) => ciudadEn(x, z, 60).alto(x, z);
  // --- Trazado en planta --------------------------------------------------------
  const calles = [], nudo = n => n.includes(',') ? salida(n).p : NUDOS[n], porId = {};
  yield; for (const V0 of VIAS) {
    const V = { ...V0, P: V0.P.map(q => typeof q === 'string' && q.includes(':') ? global(q) : q) };
    const Q = []; let marcas = []; for (const q of V.P) { if (typeof q !== 'string') { Q.push(q); continue; } marcas.push([Q.length, q]); Q.push(nudo(q)); if (q.includes(',')) for (const e of salida(q).recta) Q.push(e); }
    if (V.P.at(-1).includes?.(',')) throw new Error('las salidas de la ciudad van al principio');
    // Curva suave por los puntos, a un metro, y luego un punto cada 4 m
    const F = [], corte = []; let n = 0; for (let i = 0; i < Q.length; i++) { const m = marcas.find(q => q[0] === i); if (m) corte.push([F.length, m[1]]); if (i === Q.length - 1) { F.push(Q[i]); break; } const p0 = Q[i - 1] || [2 * Q[0][0] - Q[1][0], 2 * Q[0][1] - Q[1][1]], p1 = Q[i], p2 = Q[i + 1], p3 = Q[i + 2] || [2 * p2[0] - p1[0], 2 * p2[1] - p1[1]], L = hip(p2[0] - p1[0], p2[1] - p1[1]), a = Math.sqrt(hip(p1[0] - p0[0], p1[1] - p0[1])) || 1, b = Math.sqrt(L), c = Math.sqrt(hip(p3[0] - p2[0], p3[1] - p2[1])) || 1;
      n = Math.max(2, Math.round(L)); for (let k = 0; k < n; k++) { const u = k / n; F.push([0, 1].map(e => { const m1 = (p2[e] - p1[e]) + b * ((p1[e] - p0[e]) / a - (p2[e] - p0[e]) / (a + b)), m2 = (p2[e] - p1[e]) + b * ((p3[e] - p2[e]) / c - (p3[e] - p1[e]) / (b + c)); return (2 * p1[e] - 2 * p2[e] + m1 + m2) * u ** 3 + (-3 * p1[e] + 3 * p2[e] - 2 * m1 - m2) * u * u + m1 * u + p1[e]; })); } }
    const fijo = new Set([0, F.length - 1]), tramos = []; yield; for (let q = 0; q < 160; q++) for (let i = 1 + q % 2; i < F.length - 1; i += 2) if (!fijo.has(i)) { F[i][0] = F[i][0] * .5 + (F[i - 1][0] + F[i + 1][0]) * .25; F[i][1] = F[i][1] * .5 + (F[i - 1][1] + F[i + 1][1]) * .25; }
    for (let q = 1; q < corte.length; q++) tramos.push([corte[q - 1], corte[q]]);
    tramos.forEach(([[i0, a], [i1, b]], q) => { const G = F.slice(i0, i1 + 1), l = [0]; for (let i = 1; i < G.length; i++) l.push(l[i - 1] + hip(G[i][0] - G[i - 1][0], G[i][1] - G[i - 1][1])); const L = l.at(-1), m = Math.round(L / 4), P = []; for (let k = 0, i = 0; k <= m; k++) { const s = L * k / m; while (i < G.length - 2 && l[i + 1] < s) i++; const f = (s - l[i]) / (l[i + 1] - l[i] || 1); P.push([G[i][0] + (G[i + 1][0] - G[i][0]) * f, G[i][1] + (G[i + 1][1] - G[i][1]) * f]); }
      const c = { id: 'r-' + V.id + (tramos.length > 1 ? q : ''), tipo: 'r', via: V.id, fuera: true, w: V.w, g: V.g, llano: V.llano || 0, zona: V.zona, barrio: V.zona, P, a: a.includes(',') ? a : 'a-' + a, b: b.includes(',') ? b : 'a-' + b, largo: L }; calles.push(c); porId[c.id] = c; });
  }
  // El extremo de dos tramos de la misma vía es el mismo punto: se iguala para que no haya escalón
  const nudos = new Map(); for (const c of calles) for (const [id, k] of [[c.a, 0], [c.b, c.P.length - 1]]) if (!nudos.has(id)) nudos.set(id, c.P[k].slice()); else { const p = nudos.get(id), q = c.P[k], dx = p[0] - q[0], dz = p[1] - q[1], n = Math.min(12, c.P.length - 1); for (let i = 0; i <= n; i++) { const j = k ? k - i : i, f = 1 - i / n; c.P[j] = [c.P[j][0] + dx * f, c.P[j][1] + dz * f]; } }

  // --- Relieve ------------------------------------------------------------------
  // El monte se calcula cada 16 m y se afina a 4 con una curva suave
  const G4 = 16, gx = (MUNDO.X1 - MUNDO.X0) / G4 + 3, gz = (MUNDO.Z1 - MUNDO.Z0) / G4 + 3, B = new Float32Array(gx * gz); for (let j = 0; j < gz; j++, j & 15 || (yield)) for (let i = 0; i < gx; i++) B[j * gx + i] = monte(MUNDO.X0 + (i - 1) * G4, MUNDO.Z0 + (j - 1) * G4, ciudades);
  const leer = (R, w, h, u, v) => { const i = ac(Math.round(u), 1, w - 2), j = ac(Math.round(v), 1, h - 2), f = u - i, g = v - j, a0 = .5 * (.5 - f) ** 2, a1 = .75 - f * f, a2 = .5 * (.5 + f) ** 2, b0 = .5 * (.5 - g) ** 2, b1 = .75 - g * g, b2 = .5 * (.5 + g) ** 2, k = j * w + i; return b0 * (a0 * R[k - w - 1] + a1 * R[k - w] + a2 * R[k - w + 1]) + b1 * (a0 * R[k - 1] + a1 * R[k] + a2 * R[k + 1]) + b2 * (a0 * R[k + w - 1] + a1 * R[k + w] + a2 * R[k + w + 1]); };
  const natural = (x, z) => leer(B, gx, gz, (x - MUNDO.X0) / G4 + 1, (z - MUNDO.Z0) / G4 + 1), enCaja = (x, z, m = 0) => !!ciudadEn(x, z, m);
  // Altura de cada carretera: sigue el monte sin pasarse de cuesta, y llega llana a los nudos
  const yNudo = new Map(); for (const [id, p] of nudos) { let s = 0; for (let a = 0; a < 8; a++) s += natural(p[0] + 40 * Math.cos(a * .785), p[1] + 40 * Math.sin(a * .785)) / 8; yNudo.set(id, id.includes(',') ? ciudad(...p) : Math.max(6, s)); }
  const nivelar = (c, ya, yb) => {
    const n = c.P.length, ds = c.largo / (n - 1), Y = c.P.map(p => Math.max(5, natural(...p))), F = c.P.map((p, i) => enCaja(p[0], p[1], 14) ? ciudad(...p) : i < 6 ? ya : i > n - 7 ? yb : null); if (c.a.includes(',')) for (let i = 0; i < 6; i++) F[i] = ciudad(...c.P[i]); const pon = () => F.forEach((v, i) => { if (v !== null) Y[i] = v; });
    const suaviza = k => { for (let q = 0; q < k; q++) for (let i = 1 + q % 2; i < n - 1; i += 2) if (F[i] === null) Y[i] = Y[i] * .5 + (Y[i - 1] + Y[i + 1]) * .25; }; pon(); suaviza(500); for (let v = 0; v < 3; v++) { for (const d of [1, -1]) for (let i = d > 0 ? 1 : n - 2; i >= 0 && i < n; i += d) Y[i] = Math.min(Y[i], Y[i - d] + c.g * ds); pon(); for (const d of [1, -1]) for (let i = d > 0 ? 1 : n - 2; i >= 0 && i < n; i += d) Y[i] = Math.max(Y[i], Y[i - d] - c.g * ds * 1.15); pon(); suaviza(90); }
    c.Y = Y;
  };
  // La cuesta máxima también manda entre nudos: si uno queda demasiado alto para lo que mide la carretera, se baja
  yield; for (let v = 0; v < 400; v++) for (const c of calles) { const a = yNudo.get(c.a), b = yNudo.get(c.b), t = Math.max(1, c.g * .86 * (c.largo - 60 - (c.a.includes(',') ? 78 : 0))), d = b - a; if (Math.abs(d) <= t) continue; const alto = d > 0 ? c.b : c.a, bajo = d > 0 ? c.a : c.b, e = Math.abs(d) - t; const fA = alto.includes(','), fB = bajo.includes(','); if (!fB) yNudo.set(bajo, yNudo.get(bajo) + e * (fA ? 1 : .5)); if (!fA) yNudo.set(alto, yNudo.get(alto) - e * (fB ? 1 : .5)); }
  yield; for (const c of calles) nivelar(c, yNudo.get(c.a), yNudo.get(c.b));
  // Pistas de tierra: parten la vía en dos por cada punta y se cruzan con ella
  const partir = (id, f) => { const L = calles.filter(c => c.via === id), total = L.reduce((a, c) => a + c.largo, 0); let s = total * f; for (const c of L) { if (s > c.largo) { s -= c.largo; continue; } return [c, ac(Math.round(s / c.largo * (c.P.length - 1)), 12, c.P.length - 13)]; } throw new Error('no hay sitio en ' + id); };
  // Primero se buscan los sitios y luego se corta: así las partes no cambian de sitio al cortar
  const cortes = new Map(), pistas = []; for (const p of PISTAS) { const E = [p.de, p.a].map(([v, f], q) => { const [c, k] = partir(v, f), id = `a-${p.id}${q}`; if (!cortes.has(c)) cortes.set(c, []); cortes.get(c).push([k, id]); nudos.set(id, c.P[k].slice()); yNudo.set(id, c.Y[k]); const t = [c.P[k + 1][0] - c.P[k - 1][0], c.P[k + 1][1] - c.P[k - 1][1]]; return { p: c.P[k], y: c.Y[k], id, t }; }); pistas.push([p, E]); }
  yield; for (const [c, l] of cortes) { l.sort((a, b) => a[0] - b[0]); const T = []; let k0 = 0, a = c.a; for (const [k, id] of [...l, [c.P.length - 1, c.b]]) { const P = c.P.slice(k0, k + 1); T.push({ ...c, id: c.id + '.' + T.length, P, Y: c.Y.slice(k0, k + 1), a, b: id, largo: P.reduce((s, p, i) => i ? s + hip(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0, 0) }); k0 = k; a = id; } calles.splice(calles.indexOf(c), 1, ...T); }
  yield; for (const [p, [A, E]] of pistas) { const P = [], L = hip(E.p[0] - A.p[0], E.p[1] - A.p[1]), n = Math.max(8, Math.round(L / 4)), nx = -(E.p[1] - A.p[1]) / L, nz = (E.p[0] - A.p[0]) / L, q = (p.id.length % 2 ? 1 : -1) * (p.salto ? 1 : 5); for (let k = 0; k <= n; k++) { const f = k / n, b = q * Math.sin(Math.PI * 2 * f) * Math.sin(Math.PI * f); P.push([A.p[0] + (E.p[0] - A.p[0]) * f + nx * b, A.p[1] + (E.p[1] - A.p[1]) * f + nz * b]); }
    const c = { id: 'p-' + p.id, tipo: 'p', via: p.id, fuera: true, tierra: true, w: 8.6, g: .19, llano: 0, zona: null, P, a: A.id, b: E.id, largo: P.reduce((s, r, i) => i ? s + hip(r[0] - P[i - 1][0], r[1] - P[i - 1][1]) : 0, 0), salto: !!p.salto, losa: !!p.losa }; nivelar(c, A.y, E.y); if (p.loma) c.Y = c.Y.map((v, k) => v + p.loma * suave(.12, .42, k / n) * suave(.88, .58, k / n)); /* también las pistas ganan altura: pasan por encima de una loma */ c.zona = c.barrio = partir(p.de[0], .5)[0].zona; calles.push(c); }

  // --- Abrir el monte: corta las laderas y rellena los huecos --------------------
  const N = NXM * NZM, H = new Float32Array(N), lo = new Float32Array(N).fill(-1e9), hi = new Float32Array(N).fill(1e9), sw = new Float32Array(N), sy = new Float32Array(N), DI = new Float32Array(N).fill(99), ZO = new Uint8Array(N), mapa = new Uint8Array(MXM * MZM), zonas = Object.keys(ZONAS_ISLA), obra = []; let vista = null;
  yield; for (let j = 0; j < NZM; j++) for (let i = 0; i < NXM; i++) { if (!i && !(j & 31)) yield; const x = MUNDO.X0 + i * CEL, z = MUNDO.Z0 + j * CEL; H[j * NXM + i] = natural(x, z) + (enCaja(x, z, 60) ? 0 : .5 * (ruido(x / 13, z / 13) - .5)); }
  const enPuente = (c, p) => c.via === 'circ' && Math.abs(p[0] - PUENTE.x) < PUENTE.largo && Math.abs(p[1] - PUENTE.z) < 60;
  yield; for (const c of calles) c.P.forEach((p, k) => obra.push({ c, p, y: c.Y[k], s: k && k < c.P.length - 1 ? (c.Y[k + 1] - c.Y[k - 1]) / 8 : 0, t: (() => { const a = c.P[Math.max(0, k - 1)], b = c.P[Math.min(c.P.length - 1, k + 1)], l = hip(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; })(), pu: enPuente(c, p) }));
  // Hasta dónde llega el corte o el terraplén: más lejos cuanto más difiere el monte
  const alcance = o => { let m = 0; for (let k = 0; k < 8; k++) for (const d of [30, 70, 110]) { const dy = natural(o.p[0] + d * Math.cos(k * .785), o.p[1] + d * Math.sin(k * .785)) - o.y; m = Math.max(m, dy > 0 ? dy / .8 : -dy / .55); } return m * 1.1; };
  const pisar = (o, X, R) => { const { c, p, y, s, t, pu } = o, llano = c.w / 2 + (pu ? 5 : 7) + c.llano, i0 = Math.ceil((p[0] - R - MUNDO.X0) / CEL), i1 = Math.floor((p[0] + R - MUNDO.X0) / CEL), j0 = Math.ceil((p[1] - R - MUNDO.Z0) / CEL), j1 = Math.floor((p[1] + R - MUNDO.Z0) / CEL), relleno = pu ? 5 : .55, corte = c.zona === 'lava' ? .7 : 1.05;
    for (let j = Math.max(0, j0); j <= Math.min(NZM - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(NXM - 1, i1); i++) { const dx = MUNDO.X0 + i * CEL - p[0], dz = MUNDO.Z0 + j * CEL - p[1], d = Math.sqrt(dx * dx + dz * dz); if (d > R) continue; const q = j * NXM + i, yy = y + s * ac(dx * t[0] + dz * t[1], -3, 3), e = d - llano; if (e <= 0) { const w = (1 - d / llano) ** 3 + 1e-3; X.sw[q] += w; X.sy[q] += w * yy; } else { X.lo[q] = Math.max(X.lo[q], yy - relleno * e); X.hi[q] = Math.min(X.hi[q], yy + corte * e); } if (X.DI && d - c.w / 2 < X.DI[q]) { X.DI[q] = d - c.w / 2; X.ZO[q] = zonas.indexOf(c.zona) + 1; } } };
  const cuajar = X => { const S = Float32Array.from(H); for (let q = 0; q < N; q++) { if (X.sw[q] > 0) S[q] = X.sy[q] / X.sw[q]; else if (X.lo[q] > X.hi[q]) S[q] = (X.lo[q] + X.hi[q]) / 2; else S[q] = ac(S[q], X.lo[q], X.hi[q]); } return S; };
  let van = 0; const X = { sw, sy, lo, hi, DI, ZO }; for (const o of obra) { if (!(++van & 127)) yield; pisar(o, X, o.c.w / 2 + 18 + o.c.llano + Math.min(130, Math.max(14, alcance(o)))); } yield; const alturas = cuajar(X);
  // Lo que se ve bajo el viaducto es el barranco, no el terraplén por el que se rueda
  yield; { const Y = { sw: new Float32Array(N), sy: new Float32Array(N), lo: new Float32Array(N).fill(-1e9), hi: new Float32Array(N).fill(1e9) }, cerca = obra.filter(o => !o.pu && hip(o.p[0] - PUENTE.x, o.p[1] - PUENTE.z) < 330); for (const o of cerca) pisar(o, Y, 74); const V = cuajar(Y); vista = Float32Array.from(alturas); for (let j = 0; j < NZM; j++) for (let i = 0; i < NXM; i++) if (Math.abs(MUNDO.X0 + i * CEL - PUENTE.x) < 170 && Math.abs(MUNDO.Z0 + j * CEL - PUENTE.z) < 170) vista[j * NXM + i] = V[j * NXM + i]; }
  // Firme de cada metro: 1 asfalto, 5 pista de tierra
  yield; for (const c of calles.slice().sort((a, b) => (a.tierra ? 0 : 1) - (b.tierra ? 0 : 1))) for (let k = 0; k < c.P.length - 1; k++) for (const f of [0, .5]) { const x = c.P[k][0] + (c.P[k + 1][0] - c.P[k][0]) * f, z = c.P[k][1] + (c.P[k + 1][1] - c.P[k][1]) * f, R = c.w / 2 + .5; for (let j = Math.floor((z - R - MUNDO.Z0) / FINO); j <= (z + R - MUNDO.Z0) / FINO; j++) for (let i = Math.floor((x - R - MUNDO.X0) / FINO); i <= (x + R - MUNDO.X0) / FINO; i++) if (hip(MUNDO.X0 + (i + .5) * FINO - x, MUNDO.Z0 + (j + .5) * FINO - z) < R && i >= 0 && j >= 0 && i < MXM && j < MZM) mapa[j * MXM + i] = c.tierra && !c.losa ? 5 : 1; }

  /** Pone como calzada el asfalto de un cruce, y solo ese: cada carretera acababa en un medio círculo que en los codos sobresalía por un lado y se quedaba corto por el otro. `ramas`: lo que sigue de cada una, [puntos, medio ancho] */
  const abrir = ({ x: nx, z: nz }, B, ramas, zona, R) => {
    let a = nx - R, b = nx + R, c = nz - R, d = nz + R; for (const [x, z] of B) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, z); d = Math.max(d, z); } const aRama = (x, z) => { let m = 99; for (const [P, w] of ramas) m = Math.min(m, aLinea(P, x, z) - w); return m; };
    for (let j = Math.max(0, Math.floor((c - MUNDO.Z0) / FINO)); j <= Math.min(MZM - 1, (d - MUNDO.Z0) / FINO); j++) for (let i = Math.max(0, Math.floor((a - MUNDO.X0) / FINO)); i <= Math.min(MXM - 1, (b - MUNDO.X0) / FINO); i++) { const x = MUNDO.X0 + (i + .5) * FINO, z = MUNDO.Z0 + (j + .5) * FINO, k = j * MXM + i; if (dentroDe(B, x, z)) mapa[k] = 1; else if (mapa[k] === 1 && hip(x - nx, z - nz) < R && aRama(x, z) > .5) mapa[k] = 0; }
    for (let j = Math.max(0, Math.floor((c - 16 - MUNDO.Z0) / CEL)); j <= Math.min(NZM - 1, (d + 16 - MUNDO.Z0) / CEL); j++) for (let i = Math.max(0, Math.floor((a - 16 - MUNDO.X0) / CEL)); i <= Math.min(NXM - 1, (b + 16 - MUNDO.X0) / CEL); i++) { const x = MUNDO.X0 + i * CEL, z = MUNDO.Z0 + j * CEL, q = j * NXM + i, e = aBorde(B, x, z) * (dentroDe(B, x, z) ? -1 : 1), m = hip(x - nx, z - nz) < R + 10 ? Math.min(e, aRama(x, z)) : Math.min(e, DI[q]); if (m < 18 || DI[q] > 90) { if (m < DI[q] || hip(x - nx, z - nz) < R + 10) DI[q] = m; if (m < 90) ZO[q] ||= zonas.indexOf(zona) + 1; } }
  };
  const alturaDe = R => (x, z) => leer(R, NXM, NZM, (x - MUNDO.X0) / CEL, (z - MUNDO.Z0) / CEL), alto = alturaDe(alturas);
  /** 0 agua, 1 carretera, 4 campo, 5 pista de tierra */
  const en = (x, z) => { const i = Math.floor((x - MUNDO.X0) / FINO), j = Math.floor((z - MUNDO.Z0) / FINO); if (i < 4 || j < 4 || i >= MXM - 4 || j >= MZM - 4) return 0; return mapa[j * MXM + i] || (alto(x, z) > .45 ? 4 : 0); };
  const celda = (x, z) => ac(Math.round((z - MUNDO.Z0) / CEL), 0, NZM - 1) * NXM + ac(Math.round((x - MUNDO.X0) / CEL), 0, NXM - 1);
  /** Metros hasta el borde de la carretera más cercana (99 si no hay) y su zona. `borde` redondea a la celda (falla hasta 3 m); `orilla` afina entre celdas */
  const borde = (x, z) => DI[celda(x, z)], orilla = (x, z) => leer(DI, NXM, NZM, (x - MUNDO.X0) / CEL, (z - MUNDO.Z0) / CEL), zonaDe = (x, z) => zonas[ZO[celda(x, z)] - 1] || null;
  return { calles, nudos, altura: alto, vista: alturaDe(vista), en, borde, orilla, abrir, zonaDe, adentro, natural, enPuente, enCaja, ciudadEn };
}

/** Lo que hay junto a las carreteras: casas, farolas, árboles, rocas, vallas del viaducto. Necesita el plano ya montado */
/** Cuánto hay de colada de lava en un punto, de 0 a 1: la del Volcán y la de El Picón. Acaba en lenguas, no en una raya */
export const colada = (x, z) => {
  const v = hip(x - VOLCAN.x, z - VOLCAN.z), p = hip(x - 440, z + 990); if (v > 1410 && p > 700) return 0; const vaiven = 420 * (ruido(x / 170 + 5, z / 170) - .5) + 120 * (ruido(x / 46 + 5, z / 46) - .5);
  return Math.max(suave(1320, 1020, v + 160 * (ruido(x / 90, z / 90) - .5)) * suave(560, 760, x + vaiven) * suave(-500, -680, z + vaiven), suave(610, 430, p + 150 * (ruido(x / 80 + 2, z / 80) - .5)));
};
/** Metros hacia dentro de la comarca de los pinares. El lindero va y viene: visto desde un alto no puede parecer cortado a regla */
const pinares = (x, z) => x > 700 || z > -480 || z < -2400 || x < -2480 ? -99 : Math.min(560 - x, -640 - z, z + 2215, x + 2320, hip(x - 440, z + 990) - 620) + 230 * (ruido(x / 150 + 2, z / 150) - .5) + 90 * (ruido(x / 48, z / 48 + 3) - .5);
/** Cuánto se cierra el pinar en un punto, de 0 a 1 */
export const espesura = (x, z) => { const d = pinares(x, z); return d <= 0 ? 0 : suave(.36, .56, ruido(x / 210 + 9, z / 210 + 4) * .72 + ruido(x / 70, z / 70 + 8) * .28 + .10) * suave(0, 120, d); };
/** Los árboles del campo son más de veinte mil. En listas de números y no en objetos, el navegador no tiene que recorrerlos cada vez que limpia la memoria. Se leen con `for (const a of arboles)` */
function enListas(L) {
  const n = L.length, F = new Float64Array(n * 6), S = new Uint8Array(n); L.forEach((a, i) => { F.set([a.x, a.y, a.z, a.s, a.rot, a.tinte], i * 6); S[i] = a.sp + (a.flor ? 128 : 0); });
  return { length: n, *[Symbol.iterator]() { for (let i = 0; i < n; i++) { const k = i * 6, a = { sp: S[i] & 127, x: F[k], y: F[k + 1], z: F[k + 2], s: F[k + 3], rot: F[k + 4], tinte: F[k + 5] }; if (S[i] & 128) a.flor = true; yield a; } } };
}

export function* poblar(P, A, { caja, pisa, guardar, cerca, lejano }) {
  const r = azar(8128), edificios = [], farolas = [], macizos = [], arboles = [], hitos = [], C = id => A.calles.filter(c => c.via === id), largo = id => C(id).reduce((a, c) => a + c.largo, 0);
  const punto = (id, s, d = 0) => { for (const c of C(id)) { if (s <= c.largo || c === C(id).at(-1)) return P.puntoCalle(c, Math.min(s, c.largo), d); s -= c.largo; } }, libre = (b, m) => { for (const o of new Set([[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]].flatMap(([u, v]) => cerca(b.x + u * b.hx * b.c + v * b.hz * b.s, b.z - u * b.hx * b.s + v * b.hz * b.c) || []))) if (pisa(b, o, m)) return false; return true; };
  const lejosDeVia = (b, m) => [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [0, 0]].every(([u, v]) => { const x = b.x + u * b.hx * b.c + v * b.hz * b.s, z = b.z - u * b.hx * b.s + v * b.hz * b.c; return A.borde(x, z) > m && P.en(x, z) === 4; });
  const autodromo = montarAutodromo(P, A, { caja, guardar }); macizos.push(...autodromo.macizos);
  const pistas = autodromo.pistas.flatMap(c => c.P), sueltaDePista = (b, m) => !m || pistas.every(p => hip(p[0] - b.x, p[1] - b.z) > m + hip(b.hx, b.hz) * .8);
  // Pueblos: casas de cara a la carretera
  yield; for (const T of PUEBLOS) { const L = largo(T.via), s0 = T.de < 0 ? L + T.de : T.de, s1 = T.a < 0 ? L + T.a : T.a, G = { riscos: [8, 13, 8, 11], torres: [13, 20, 12, 16], darsena: [16, 27, 14, 21], picon: [11, 18, 11, 15], brezal: [8, 13, 9, 12], hangares: [18, 28, 15, 22] }[T.estilo];
    for (const l of [-1, 1]) for (let s = s0; s < s1;) { const w = G[0] + r() * (G[1] - G[0]), d = G[2] + r() * (G[3] - G[2]), q = punto(T.via, s + w / 2), ancho = C(T.via)[0].w / 2, sep = ancho + 5.4 + r() * 2 + d / 2, b = caja(q.x - q.tz * l * sep, q.z + q.tx * l * sep, Math.atan2(l * q.tz, -l * q.tx), w, d); if (r() < .12 || !libre(b, .4) || !lejosDeVia(b, 4.2) || !sueltaDePista(b, T.lejos)) { s += 5; continue; } Object.assign(b, { frente: true, m: -1, barrio: T.estilo, fuera: true }); edificios.push(b); guardar(b); s += w + 1 + (r() < .25 ? 6 : 0); } }
  // Farolas: autopista, pueblos y nudos. En el monte, solo hitos que brillan con los faros
  const pon = (c, s, l, brazo = 3) => { const p = P.puntoCalle(c, s, l * (c.w / 2 + 1.5)); if (A.enPuente(c, [p.x, p.z]) || P.en(p.x, p.z) !== 4 || (cerca(p.x, p.z) || []).some(b => !b.arbol && Math.abs((p.x - b.x) * b.c - (p.z - b.z) * b.s) < b.hx + 1 && Math.abs((p.x - b.x) * b.s + (p.z - b.z) * b.c) < b.hz + 1)) return; farolas.push({ ...p, lado: l, brazo }); };
  const habitado = p => edificios.some(b => hip(b.x - p.x, b.z - p.z) < 34);
  yield; for (const c of A.calles) { if (c.tierra) continue; if (c.zona === 'circuito' && !['dique', 'boxes'].includes(c.via)) continue; /* las pistas tienen sus torres de luz */ const cada = c.zona === 'autopista' ? 42 : c.via === 'pista' ? 1e9 : 34; for (let s = 24, k = 0; s < c.largo - 14; s += cada, k++) { const p = P.puntoCalle(c, s); if (c.zona === 'autopista' || c.via === 'dique' || habitado(p) || (s < 60 || s > c.largo - 60) && c.b.length + c.a.length > 0 && !/\d$/.test(s < 60 ? c.a : c.b)) pon(c, s, k % 2 ? 1 : -1); } if (c.zona !== 'autopista' && c.via !== 'pista') for (let s = 16; s < c.largo - 12; s += 16) for (const l of [-1, 1]) { const p = P.puntoCalle(c, s, l * (c.w / 2 + 1.1)); if (P.en(p.x, p.z) === 4) hitos.push({ ...p, lado: l }); } }
  // Barandilla del viaducto: lo único que no se puede saltar. Maciza hacia fuera, para que a mucha velocidad nadie la cruce de un paso
  const baranda = []; for (const c of A.calles) if (c.via === 'circ') for (let k = 0; k < c.P.length - 1; k++) if (A.enPuente(c, c.P[k]) || A.enPuente(c, c.P[k + 1])) for (const l of [-1, 1]) { const a = P.puntoCalle(c, c.largo * k / (c.P.length - 1), l * (c.w / 2 + 2.7)), e = P.puntoCalle(c, c.largo * (k + 1) / (c.P.length - 1), l * (c.w / 2 + 2.7)), b = { ...caja((a.x + e.x) / 2, (a.z + e.z) / 2, Math.atan2(e.x - a.x, e.z - a.z), 3.6, hip(e.x - a.x, e.z - a.z) + .2), baranda: true }; guardar(b); baranda.push(b); }
  // Lo que se reconoce de lejos: faro, observatorio, molinos y aeródromo. Cada cosa busca sitio llano y es maciza
  const sitio = (x, z, R, paso, nota) => { let m = -1e9, s = [x, z]; for (let a = -R; a <= R; a += paso) for (let b = -R; b <= R; b += paso) { const q = nota(x + a, z + b); if (q > m) { m = q; s = [x + a, z + b]; } } return s; };
  const cuesta = (x, z, d) => { let a = 1e9, b = -1e9; for (const [u, v] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const y = P.altura(x + u * d, z + v * d); a = Math.min(a, y); b = Math.max(b, y); } return b - a; }, solida = (x, z, g, w, d, q) => { const b = { ...caja(x, z, g, w, d), marca: true, m: -1, fuera: true }; guardar(b); macizos.push(b); return { x, z, g, ...q }; }, marcas = { domos: [], molinos: [], hangares: [] };
  { const [x, z] = sitio(-1990, -1300, 260, 20, (x, z) => { const y = P.altura(x, z); return y > 8 && A.borde(x, z) > 24 ? y * .3 - Math.abs(A.adentro(x, z) - 45) - cuesta(x, z, 6) * 3 : -1e6; }); marcas.faro = solida(x, z, 0, 7, 7); }
  yield; for (const [x0, z0, R] of [[-990, -1820, 9], [-920, -1875, 6.5], [-1070, -1885, 7]]) { const [x, z] = sitio(x0, z0, 130, 10, (x, z) => A.borde(x, z) > 26 && !A.enCaja(x, z, 40) && marcas.domos.every(d => hip(d.x - x, d.z - z) > 34) ? P.altura(x, z) * .5 - cuesta(x, z, R) * 5 - hip(x - x0, z - z0) * .1 : -1e6); solida(x, z, Math.PI / 4, R * 1.84, R * 1.84); marcas.domos.push(solida(x, z, 0, R * 1.84, R * 1.84, { R })); }
  yield; for (const [x0, z0] of [[-1830, 40], [-1800, -190], [-1850, -470], [-1790, -700], [-1700, -930], [-1690, 120]]) { const [x, z] = sitio(x0, z0, 90, 15, (x, z) => A.borde(x, z) > 30 ? P.altura(x, z) : -1e6); marcas.molinos.push(solida(x, z, 0, 3.4, 3.4)); }
  { const c = C('pista')[0], l = P.puntoCalle(c, c.largo * .5, 1).x > P.puntoCalle(c, c.largo * .5).x ? -1 : 1; for (const s of [.30, .42, .54]) { const p = P.puntoCalle(c, c.largo * s, l * 43); const k = marcas.hangares.length, h = solida(p.x, p.z, p.rumbo + (l > 0 ? 1 : -1) * Math.PI / 2, 34, 30), u = k % 2 ? 2 : -3, v = 18.4, co = Math.cos(h.g), se = Math.sin(h.g), g = h.g + .5 - k * .4; marcas.hangares.push(h); guardar({ ...caja(p.x + u * co + v * se - Math.sin(g) * 1.2, p.z - u * se + v * co - Math.cos(g) * 1.2, g, 2.4, 8.6), m: -1, fuera: true }); } /* con su avioneta en la puerta */ const p = P.puntoCalle(c, c.largo * .64, l * 40); marcas.torre = solida(p.x, p.z, 0, 5.4, 5.4); }
  // Campos de flores y postes de la luz: van antes que los árboles, que les dejan sitio
  const despejado = (x, z, m) => !(cerca(x, z) || []).some(b => { const dx = x - b.x, dz = z - b.z; return Math.abs(dx * b.c - dz * b.s) < b.hx + m && Math.abs(dx * b.s + dz * b.c) < b.hz + m; }), campos = crearCampos(P, A, despejado), tendido = crearTendido(P, A, despejado);
  yield; for (const L of tendido) for (const p of L) guardar(p.caja = { ...caja(p.x, p.z, p.rumbo, .38, .38), m: -1, fuera: true, blanda: 8, poste: true });
  campos.vinas = crearVinas(P, A, despejado, colada);
  // Árboles: pinos en la cumbre y el pinar, matorral en la costa, casi nada en la lava. Son macizos cerca de la carretera
  const DENSO = { autopista: .30, cumbre: .85, pago: .6, pinar: 1.25, costa: .16, norte: .30, lava: .05, aero: .05, sur: .28, circuito: .05 }, celdas = new Map(), hay = (x, z, d) => { const a = Math.floor(x / 6), b = Math.floor(z / 6); for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) for (const q of celdas.get(i * 4096 + j) || []) if (hip(q.x - x, q.z - z) < d) return true; return false; };
  const plantar = (x, z, zona, e) => {
    const n = ruido(x / 70 + 3, z / 70), q = r(), y = P.altura(x, z); if (y < 3) return; const pe = hip(P.altura(x + 2, z) - y, P.altura(x, z + 2) - y) / 2; if (pe > .8) return; let sp = zona === 'costa' || zona === 'sur' || zona === 'aero' ? (q < .30 ? 3 : 4) : zona === 'lava' ? (q < .3 ? 3 : 4) : n > .62 ? (q < .4 ? 2 : q < .7 ? 3 : 0) : q < .54 ? 0 : q < .92 ? 1 : 4; if (e < 5.5 && sp !== 4) return; if (hay(x, z, sp === 4 ? 2.1 : 4)) return;
    const a = { sp, x, y: y - .15, z, s: (sp === 4 ? .5 + r() * .6 : .74 + r() * .5) * (y > 215 ? .72 : 1), rot: r() * 6.283, tinte: .82 + r() * .36 }; if (sp === 2) { a.flor = zona !== 'lava' && (ruido(x / 64 + 40, z / 64) > .44 || campos.florece(x, z, 34)); if (a.flor) a.s *= .86; } arraigar(a, e);
  }, arraigar = (a, e) => { const { x, z, sp } = a; if (campos.vinas.ocupa(x, z, 1)) return; arboles.push(a); const k = Math.floor(x / 6) * 4096 + Math.floor(z / 6); if (!celdas.has(k)) celdas.set(k, []); celdas.get(k).push(a); if (e >= 26 && sp !== 4) lejano(x, z); /* también los de monte adentro paran el coche */ if (e < 26 && sp !== 4) { const b = { ...caja(x, z, 0, .7, .7), arbol: true, m: -1, fuera: true }; macizos.push(b); guardar(b); } };
  const suelta = (x, z) => { for (let k = 0; k < 8; k++) for (const d of [4, 8]) if (P.en(x + d * Math.cos(k * .785), z + d * Math.sin(k * .785)) !== 4) return false; return true; }; // el campo que rodea a cada ciudad, fuera de sus calles
  const vale = (x, z, m, dentro = false) => P.en(x, z) === 4 && A.borde(x, z) > m && (!A.enCaja(x, z, 20) || dentro && suelta(x, z)) && !campos.florece(x, z, 2.4) && !(cerca(x, z) || []).some(b => !b.arbol && hip(b.x - x, b.z - z) < hip(b.hx, b.hz) + 2.5);
  yield; for (const c of A.calles) if (!c.tierra) for (let s = 6; s < c.largo - 6; s += 4) for (const l of [-1, 1]) for (let k = 0; k < 3; k++) { if (r() > DENSO[c.zona]) continue; const e = 2.4 + r() ** 1.5 * (k ? 62 : 16), p = P.puntoCalle(c, s, l * (c.w / 2 + c.llano + e)); if (vale(p.x, p.z, 2.2)) plantar(p.x, p.z, c.zona, e); }
  // Montes cerrados de pinar: un árbol cada diez metros, y más claros junto a la carretera
  yield; for (let x0 = -2430; x0 < 690; x0 += 10) for (let z0 = -2350; z0 < -480; z0 += 10) { if (z0 === -2350) yield; const x = x0 + r() * 9, z = z0 + r() * 9, q = r(), f = espesura(x, z); if (q > f || A.borde(x, z) < 9 + 60 * (1 - f) + 26 * r() || f < .02 || !vale(x, z, 6, true)) continue; plantar(x, z, 'cumbre', 90); }
  yield; for (let k = 0; k < 18600; k++) { if (!(k & 1023)) yield; const x = MUNDO.X0 + r() * (MUNDO.X1 - MUNDO.X0), z = MUNDO.Z0 + r() * 3200, lava = hip(x - 1330, z + 1500) < 900, n = ruido(x / 150, z / 150), bosque = pinares(x, z) > 20; if (lava || n < (bosque ? .30 : .62) || !vale(x, z, 6, true)) continue; plantar(x, z, bosque ? 'cumbre' : 'norte', 90); }
  // Taludes: donde la cuesta ya no deja crecer un pinar se agarran pinos sueltos y, en lo más empinado, matas. Van al final y con su propio azar, para no mover lo demás
  const t2 = azar(4711); for (const c of A.calles) if (!c.tierra && DENSO[c.zona] >= .28 && c.zona !== 'norte') for (let s = 4; s < c.largo - 4; s += 4) for (const l of [-1, 1]) for (let k = 0; k < 3; k++) {
    const e = 3.4 + t2() ** 1.2 * 66, q = t2(), u = t2(), v = t2(), g = t2(), w = t2(), { x, z } = P.puntoCalle(c, s, l * (c.w / 2 + c.llano + e)), y = P.altura(x, z); if (y < 8 || y > 230) continue; const pe = hip(P.altura(x + 2, z) - y, P.altura(x, z + 2) - y) / 2; if (pe < .72 || pe > 1.75) continue;
    const sp = pe < 1.3 && e > 5.5 && q < .62 ? (u < .6 ? 0 : 1) : 4; if (!vale(x, z, 2.2) || hay(x, z, sp === 4 ? 1.9 : 3.6)) continue; arraigar({ sp, x, y: y - .15 - pe * .22, z, s: sp === 4 ? .6 + v * .7 : .62 + v * .46, rot: g * 6.283, tinte: .82 + w * .36 }, e);
  }
  const plantados = enListas(arboles); celdas.clear(); arboles.length = 0; // otras cuentas de aquí dentro se quedan con la lista entera
  return { edificios, farolas, macizos, arboles: plantados, hitos, baranda, marcas, autodromo, campos, tendido };
}
