// Hora y tiempo de cada circuito. Colores lineales.
// sol: elevación y azimut (este, sur). u: dónde está el sol en la fotografía del cielo. lejos/cerca: color del horizonte de espaldas y de cara al sol.
// relleno: cuánto se sube la luz del cielo en lo mate (sin tocar los reflejos), para que la sombra tenga detalle.
// clave: la luz que llega a la cámara en un sitio abierto (logaritmo). Donde llega menos, como en una calle honda, se abre algo la pupila; abre: cuánto.
// Con el sol bajo, `az` apunta a lo largo de las avenidas de Las Torres y La Dársena: con treinta grados de diferencia no entraba en ninguna calle.
// suelo/cielo: luz que rebota y luz que cae. foto: multiplicador del cielo. espejo: cuánto de esa luz, por colores, llega a los reflejos (toda, si no se dice). sat: saturación. dens: niebla. expo: exposición. faros, mojado, farolas y noche (ventanas encendidas) y neon (luz bajo los coches): de 0 a 1. cine: color apagado y sombra azul, como en un día cubierto.
export const AMBIENTES = {
  tarde: {
    cielo: 'cielo_tarde', elev: 47.86, az: [-.62, .7846], u: .5951, color: [1, .90, .74], fuerza: 6.4, lejos: [.50, .545, .63], cerca: [1.02, .90, .76],
    suelo: [.30, .27, .205], cenit: [.50, .56, .67], foto: [1.10, 1.06, 1.0], sat: .84, dens: .00019, expo: 1.35, disco: 1, faros: 0, mojado: 0, farolas: 0, noche: 0, tono: [1.02, 1, .97], contraste: 1,
  },
  ocaso: {
    cielo: 'cielo_ocaso', elev: 13, az: [-1, .012], u: .606, color: [1, .62, .32], fuerza: 5.6, lejos: [.44, .36, .46], cerca: [2.3, 1.22, .55],
    suelo: [.26, .17, .13], cenit: [.36, .37, .56], foto: [.82, .72, .74], sat: 1.12, dens: .00026, expo: 1.40, disco: .4, faros: .55, mojado: 0, farolas: .55, noche: .35, neon: .28, tono: [1.05, .99, .93], contraste: 1.05,
  },
  // Nubes rotas y sol bajo: la carretera brilla a contraluz y las sombras la cruzan de lado a lado
  claros: {
    cielo: 'cielo_claros', elev: 13.5, az: [-1, .012], u: .7010, color: [1, .80, .56], fuerza: 9.4, lejos: [.55, .54, .565], cerca: [1.24, 1.07, .95],
    suelo: [.158, .138, .118], cenit: [.315, .32, .365], foto: [1.39, 1.27, 1.39], espejo: [.62, .51, .41], sat: 1.4, dens: .00035, expo: .95, cine: 1, disco: .55, faros: .25, mojado: 0, frio: .78, farolas: .15, noche: .10, neon: 0, tono: [1.0, 1, 1.01], contraste: 1.17, relleno: 1.0, nubes: .92, clave: -1.35, abre: .75,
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
for (const [k, v] of Object.entries({
  tarde: { fuerza: 11, color: [1, .86, .66], cenit: [.41, .485, .62], suelo: [.28, .24, .185], lejos: [.46, .56, .70], cerca: [1.02, .92, .78], foto: [2.9, 3.05, 2.95] /* el cielo da tanta luz como el suelo al sol, no menos */, sat: .88, dens: .00013, expo: 1.18, tono: [1.02, 1, .98], contraste: 1.10, relleno: 1.02, nubes: .78, clave: -1.15 },
  ocaso: { fuerza: 9.0, color: [1, .55, .25], cenit: [.30, .315, .49], suelo: [.24, .165, .105], lejos: [.27, .22, .35], cerca: [1.35, .62, .26], foto: [.62, .40, .41], sat: 1.25, dens: .00018, expo: 1.10, tono: [1.05, 1.0, .92], contraste: 1.09, relleno: 1.02, nubes: .80, clave: -1.6 },
  bruma: { fuerza: 1.5, cenit: [.54, .62, .70], suelo: [.15, .17, .14], dens: .0030, expo: 1.04, sat: 1 },
  noche: { fuerza: 1.15, color: [.50, .68, 1], cenit: [.046, .066, .125], suelo: [.040, .034, .034], lejos: [.044, .046, .076], cerca: [.105, .076, .082], foto: [.026, .042, .086], dens: .00026, expo: 1.56, neon: .36, tono: [1, 1, 1.02] },
  lluvia: { fuerza: .7, color: [.50, .68, 1], cenit: [.050, .068, .120], suelo: [.042, .038, .042], lejos: [.060, .058, .086], cerca: [.125, .085, .088], foto: [.030, .042, .078], dens: .00070, expo: 1.52, neon: .42 },
  calima: { expo: 1.05, dens: .0034, fuerza: 2.4 },
  sierra: { fuerza: 3.4, color: [.52, .70, 1], cenit: [.095, .140, .270], suelo: [.038, .044, .060], lejos: [.058, .086, .160], foto: [.040, .062, .125], expo: 1.54, neon: .4 },
})) Object.assign(AMBIENTES[k], v);
// Mezcla dos ambientes: k 0 el primero, 1 el segundo. Escribe en `sal` para no crear nada en cada fotograma
export function mezclar(a, b, k, sal) {
  for (const c in b) { const u = a[c] ?? 0, v = b[c]; if (typeof v === 'number') sal[c] = u + (v - u) * k; else if (Array.isArray(v)) { sal[c] ||= []; for (let i = 0; i < v.length; i++) sal[c][i] = u[i] + (v[i] - u[i]) * k; } else sal[c] = u; }
  sal.lluvia = a.lluvia || 0; if (a.lluvia) { sal.mojado = a.mojado; sal.dens = Math.max(a.dens, sal.dens); } /* si llueve, llueve en toda la isla: el coche resbala igual */ sal.polvo = a.polvo || 0; return sal;
}
