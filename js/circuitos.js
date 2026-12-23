// Los circuitos de CALIMA. Todos son inventados. Se corren con el interior a la izquierda.
// puntos: x, altura, z, ancho y zona desde ese punto (metros; x este, z sur).
// cebras, vallas [metro, lado], muelle [desde, hasta], gruas, faro y bajada se miden desde el origen del trazado.
// atajos: metro de salida y de entrada, lado por el que nacen (y por el que vuelven, si es otro), ancho y firme.
// derrumbes: estructuras que caen a la calzada al golpear uno de sus apoyos, y en qué metro están.
// rasgos: cambios del relieve por zona sobre los de terreno.js.

export const CIRCUITOS = {
  isla: {
    nombre: 'Vuelta a la isla', texto: 'Puerto, cumbre y costa en una tarde de sol', ambiente: 'tarde', paisaje: 'pinar', vueltas: 2,
    cebras: [330, 760, 905, 1130], vallas: [[1480, 1], [2480, -1], [3560, -1], [4300, -1]], muelle: [330, 640], gruas: [390, 500, 600], faro: 5190, bajada: 3020,
    volcan: { x: 60, z: -2650, radio: 1700, alto: 690, humo: true },
    derrumbes: [{ s: 1310, tipo: 'andamio' }, { s: 780, tipo: 'deposito' }, { s: 2160, tipo: 'troncos' }],
    atajos: [
      { nombre: 'Callejón de la Marea', de: 960, a: 1240, lado: 1, ancho: 10, firme: 'cemento' },
      { nombre: 'Vereda del Pinar', de: 2300, a: 2700, lado: -1, ancho: 10, firme: 'tierra' },
      { nombre: 'Barranco Hondo', de: 3600, a: 4140, lado: -1, ladoFin: 1, ancho: 10, firme: 'tierra' },
    ],
    puntos: [
    [-430, 4, 318, 17, 'puerto'], [-200, 4, 322, 17, 'puerto'], [20, 4, 306, 17, 'puerto'],
    [220, 4, 300, 17, 'puerto'], [385, 5, 268, 16, 'ciudad'], [470, 8, 165, 16, 'ciudad'],
    [462, 12, 50, 15, 'ciudad'], [530, 16, -55, 15, 'ciudad'], [655, 20, -120, 15, 'ciudad'],
    [765, 27, -225, 15, 'puente'], [812, 35, -370, 15, 'puente'], [775, 43, -520, 15, 'montana'],
    [640, 52, -600, 14, 'montana'], [490, 61, -545, 14, 'montana'], [365, 70, -560, 14, 'montana'],
    [340, 78, -680, 14, 'montana'], [420, 85, -790, 14, 'montana'], [345, 92, -890, 14, 'montana'],
    [180, 98, -860, 14, 'montana'], [40, 100, -770, 14, 'tunel'], [-110, 97, -720, 14, 'tunel'],
    [-260, 91, -760, 14, 'montana'], [-385, 83, -860, 14, 'montana'], [-505, 74, -835, 14, 'montana'],
    [-510, 66, -715, 14, 'montana'], [-425, 58, -600, 14, 'montana'], [-470, 50, -480, 14, 'montana'],
    [-610, 41, -470, 14, 'montana'], [-745, 32, -520, 14, 'montana'], [-845, 23, -430, 14, 'costa'],
    [-835, 15, -285, 15, 'costa'], [-870, 9, -130, 16, 'costa'], [-885, 5, 40, 16, 'costa'],
    [-825, 4, 195, 16, 'costa'], [-670, 4, 295, 17, 'puerto'],
    ],
  },
  lava: {
    nombre: 'Mar de lava', texto: 'Curvas rápidas entre conos negros al ponerse el sol', ambiente: 'ocaso', paisaje: 'malpais', vueltas: 2,
    cebras: [170], vallas: [[980, 1], [2350, -1], [3900, 1]], faro: 640, bajada: 2900, caserio: 40,
    volcan: { x: -520, z: -2350, radio: 1500, alto: 520, humo: true },
    rasgos: { montana: { sube: 0, d0: 150, d1: 330, roca: .62, dentro: .8 }, lava: { sube: .1, d0: 170, d1: 340, roca: .34, dentro: .32 }, tunel: { sube: 14, d0: 220, d1: 420, roca: .5, dentro: .7 }, ciudad: { sube: 0, d0: 90, d1: 200, roca: .1, dentro: .3 } },
    derrumbes: [{ s: 1500, tipo: 'tolva' }, { s: 4700, tipo: 'deposito' }],
    atajos: [
      { nombre: 'Camino del Picón', de: 2040, a: 2520, lado: -1, ladoFin: 1, ancho: 11, firme: 'tierra' },
      { nombre: 'Paso de la Colada', de: 3060, a: 3660, lado: 1, ancho: 11, firme: 'tierra' },
    ],
    puntos: [
      [-420, 8, 300, 17, 'ciudad'], [-200, 8, 318, 17, 'ciudad'], [20, 8, 330, 17, 'costa'], [240, 9, 322, 17, 'costa'], [460, 10, 290, 17, 'costa'], [680, 12, 262, 17, 'lava'],
      [880, 15, 205, 17, 'lava'], [1010, 20, 70, 17, 'lava'], [1000, 27, -110, 17, 'lava'], [860, 35, -225, 17, 'lava'], [680, 43, -215, 16, 'montana'], [540, 50, -130, 16, 'montana'],
      [390, 55, -110, 16, 'montana'], [265, 58, -210, 16, 'tunel'], [150, 58, -330, 16, 'tunel'], [-20, 55, -370, 16, 'montana'], [-190, 50, -300, 16, 'montana'], [-330, 44, -190, 16, 'lava'],
      [-500, 38, -170, 16, 'lava'], [-640, 33, -270, 16, 'lava'], [-790, 28, -350, 16, 'lava'], [-960, 22, -300, 17, 'lava'], [-1030, 16, -140, 17, 'lava'], [-960, 12, 20, 17, 'costa'],
      [-820, 9, 110, 17, 'costa'], [-720, 8, 220, 17, 'costa'], [-590, 8, 285, 17, 'ciudad']
    ],
  },
  niebla: {
    nombre: 'Laurisilva', texto: 'Horquillas estrechas en un bosque mojado y con niebla', ambiente: 'bruma', paisaje: 'niebla', vueltas: 2,
    cebras: [], vallas: [[260, -1], [2700, 1]], bajada: 2420, caserio: 14,
    rasgos: { montana: { sube: 0, d0: 240, d1: 560, roca: 1.05, dentro: .75 }, puente: { fijo: 62, d0: 200, d1: 460, roca: .5, dentro: 0 }, ciudad: { sube: 0, d0: 160, d1: 420, roca: .2, dentro: .4 } },
    derrumbes: [{ s: 600, tipo: 'troncos' }, { s: 2400, tipo: 'troncos' }],
    atajos: [
      { nombre: 'Atajo del Leñador', de: 1100, a: 1440, lado: 1, ancho: 9, firme: 'tierra' },
      { nombre: 'Pista Vieja', de: 3660, a: 4080, lado: -1, ancho: 9, firme: 'tierra' },
    ],
    puntos: [
      [-300, 92, 330, 15, 'montana'], [-130, 92, 345, 15, 'montana'], [50, 93, 325, 15, 'montana'], [230, 95, 335, 15, 'montana'], [395, 98, 290, 14, 'montana'], [440, 102, 165, 14, 'montana'],
      [350, 107, 85, 14, 'montana'], [215, 111, 95, 14, 'montana'], [115, 115, 30, 14, 'montana'], [170, 120, -70, 14, 'montana'], [300, 124, -75, 14, 'puente'], [430, 128, -95, 14, 'montana'],
      [490, 133, -200, 14, 'montana'], [405, 139, -290, 14, 'montana'], [270, 144, -265, 14, 'montana'], [140, 149, -250, 14, 'montana'], [60, 154, -340, 14, 'montana'], [-60, 157, -420, 14, 'montana'],
      [-190, 156, -370, 14, 'montana'], [-205, 151, -240, 14, 'montana'], [-110, 146, -150, 14, 'montana'], [-95, 141, -30, 14, 'montana'], [-205, 135, 30, 14, 'montana'], [-320, 129, -40, 14, 'montana'],
      [-400, 122, -150, 14, 'montana'], [-530, 115, -165, 14, 'montana'], [-610, 109, -60, 14, 'montana'], [-560, 103, 65, 14, 'montana'], [-450, 98, 130, 14, 'montana'], [-440, 94, 255, 15, 'montana']
    ],
  },
  noche: {
    nombre: 'Puerto de noche', texto: 'Avenidas, muelle y túnel bajo las farolas', ambiente: 'noche', paisaje: 'pinar', vueltas: 3,
    cebras: [180, 520, 1060, 1500, 1980, 2760, 3120, 3480], vallas: [[640, 1], [1240, -1], [1830, 1], [2900, -1]], muelle: [80, 420], gruas: [120, 230, 340], faro: 4080, bajada: 2660, caserio: 60, lejos: 5000, centro: [0, 9999],
    rasgos: { tunel: { sube: 20, d0: 160, d1: 380, roca: .6, dentro: .9 }, ciudad: { sube: 0, d0: 190, d1: 420, roca: .02, dentro: .15 } },
    derrumbes: [{ s: 480, tipo: 'contenedores' }, { s: 1950, tipo: 'deposito' }, { s: 2700, tipo: 'andamio' }],
    atajos: [
      { nombre: 'Calle de las Redes', de: 880, a: 1300, lado: -1, ancho: 10, firme: 'cemento' },
      { nombre: 'Patio de Almacenes', de: 1700, a: 2100, lado: -1, ancho: 10, firme: 'cemento' },
      { nombre: 'Bajada del Farero', de: 3180, a: 3660, lado: -1, ancho: 10, firme: 'cemento' },
    ],
    puntos: [
      [-420, 4, 300, 19, 'puerto'], [-180, 4, 300, 19, 'puerto'], [60, 4, 300, 19, 'puerto'], [300, 4, 300, 19, 'puerto'], [500, 4, 296, 19, 'puerto'], [575, 5, 235, 18, 'ciudad'],
      [580, 7, 110, 18, 'ciudad'], [545, 9, 45, 18, 'ciudad'], [420, 10, 30, 18, 'ciudad'], [355, 11, -30, 18, 'ciudad'], [360, 13, -160, 18, 'ciudad'], [425, 15, -215, 18, 'ciudad'],
      [560, 17, -225, 18, 'ciudad'], [625, 19, -290, 18, 'ciudad'], [610, 22, -420, 17, 'ciudad'], [520, 25, -480, 17, 'ciudad'], [360, 27, -480, 17, 'tunel'], [190, 28, -475, 17, 'tunel'],
      [60, 27, -430, 17, 'ciudad'], [-60, 25, -350, 17, 'ciudad'], [-190, 23, -310, 17, 'ciudad'], [-330, 21, -330, 17, 'ciudad'], [-460, 19, -400, 17, 'ciudad'], [-600, 16, -390, 17, 'ciudad'],
      [-660, 13, -290, 17, 'ciudad'], [-640, 11, -160, 18, 'ciudad'], [-540, 9, -90, 18, 'ciudad'], [-500, 7, 10, 18, 'ciudad'], [-570, 6, 100, 18, 'costa'], [-640, 5, 190, 19, 'costa'], [-570, 4, 280, 19, 'puerto']
    ],
  },
};
