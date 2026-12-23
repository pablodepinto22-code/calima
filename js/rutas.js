// Circuitos de la ciudad: rutas cerradas por el callejero, todas con paso por el centro. Esquinas [columna, fila] del plano.
// La meta está en la primera recta. largos: vueltas de un duelo.
const ciudad = (nombre, texto, barrio, esquinas, mas = {}) => ({ nombre, texto, barrio, esquinas, ciudad: true, ambiente: 'noche', paisaje: 'pinar', vueltas: 2, cebras: [], estilo: 'torres', largos: 1, ...mas });
export const RUTAS = {
  cristal: ciudad('Paseo de Cristal', 'Avenidas y esquinas a escuadra entre rascacielos', 'torres', [[4, 3], [7, 3], [7, 2], [8, 2], [8, 4], [7, 4], [7, 5], [5, 5], [5, 6], [4, 6], [4, 5], [3, 5], [3, 4], [4, 4]]),
  obsidiana: ciudad('Plaza Obsidiana', 'Una recta larga y una escalera de curvas', 'torres', [[3, 5], [8, 5], [8, 6], [7, 6], [7, 7], [6, 7], [6, 6], [5, 6], [5, 7], [4, 7], [4, 6], [3, 6]]),
  linea: ciudad('Línea Alta', 'Vuelta corta y sin respiro alrededor de la plaza', 'torres', [[6, 6], [6, 2], [5, 2], [5, 1], [4, 1], [4, 3], [5, 3], [5, 5], [4, 5], [4, 6]], { ambiente: 'lluvia' }),
  muelle: ciudad('Muelle Viejo', 'Del paseo marítimo al centro, entre naves', 'darsena', [[5, 9], [10, 9], [10, 8], [9, 8], [9, 7], [8, 7], [8, 6], [7, 6], [7, 5], [6, 5], [6, 6], [5, 6], [5, 7], [4, 7], [4, 8], [5, 8]]),
  naves: ciudad('Las Naves', 'Almacenes, contenedores y curvas ciegas', 'darsena', [[6, 8], [11, 8], [11, 7], [10, 7], [10, 6], [9, 6], [9, 5], [8, 5], [8, 6], [7, 6], [7, 7], [6, 7]]),
  bocana: ciudad('La Bocana', 'A fondo junto al mar y vuelta por el parque', 'darsena', [[12, 9], [12, 7], [11, 7], [11, 6], [10, 6], [10, 5], [8, 5], [8, 7], [9, 7], [9, 8], [7, 8], [7, 9]], { ambiente: 'lluvia' }),
  flores: ciudad('Cuesta de las Flores', 'Sube al risco por calles de casas de colores', 'riscos', [[1, 3], [5, 3], [5, 2], [4, 2], [4, 1], [3, 1], [3, 0], [2, 0], [2, 1], [1, 1], [1, 2], [0, 2], [0, 4], [1, 4]]),
  mirador: ciudad('Mirador Alto', 'Desde lo alto del risco hasta el centro', 'riscos', [[3, 0], [1, 0], [1, 1], [0, 1], [0, 3], [1, 3], [1, 4], [0, 4], [0, 5], [4, 5], [4, 4], [5, 4], [5, 2], [4, 2], [4, 1], [3, 1]], { largos: 1 }),
  escaleras: ciudad('Las Escaleras', 'Doce esquinas casi seguidas', 'riscos', [[1, 4], [4, 4], [4, 5], [5, 5], [5, 6], [4, 6], [4, 7], [3, 7], [3, 6], [2, 6], [2, 5], [1, 5]]),
  colada: ciudad('Colada Negra', 'Lomas y saltos en el barrio de piedra', 'picon', [[6, 3], [10, 3], [10, 2], [11, 2], [11, 1], [10, 1], [10, 0], [9, 0], [9, 1], [8, 1], [8, 2], [7, 2], [7, 1], [6, 1]]),
  cono: ciudad('Cono Norte', 'La vuelta más larga de los barrios altos', 'picon', [[12, 3], [12, 1], [11, 1], [11, 0], [9, 0], [9, 2], [8, 2], [8, 1], [7, 1], [7, 2], [6, 2], [6, 3], [7, 3], [7, 4], [11, 4], [11, 3]]),
  jable: ciudad('El Jable', 'Seis manzanas a fondo y luego, a frenar', 'picon', [[12, 5], [10, 5], [10, 6], [9, 6], [9, 5], [8, 5], [8, 6], [7, 6], [7, 5], [6, 5], [6, 4], [12, 4]], { ambiente: 'lluvia' }),
  entera: ciudad('La Ciudad Entera', 'Los cinco barrios en una sola vuelta', 'torres', [[5, 1], [3, 1], [3, 3], [1, 3], [1, 5], [3, 5], [3, 8], [7, 8], [7, 9], [9, 9], [9, 8], [11, 8], [11, 6], [10, 6], [10, 4], [11, 4], [11, 2], [9, 2], [9, 1], [7, 1], [7, 3], [5, 3]], { vueltas: 1 }),
};
export const BARRIOS = { torres: 'Las Torres', darsena: 'La Dársena', riscos: 'Los Riscos', picon: 'El Picón', ensanche: 'El Ensanche' };
