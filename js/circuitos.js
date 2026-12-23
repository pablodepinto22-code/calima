// Los circuitos de CALIMA. Todos son inventados. Se corren con el interior a la izquierda.
// puntos: x, altura, z, ancho y zona desde ese punto (metros; x este, z sur).
// cebras, vallas [metro, lado], muelle [desde, hasta], gruas, faro y bajada se miden desde el origen del trazado.
// atajos: metro de salida y de entrada, lado por el que nacen (y por el que vuelven, si es otro), ancho y firme.
// derrumbes: estructuras que caen a la calzada al golpear uno de sus apoyos, y en qué metro están.
// estilo: aspecto de la ciudad (ciudad.js). arcos y viaducto: tramos con pórticos de luz y con tranvía elevado. nucleo: dónde están las torres más altas.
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
    nombre: 'La Dársena', texto: 'Muelles, naves y túnel bajo los focos del puerto', ambiente: 'noche', estilo: 'darsena', nucleo: [-250, -200], paisaje: 'pinar', vueltas: 3, pasarelas: [620, 1180, 1620, 2460, 2860, 3440, 3900], porticos: [[70, 1], [205, 1], [345, 1], [3985, 1]], cargueros: [[150, 1, 0], [330, 1, 1]],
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
  torres: {
    nombre: 'Las Torres', texto: 'Avenidas entre rascacielos, pantallas y suelo mojado', ambiente: 'lluvia', paisaje: 'pinar', vueltas: 3, estilo: 'torres', semilla: 23, nucleo: [-60, -80],
    cebras: [150, 470, 1010, 1480, 1900, 2450, 2900], vallas: [], bajada: 1500, caserio: 0, lejos: 5000, arcos: [[230, 440]], viaducto: [1650, 2180],
    rasgos: { ciudad: { sube: 0, d0: 230, d1: 470, roca: 0, dentro: .02 } },
    derrumbes: [{ s: 560, tipo: 'andamio' }, { s: 1300, tipo: 'contenedores' }, { s: 2860, tipo: 'andamio' }],
    atajos: [
      { nombre: 'Pasaje de los Espejos', de: 660, a: 1200, lado: -1, ancho: 11, firme: 'cemento' },
      { nombre: 'Bajo la Línea', de: 1440, a: 1860, lado: -1, ancho: 11, firme: 'cemento' },
      { nombre: 'Galería Norte', de: 2220, a: 2760, lado: -1, ancho: 11, firme: 'cemento' },
    ],
    puntos: [
      [-430, 6, 262, 20, 'ciudad'], [-220, 6, 264, 20, 'ciudad'], [0, 6, 262, 20, 'ciudad'], [220, 6, 258, 20, 'ciudad'], [390, 6, 236, 19, 'ciudad'], [452, 7, 150, 18, 'ciudad'], [452, 8, 20, 18, 'ciudad'], [440, 9, -90, 18, 'ciudad'],
      [355, 10, -152, 18, 'ciudad'], [235, 10, -156, 18, 'ciudad'], [152, 10, -212, 18, 'ciudad'], [140, 11, -320, 18, 'ciudad'], [62, 12, -398, 18, 'ciudad'], [-80, 12, -404, 19, 'ciudad'], [-230, 12, -398, 19, 'ciudad'], [-312, 11, -322, 18, 'ciudad'],
      [-318, 10, -205, 18, 'ciudad'], [-392, 9, -132, 18, 'ciudad'], [-512, 8, -122, 18, 'ciudad'], [-592, 7, -44, 18, 'ciudad'], [-606, 6, 84, 18, 'ciudad'], [-560, 6, 206, 19, 'ciudad'],
    ],
  },
  riscos: {
    nombre: 'Los Riscos', texto: 'Cuestas y horquillas entre casas de colores', ambiente: 'noche', paisaje: 'pinar', vueltas: 2, estilo: 'riscos', semilla: 57,
    cebras: [], vallas: [], bajada: 1760, caserio: 0, lejos: 5000,
    rasgos: { ciudad: { sube: 0, d0: 130, d1: 330, roca: .10, dentro: .55 } },
    derrumbes: [{ s: 380, tipo: 'deposito' }, { s: 1330, tipo: 'andamio' }, { s: 2210, tipo: 'deposito' }],
    atajos: [
      { nombre: 'Callejón de la Buganvilla', de: 600, a: 1080, lado: -1, ancho: 9, firme: 'cemento' },
      { nombre: 'Patio de Lavaderos', de: 1620, a: 2040, lado: 1, ancho: 9, firme: 'cemento' },
      { nombre: 'Bajada del Horno', de: 2400, a: 2760, lado: 1, ancho: 9, firme: 'cemento' },
    ],
    puntos: [
      [-330, 8, 290, 15, 'ciudad'], [-170, 8, 296, 15, 'ciudad'], [0, 9, 290, 15, 'ciudad'], [160, 11, 268, 15, 'ciudad'], [285, 15, 205, 14, 'ciudad'], [330, 20, 90, 14, 'ciudad'], [275, 26, -10, 14, 'ciudad'], [160, 32, -20, 14, 'ciudad'],
      [70, 37, 45, 14, 'ciudad'], [-35, 43, 90, 14, 'ciudad'], [-130, 49, 40, 14, 'ciudad'], [-120, 55, -65, 14, 'ciudad'], [-10, 61, -125, 14, 'ciudad'], [120, 67, -150, 14, 'ciudad'], [190, 72, -240, 14, 'ciudad'], [130, 76, -335, 14, 'ciudad'],
      [0, 78, -340, 14, 'ciudad'], [-125, 75, -290, 14, 'ciudad'], [-245, 69, -270, 14, 'ciudad'], [-340, 61, -190, 14, 'ciudad'], [-300, 53, -80, 14, 'ciudad'], [-345, 45, 20, 14, 'ciudad'], [-465, 36, 50, 14, 'ciudad'], [-540, 26, 140, 14, 'ciudad'], [-480, 15, 245, 15, 'ciudad'],
    ],
  },
};
