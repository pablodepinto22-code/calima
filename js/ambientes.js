import { DIBUJO } from './estilo.js';
// Hora y tiempo de cada circuito. Colores lineales.
// sol: elevación y azimut (este, sur). u: dónde está el sol en la fotografía del cielo. lejos/cerca: color del horizonte de espaldas y de cara al sol.
// suelo/cielo: luz que rebota y luz que cae. foto: multiplicador del cielo. sat: saturación. dens: niebla. expo: exposición. faros, mojado, farolas y noche (ventanas encendidas) y neon (luz bajo los coches): de 0 a 1.
export const AMBIENTES = {
  tarde: {
    cielo: 'cielo_tarde', elev: 47.86, az: [-.62, .7846], u: .5951, color: [1, .90, .74], fuerza: 6.4, lejos: [.50, .545, .63], cerca: [1.02, .90, .76],
    suelo: [.30, .27, .205], cenit: [.50, .56, .67], foto: [1.10, 1.06, 1.0], sat: .84, dens: .00019, expo: 1.35, disco: 1, faros: 0, mojado: 0, farolas: 0, noche: 0, tono: [1.02, 1, .97], contraste: 1,
  },
  ocaso: {
    cielo: 'cielo_ocaso', elev: 13, az: [-.86, .51], u: .6046, color: [1, .62, .32], fuerza: 5.6, lejos: [.44, .36, .46], cerca: [2.3, 1.22, .55],
    suelo: [.26, .17, .13], cenit: [.36, .37, .56], foto: [.82, .72, .74], sat: 1.12, dens: .00026, expo: 1.40, disco: .8, faros: .55, mojado: 0, farolas: .55, noche: .35, neon: .45, tono: [1.05, .99, .93], contraste: 1.05,
  },
  bruma: {
    cielo: 'cielo_bruma', elev: 52, az: [-.5, .866], u: .6193, color: [.93, .97, 1], fuerza: 1.15, lejos: [.56, .62, .65], cerca: [.74, .78, .78],
    suelo: [.17, .19, .15], cenit: [.62, .69, .74], foto: [.80, .84, .86], sat: .9, dens: .0036, expo: 1.32, disco: 0, faros: .7, mojado: .85, farolas: 0, noche: 0, neon: .30, tono: [.96, 1.01, 1.0], contraste: 1.04,
  },
  noche: {
    cielo: 'cielo_noche', elev: 40, az: [.55, .835], u: .558, color: [.55, .70, 1], fuerza: .5, lejos: [.060, .046, .056], cerca: [.125, .078, .062],
    suelo: [.066, .044, .027], cenit: [.050, .058, .092], foto: [.030, .040, .070], sat: 1, dens: .00034, expo: 1.55, disco: 0, faros: 1, mojado: .78, farolas: 1, noche: 1, neon: .85, tono: [1.01, 1, 1.0], contraste: 1.06,
  },
  lluvia: {
    cielo: 'cielo_noche', elev: 40, az: [.55, .835], u: .558, color: [.55, .70, 1], fuerza: .32, lejos: [.085, .062, .068], cerca: [.15, .085, .070],
    suelo: [.060, .046, .044], cenit: [.058, .060, .092], foto: [.036, .040, .066], sat: 1, dens: .00080, expo: 1.50, disco: 0, faros: 1, mojado: 1, farolas: .85, noche: 1, neon: 1, lluvia: 1, tono: [.99, 1, 1.03], contraste: 1.08,
  },
  // Polvo del desierto: el sol es un disco pálido, el aire tira a naranja y se ve poco más allá de dos curvas
  calima: {
    cielo: 'cielo_calima', elev: 24, az: [-.86, .51], u: .6046, color: [1, .62, .34], fuerza: 1.7, lejos: [.50, .31, .17], cerca: [1.02, .60, .28],
    suelo: [.24, .16, .10], cenit: [.52, .38, .27], foto: [.80, .56, .36], sat: .95, dens: .0040, expo: 1.32, disco: 0, faros: 1, mojado: 0, farolas: .8, noche: .55, neon: .6, polvo: 1, tono: [1.05, .99, .90], contraste: 1.06,
  },
  // Fuera de la ciudad: luna alta, aire limpio y asfalto seco. Se mezcla con el de la carrera según dónde esté la cámara
  sierra: {
    cielo: 'cielo_noche', elev: 40, az: [.55, .835], u: .558, color: [.58, .74, 1], fuerza: 2.5, lejos: [.080, .105, .180], cerca: [.185, .165, .205],
    suelo: [.050, .056, .070], cenit: [.125, .165, .285], foto: [.050, .070, .125], sat: 1, dens: .00015, expo: 1.75, disco: 0, faros: 1, mojado: .10, farolas: 1, noche: 1, neon: .6, tono: [.97, 1, 1.05], contraste: 1.05,
  },
};
// Luz de la versión realista: una luz principal fuerte y con dirección, relleno frío del cielo y sombras que siguen teniendo detalle
if (!DIBUJO) for (const [k, v] of Object.entries({
  tarde: { fuerza: 9.6, color: [1, .87, .68], cenit: [.36, .47, .68], suelo: [.25, .215, .165], lejos: [.46, .56, .70], cerca: [1.02, .92, .78], foto: [1.0, 1.02, 1.06], sat: 1.08, dens: .00013, expo: .98 },
  ocaso: { fuerza: 9.0, color: [1, .55, .25], cenit: [.27, .32, .54], suelo: [.24, .15, .105], lejos: [.32, .30, .44], cerca: [2.1, 1.05, .44], foto: [.70, .64, .70], sat: 1.2, dens: .00018, expo: .94, tono: [1.02, .995, .97] },
  bruma: { fuerza: 1.5, cenit: [.54, .62, .70], suelo: [.15, .17, .14], dens: .0030, expo: 1.04, sat: 1 },
  noche: { fuerza: 1.15, color: [.50, .68, 1], cenit: [.046, .066, .125], suelo: [.040, .034, .034], lejos: [.044, .046, .076], cerca: [.105, .076, .082], foto: [.026, .042, .086], dens: .00026, expo: 1.42, neon: .36, tono: [1, 1, 1.02] },
  lluvia: { fuerza: .7, color: [.50, .68, 1], cenit: [.050, .068, .120], suelo: [.042, .038, .042], lejos: [.060, .058, .086], cerca: [.125, .085, .088], foto: [.030, .042, .078], dens: .00070, expo: 1.40, neon: .42 },
  calima: { expo: 1.05, dens: .0034, fuerza: 2.4 },
  sierra: { fuerza: 3.4, color: [.52, .70, 1], cenit: [.095, .140, .270], suelo: [.038, .044, .060], lejos: [.058, .086, .160], foto: [.040, .062, .125], expo: 1.42, neon: .4 },
})) Object.assign(AMBIENTES[k], v);
// Paleta de cada ambiente: noches de verdad, en las que manda la luz de las farolas, los rótulos y los faros; de día, cielos vivos
if (DIBUJO) for (const [k, v] of Object.entries({
  tarde: { lejos: [.50, .72, .92], cerca: [.92, .94, .92], suelo: [.42, .39, .33], cenit: [.50, .55, .62], foto: [1, 1, 1], sat: 1.05, dens: .00016, fuerza: 5.8, color: [1, .93, .78], expo: 1.12, tono: [1, 1, 1], contraste: 1 },
  ocaso: { lejos: [.62, .34, .52], cerca: [1.7, .86, .42], suelo: [.40, .24, .26], cenit: [.52, .40, .72], foto: [.8, .8, .8], sat: 1.05, fuerza: 5.2, expo: 1.15, tono: [1, 1, 1], contraste: 1 },
  bruma: { lejos: [.56, .68, .70], cerca: [.72, .80, .80], suelo: [.28, .33, .28], cenit: [.66, .78, .84], foto: [.75, .8, .8], dens: .0026, fuerza: 1.5, expo: 1.12, tono: [1, 1, 1], contraste: 1 },
  calima: { lejos: [.62, .36, .20], cerca: [1.05, .64, .32], suelo: [.40, .26, .18], cenit: [.62, .44, .34], foto: [.78, .70, .62], sat: 1, dens: .0032, fuerza: 1.8, expo: 1.15, tono: [1, 1, 1], contraste: 1 },
  noche: { lejos: [.040, .036, .110], cerca: [.120, .055, .125], suelo: [.050, .036, .070], cenit: [.078, .092, .205], foto: [.085, .100, .190], sat: .95, fuerza: .5, mojado: .9, neon: 1, expo: 1.62, tono: [1, 1, 1], contraste: 1.05 },
  lluvia: { lejos: [.050, .048, .115], cerca: [.130, .065, .135], suelo: [.050, .040, .072], cenit: [.080, .090, .195], foto: [.075, .088, .165], sat: .95, fuerza: .35, dens: .0008, expo: 1.62, tono: [1, 1, 1], contraste: 1.05 },
  sierra: { lejos: [.050, .080, .200], cerca: [.130, .115, .230], suelo: [.044, .054, .092], cenit: [.105, .150, .350], foto: [.110, .150, .280], sat: 1, fuerza: 1.7, expo: 1.45, tono: [1, 1, 1], contraste: 1.03 },
})) Object.assign(AMBIENTES[k], v);
// Mezcla dos ambientes: k 0 el primero, 1 el segundo. Escribe en `sal` para no crear nada en cada fotograma
export function mezclar(a, b, k, sal) {
  for (const c in b) { const u = a[c] ?? 0, v = b[c]; if (typeof v === 'number') sal[c] = u + (v - u) * k; else if (Array.isArray(v)) { sal[c] ||= []; for (let i = 0; i < v.length; i++) sal[c][i] = u[i] + (v[i] - u[i]) * k; } else sal[c] = u; }
  sal.lluvia = a.lluvia || 0; if (a.lluvia) { sal.mojado = a.mojado; sal.dens = Math.max(a.dens, sal.dens); } /* si llueve, llueve en toda la isla: el coche resbala igual */ sal.polvo = a.polvo || 0; return sal;
}
