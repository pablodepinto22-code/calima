// Las seis bandas por dentro y por fuera: su emblema, a qué se dedican y cómo corren. El emblema es el mismo en el mapa, en la calle, en las copas y en los resultados.
// Cada uno tiene su propia silueta, para distinguirlo también en pequeño y sin ver los colores. Solo datos y dibujo.
const disco = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0-${2 * r} 0z`;
const TINTA = '#17131f', BLANCO = '#fff8ea';

/** En una caja de 64 por 64. forma: la silueta. fondo: su color. capas: [trazado, color, grosor del trazo; sin grosor va relleno] */
export const EMBLEMAS = {
  // Escudo con tres peñas y la escalera que las sube
  risco: { fondo: '#ff4f6d', forma: 'M32 3L58 10V33C58 47 47 56 32 61C17 56 6 47 6 33V10Z', capas: [
    ['M10 41L22 20L29 31L37 14L54 41C50 49 42 54 32 57C22 54 14 49 10 41Z', BLANCO], ['M37 14L43 24L38 27L35 22L31 27Z', '#ff4f6d'], ['M22 20L26 26L22 29L18 27Z', '#ff4f6d'], ['M16 47H25V42H33V37H41V32H49', TINTA, 3.4],
  ] },
  // Salvavidas con un ancla y el agua del puerto
  bajamar: { fondo: '#ffd93b', forma: disco(32, 32, 29), capas: [
    [disco(32, 32, 22), '#12455c'], ['M12 41C17 37 21 45 27 41S37 45 42 41S49 41 52 41C48 50 41 54 32 54S16 50 12 41Z', '#2fa6c4'], [disco(32, 18, 4.2), BLANCO, 3.4], ['M32 22V49M23 28H41M19 38C20 45 25 49 32 49S44 45 45 38', BLANCO, 4.2], ['M32 3V10M32 54V61M3 32H10M54 32H61', TINTA, 4],
  ] },
  // Rombo con un pino entre dos bancos de niebla
  brezo: { fondo: '#8fdc5a', forma: 'M32 2L62 32L32 62L2 32Z', capas: [
    ['M32 9L55 32L32 55L9 32Z', '#173d2c'], ['M32 12L42 25H37L46 36H39L48 46H16L25 36H18L27 25H22Z', '#8fdc5a'], ['M29.5 45H34.5V53H29.5Z', '#8fdc5a'], ['M12 33H29M35 33H44M19 41H38M43 41H46', BLANCO, 3.2],
  ] },
  // Hexágono con tres rachas de viento en punta de flecha
  alisios: { fondo: '#2fb4ff', forma: 'M17 5H47L62 32L47 59H17L2 32Z', capas: [
    ['M21 12H43L54 32L43 52H21L10 32Z', '#0d2a55'], ['M15 25H38A5.5 5.5 0 1 0 32.5 19.5M13 33H46M17 41H37A5.5 5.5 0 1 1 31.5 46.5', BLANCO, 4], ['M43 25L54 33L43 41L46 33Z', '#2fb4ff'],
  ] },
  // Volcán en erupción: la silueta es la propia montaña
  picon: { fondo: '#ff8a1e', forma: 'M21 6H43L61 52L55 60H9L3 52Z', capas: [
    ['M24 30H40L54 54H10Z', '#2a1712'], ['M28 30H36L38 39L35 47L32 41L29 50L26 39Z', '#ffd23b'], ['M32 9C33 15 41 17 40 24C40 28 37 30 32 30S24 28 24 23C24 19 27 18 28 15C29 18 30 19 31 20C31 16 31 12 32 9Z', '#c8230f'], ['M32 20C34 23 36 23 35 26C35 28 34 29 32 29S29 28 29 26C29 24 31 23 32 20Z', '#ffd23b'],
  ] },
  // Señal de carretera: una recta hasta el horizonte y el cero del kilómetro
  cero: { fondo: '#b592ff', forma: 'M10 4H54A6 6 0 0 1 60 10V54A6 6 0 0 1 54 60H10A6 6 0 0 1 4 54V10A6 6 0 0 1 10 4Z', capas: [
    ['M10 10H54V54H10Z', '#231a3f'], ['M27 30H37L50 54H14Z', '#57508a'], ['M32 33V37M32 41V46M32 50V54', BLANCO, 3.2], ['M32 12C38 12 41 15 41 20.5S38 29 32 29S23 26 23 20.5S26 12 32 12Z', BLANCO, 4.6],
  ] },
  // La tuya: una estrella de cinco puntas
  tu: { fondo: '#ffc92e', forma: disco(32, 32, 29), capas: [['M32 9L38.5 24.5L55 26L42.5 37L46.5 53.5L32 44.5L17.5 53.5L21.5 37L9 26L25.5 24.5Z', TINTA]] },
};
/** Como texto SVG. color: para la tuya, que cambia */
export const emblema = (id, color = null) => { const E = EMBLEMAS[id] || EMBLEMAS.tu; return `<svg class="emblema" viewBox="0 0 64 64" aria-hidden="true"><path d="${E.forma}" fill="${color || E.fondo}" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"/>${E.capas.map(([d, c, w]) => w ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="${d}" fill="${c}"/>`).join('')}</svg>`; };
/** La copa que se gana: del color de su categoría y con el emblema de quien la organiza */
export const trofeo = (color, banda = null) => `<svg class="trofeo" viewBox="0 0 200 230" aria-hidden="true" style="color:${color}"><g fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round"><path d="M48 38C8 34 8 100 66 108"/><path d="M152 38c40-4 40 62-18 70"/></g><path d="M44 18h112c2 62-14 104-56 112C58 122 42 80 44 18z" fill="currentColor"/><path d="M44 18h34c-2 54 6 92 22 112C58 122 42 80 44 18z" fill="#fff" opacity=".34"/><path d="M130 18h26c2 62-14 104-56 112 24-20 32-58 30-112z" opacity=".22"/><rect x="36" y="10" width="128" height="14" rx="7" fill="currentColor"/><rect x="36" y="10" width="128" height="6" rx="3" fill="#fff" opacity=".5"/><path d="M90 128h20l6 38H84z" fill="currentColor"/><path d="M90 128h7l-2 38H84z" fill="#fff" opacity=".3"/><path d="M62 166h76l8 22H54z" fill="currentColor"/><path d="M62 166h76l2 6H60z" fill="#fff" opacity=".45"/><path d="M46 188h108v30H46z" fill="#17131f"/><path d="M46 188h108v5H46z" fill="#fff" opacity=".2"/>${banda ? `<svg x="68" y="36" width="64" height="64">${emblema(banda)}</svg>` : '<path d="M100 38l9 19 21 3-15 15 4 21-19-10-19 10 4-21-15-15 21-3z" fill="#17131f"/>'}</svg>`;
const hechos = new Map(), camino = d => { let p = hechos.get(d); if (!p) hechos.set(d, p = new Path2D(d)); return p; };
/** En un lienzo, centrado en x, y y con l de lado */
export function pintarEmblema(g, id, x, y, l) {
  const E = EMBLEMAS[id] || EMBLEMAS.tu, k = l / 64; g.save(); g.translate(x - l / 2, y - l / 2); g.scale(k, k); g.lineJoin = g.lineCap = 'round'; const F = camino(E.forma); g.fillStyle = E.fondo; g.fill(F); g.strokeStyle = TINTA; g.lineWidth = 3; g.stroke(F);
  for (const [d, c, w] of E.capas) { const p = camino(d); if (w) { g.strokeStyle = c; g.lineWidth = w; g.stroke(p); } else { g.fillStyle = c; g.fill(p); } } g.restore();
}

/** Cómo es cada banda. son: quiénes son. corren: cómo se les reconoce en carrera. gana: lo que mejor va contra ellos. grito: lo que llevan pintado en su barrio */
export const CARACTER = {
  risco: { son: 'Gente de cuesta y tejado. Se conocen de toda la vida y corren como si bajaran a por el pan.', corren: 'Esquinas cerradas, frenadas tardías y chapa contra la pared.', gana: 'Un coche que gire y frene bien.', grito: 'El que frena primero, paga' },
  bajamar: { son: 'Estibadores, soldadores y marineros. Si hay que mover algo, se mueve.', corren: 'Coches pesados que no se apartan: cierran el hueco y empujan.', gana: 'Paciencia para adelantar por fuera y chapa dura.', grito: 'Aquí se aguanta el golpe sin llorar' },
  brezo: { son: 'Pastores, guardabosques y quien vive lejos de las farolas. Hablan poco.', corren: 'Con niebla y por atajos. Aparecen donde no los esperas.', gana: 'Conocer los atajos y no correr más de lo que ves.', grito: 'La niebla no perdona al que duda' },
  alisios: { son: 'Ingenieras, pilotos de pruebas y gente con prisa. Lo miden todo.', corren: 'La trazada exacta, vuelta tras vuelta. Casi nunca fallan.', gana: 'Su rebufo: pégate y sal al final de la recta.', grito: 'El crono no entiende de excusas' },
  picon: { son: 'Fragua, lava y mucho ruido. Aquí todo se arregla a golpes, también los motores.', corren: 'A fondo desde la salida. Frenan tardísimo y se abren en las curvas.', gana: 'Espera a que se abran y pasa por dentro.', grito: 'Hierro caliente y gas a fondo' },
  cero: { son: 'Mecánicos de avión que se aburrían en tierra. Trabajan de noche, con la pista vacía.', corren: 'La velocidad punta más alta de la isla. En recta no hay quien los siga.', gana: 'Las curvas lentas: ahí pierden lo que ganan en la recta.', grito: 'En recta no hay excusas' },
};
