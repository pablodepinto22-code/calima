import { ZONAS_ISLA } from './afueras.js';
import { CIUDAD, global } from './ciudades.js';
// Circuitos: vueltas cerradas por las calles de cada ciudad y por las carreteras que las unen. Los eligió scripts/busca-circuitos.mjs:
// los de una misma ciudad comparten las menos calles posibles y todos pasan por la boca de dos atajos o más.
// Esquinas: [columna, fila] dentro de su ciudad. La meta está en la primera recta. atajos: nombres de ciudades.js (los que suben) o de afueras.js (los de tierra)
const comun = { ciudad: true, ambiente: 'noche', paisaje: 'pinar', cebras: [], estilo: 'torres' }, atajos = q => q.split(' ').filter(Boolean).map(id => ({ por: id }));
const ciudad = (nombre, texto, barrio, esquinas, pasos, ambiente = 'noche') => ({ ...comun, nombre, texto, barrio, esquinas: esquinas.map(([i, j]) => [CIUDAD[barrio].i0 + i, j]), vueltas: 2, largos: 2, atajos: atajos(pasos), ambiente });
const pista = (nombre, texto, nudos, vueltas) => ({ ...comun, nombre, texto, barrio: 'circuito', nudos: nudos.split(' '), isla: true, escape: true, vueltas, largos: vueltas > 1 ? 2 : 1, atajos: [], ambiente: 'noche' });
export const RUTAS = {
  cristal: ciudad('Paseo de Cristal', 'Avenidas anchas, a fondo entre rascacielos', 'torres', [[0, 3], [4, 3], [4, 2], [5, 2], [5, 4], [4, 4], [4, 5], [2, 5], [2, 4], [1, 4], [1, 5], [0, 5]], 'espejos estanco'),
  rascacielos: ciudad('Los Rascacielos', 'Catorce esquinas entre las torres más altas', 'torres', [[3, 1], [4, 1], [4, 2], [5, 2], [5, 4], [2, 4], [2, 3], [3, 3], [3, 2], [2, 2], [2, 1], [1, 1], [1, 0], [3, 0]], 'obra espejos'),
  obsidiana: ciudad('Plaza Obsidiana', 'La avenida del oeste y vuelta por la plaza', 'torres', [[2, 5], [0, 5], [0, 1], [1, 1], [1, 0], [3, 0], [3, 2], [1, 2], [1, 4], [2, 4]], 'reloj obra'),
  linea: ciudad('Línea Alta', 'Sin respiro bajo las grúas', 'torres', [[2, 0], [4, 0], [4, 1], [3, 1], [3, 3], [4, 3], [4, 5], [2, 5], [2, 2], [1, 2], [1, 1], [2, 1]], 'cristal estanco', 'lluvia'),
  faro: ciudad('Ronda del Faro', 'El puerto entero, de las grúas al paseo', 'darsena', [[1,1],[4,1],[4,0],[6,0],[6,2],[3,2],[3,3],[1,3]], 'cinta varadero'),
  muelle: ciudad('Muelle Viejo', 'Del paseo marítimo a los contenedores', 'darsena', [[1,3],[1,2],[0,2],[0,1],[2,1],[2,2],[3,2],[3,1],[4,1],[4,3]], 'contenedores lonja'),
  naves: ciudad('Las Naves', 'Naves, cintas de carga y frenadas en ángulo recto', 'darsena', [[6,1],[5,1],[5,2],[6,2],[6,3],[3,3],[3,1],[4,1],[4,0],[6,0]], 'lonja cinta'),
  bocana: ciudad('La Bocana', 'Junto al mar y vuelta por los almacenes', 'darsena', [[0,3],[0,0],[3,0],[3,1],[4,1],[4,3],[3,3],[3,2],[1,2],[1,3]], 'lonja varadero', 'lluvia'),
  flores: ciudad('Cuesta de las Flores', 'Sube al risco por calles retorcidas de casas de colores', 'riscos', [[5, 1], [5, 3], [4, 3], [4, 4], [2, 4], [2, 3], [1, 3], [1, 1], [3, 1], [3, 2], [4, 2], [4, 1]], 'flores tapia'),
  escaleras: ciudad('Las Escaleras', 'De arriba abajo del risco sin una recta larga', 'riscos', [[0, 0], [3, 0], [3, 1], [4, 1], [4, 3], [1, 3], [1, 2], [2, 2], [2, 1], [0, 1]], 'flores acueducto'),
  mirador: ciudad('Mirador Alto', 'Catorce esquinas por lo alto', 'riscos', [[4, 1], [5, 1], [5, 2], [4, 2], [4, 3], [3, 3], [3, 2], [2, 2], [2, 3], [1, 3], [1, 1], [2, 1], [2, 0], [4, 0]], 'flores mirador'),
  tejados: ciudad('Los Tejados', 'Por encima y por debajo de las azoteas', 'riscos', [[1, 0], [4, 0], [4, 1], [3, 1], [3, 3], [4, 3], [4, 4], [2, 4], [2, 2], [0, 2], [0, 1], [1, 1]], 'acueducto tapia'),
  colada: ciudad('Colada Negra', 'Curvas largas alrededor del cráter', 'picon', [[5, 3], [2, 3], [2, 2], [1, 2], [1, 0], [5, 0], [5, 1], [4, 1], [4, 2], [5, 2]], 'horno ceniza'),
  cono: ciudad('Anillo del Cono', 'El anillo de fuera entero y vuelta por el borde', 'picon', [[2, 1], [3, 1], [3, 0], [5, 0], [5, 1], [4, 1], [4, 2], [3, 2], [3, 3], [1, 3], [1, 2], [2, 2]], 'ceniza colada'),
  fragua: ciudad('La Fragua', 'Tres anillos de piedra negra en una vuelta', 'picon', [[6, 0], [6, 1], [5, 1], [5, 2], [3, 2], [3, 1], [2, 1], [2, 2], [1, 2], [1, 0]], 'horno fragua'),
  jable: ciudad('El Jable', 'Del cráter al último anillo', 'picon', [[0, 1], [2, 1], [2, 0], [5, 0], [5, 1], [3, 1], [3, 3], [1, 3], [1, 2], [0, 2]], 'ceniza colada', 'lluvia'),
  campanario: ciudad('Vuelta del Campanario', 'Calles de piedra y tejados bajo la niebla', 'brezal', [[2, 1], [4, 1], [4, 0], [5, 0], [5, 2], [4, 2], [4, 3], [2, 3], [2, 2], [1, 2], [1, 1], [0, 1], [0, 0], [2, 0]], 'campanario aserradero'),
  lagar: ciudad('El Lagar', 'La calle larga del pueblo y sus eses', 'brezal', [[1, 0], [5, 0], [5, 1], [4, 1], [4, 2], [5, 2], [5, 3], [3, 3], [3, 1], [2, 1], [2, 2], [1, 2]], 'lagar secadero'),
  secadero: ciudad('Los Secaderos', 'De punta a punta de la ladera', 'brezal', [[2, 1], [6, 1], [6, 2], [5, 2], [5, 3], [3, 3], [3, 2], [0, 2], [0, 0], [2, 0]], 'campanario secadero', 'bruma'),
  aserradero: ciudad('El Aserradero', 'Bajadas cortas y cruces a ciegas', 'brezal', [[2, 2], [2, 3], [1, 3], [1, 2], [0, 2], [0, 0], [1, 0], [1, 1], [2, 1], [2, 0], [5, 0], [5, 2]], 'campanario aserradero'),
  terminal: ciudad('La Terminal', 'Calles anchísimas entre hangares', 'hangares', [[2, 0], [4, 0], [4, 1], [3, 1], [3, 3], [4, 3], [4, 4], [2, 4], [2, 3], [0, 3], [0, 1], [2, 1]], 'hangar radar'),
  carga: ciudad('Zona de Carga', 'Aceleración, frenada y vuelta a empezar', 'hangares', [[4, 2], [4, 4], [3, 4], [3, 3], [1, 3], [1, 4], [0, 4], [0, 2], [1, 2], [1, 1], [3, 1], [3, 2]], 'terminal carga'),
  plataforma: ciudad('La Plataforma', 'De una punta a otra del suelo más liso de la isla', 'hangares', [[1, 0], [3, 0], [3, 1], [2, 1], [2, 3], [3, 3], [3, 4], [1, 4], [1, 3], [0, 3], [0, 1], [1, 1]], 'hangar carga', 'lluvia'),
  radar: ciudad('La Torre de Control', 'Alrededor de la torre, por arriba y por abajo', 'hangares', [[2, 4], [0, 4], [0, 3], [1, 3], [1, 1], [0, 1], [0, 0], [2, 0], [2, 1], [4, 1], [4, 3], [2, 3]], 'hangar radar'),
};
// Las que salen al campo, por nudos: un nombre suelto es un cruce de carreteras y ciudad:columna,fila, una esquina de sus calles
const isla = (nombre, texto, barrio, nudos, pasos, ambiente = 'noche', vueltas = 1) => ({ ...comun, nombre, texto, barrio, nudos: nudos.split(' ').map(n => n.includes(':') ? global(n) : n), isla: true, vueltas, largos: 1, atajos: atajos(pasos), ambiente });
Object.assign(RUTAS, {
  nudo: isla('Nudo Norte', 'Autopista a fondo y vuelta por las torres', 'autopista', 'centro loma este llano puerto medio torres:5,2 torres:4,2 torres:4,5 torres:2,5 torres:2,4 torres:1,4 torres:1,2 torres:3,2 torres:3,0 norte', 'reloj estanco'),
  anillo: isla('La Circunvalación', 'Toda la autopista y el muelle viejo', 'autopista', 'centro loma este llano puerto darsena:3,0 darsena:3,3 darsena:1,3 darsena:1,1 darsena:0,1 bahia sur oeste cruce norte', 'varadero palmeral'),
  marea: isla('Autopista del Mar', 'Dos ciudades y la playa en una vuelta', 'autopista', 'sur bahia darsena:0,1 darsena:2,1 darsena:2,2 darsena:3,2 darsena:3,1 darsena:4,1 darsena:4,0 darsena:6,0 darsena:6,1 pistaE pistaO llano puerto medio torres:5,2 torres:5,4 torres:4,4 torres:4,5 torres:3,5', 'cinta duna tarajal'),
  playa: isla('Playa Larga', 'Curvas junto al mar y la pista de aterrizaje', 'sur', 'pistaE pistaO llano puerto darsena:3,0 darsena:3,1 darsena:6,1', 'duna tarajal'),
  litoral: isla('Litoral Sur', 'La playa, los hangares y la autopista', 'sur', 'pistaE hangares:2,4 hangares:2,2 hangares:0,2 este llano puerto darsena:3,0 darsena:3,1 darsena:6,1', 'duna tarajal salina'),
  cumbre: isla('Subida a La Cumbre', 'Del bosque al pueblo de la niebla y vuelta', 'cumbre', 'norte cruce brezal:3,3 brezal:3,1 brezal:6,1 pinar laurel', 'lenador laurel resina'),
  travesera: isla('La Travesera', 'De los tejados a la cumbre y vuelta', 'cumbre', 'cruce oeste riscos:5,2 riscos:4,2 riscos:4,0 riscos:2,0 pago brezal:0,1 brezal:3,1 brezal:3,3', 'cabras arrieros lenador'),
  pinar: isla('El Pinar', 'Del bosque a los acantilados y vuelta por la lava', 'pinar', 'centro norte laurel pinar punta ceniza horno loma', 'resina helecho azufre', 'bruma'),
  interior: isla('Vuelta del Interior', 'El norte entero, del mar al pueblo de piedra', 'pinar', 'punta pinar brezal:6,1 brezal:3,1 brezal:3,2 brezal:0,2 brezal:0,1 pago cabo', 'niebla helecho pescador'),
  acantilado: isla('Acantilados del Norte', 'La carretera más alta sobre el mar', 'norte', 'cabo punta pinar brezal:6,1 brezal:4,1 brezal:4,2 brezal:0,2 brezal:0,1 pago', 'pescador niebla arrieros'),
  costa: isla('Costa del Viento', 'Eses largas entre molinos y subida a Pago Alto', 'costa', 'riscos:0,2 cabo pago riscos:2,0 riscos:2,1 riscos:0,1', 'molinos cabras'),
  poniente: isla('Ronda de Poniente', 'Del risco al pueblo de la niebla por el monte', 'costa', 'cruce oeste riscos:5,2 riscos:5,1 riscos:4,1 riscos:4,0 riscos:2,0 pago brezal:0,1 brezal:1,1 brezal:1,2 brezal:3,2 brezal:3,3', 'cabras arrieros lenador'),
  cresta: isla('La Cresta', 'Costa, acantilado y bosque en una sola vuelta', 'norte', 'norte cruce oeste riscos:5,2 riscos:0,2 cabo punta pinar laurel', 'molinos pescador resina'),
  volcan: isla('Las Coladas', 'Alrededor del volcán, por carreteras de piedra negra', 'lava', 'este loma horno ceniza coladas', 'azufre lapilli cantera'),
  fuego: isla('Ruta de Fuego', 'El volcán, los hangares y el cráter', 'lava', 'loma centro picon:3,3 picon:3,2 picon:6,2 horno ceniza coladas hangares:2,0 hangares:2,2 hangares:0,2 este', 'azufre lapilli antena'),
  levante: isla('Ronda de Levante', 'El cráter y la carretera de la cantera', 'lava', 'centro picon:3,3 picon:3,1 picon:5,1 picon:5,2 picon:6,2 horno loma', 'fragua cantera'),
  central: isla('Vuelta del Laurel', 'Los anillos de piedra y las curvas del bosque', 'pinar', 'norte laurel picon:0,2 picon:0,1 picon:1,1 picon:1,0 picon:2,0 picon:2,2 picon:1,2 picon:1,3 picon:3,3 centro', 'resina horno'),
  aero: isla('El Aeródromo', 'Un kilómetro de pista de aterrizaje y las calles de los hangares', 'aero', 'pistaE pistaO llano este hangares:0,2 hangares:1,2 hangares:1,1 hangares:3,1 hangares:3,2 hangares:2,2 hangares:2,4', 'terminal salina', 'lluvia'),
  llanura: isla('La Llanura', 'Rectas larguísimas y curvas de malpaís', 'aero', 'pistaE pistaO llano este coladas hangares:2,0 hangares:4,0 hangares:4,4 hangares:2,4', 'baliza antena salina'),
  // Ciudad Circuito: pistas de verdad, sin atajos y con escapatoria a los dos lados
  salitre: pista('Gran Premio del Salitre', 'Recta de boxes, eses y una horquilla en el mar', 'salitre1 salitreE eses horca salitreO', 1),
  corto: pista('Salitre Corto', 'La misma recta y la mitad de curvas: no hay donde respirar', 'salitre1 salitreE eses corto1 horca salitreO', 2),
  ovalo: pista('Óvalo de la Bruma', 'Cuatro curvas y el pie a fondo', 'ovalo1 ovaloN ovaloE ovalo2 ovaloO', 3),
  erizo: pista('Circuito del Erizo', 'El más retorcido: nada recto después de la primera curva', 'erizo1 erizoE erizoO erizoN', 1),
  sur: pista('Trazado Sur', 'De la recta grande al Erizo, y vuelta por el óvalo', 'salitre1 salitreE erizoE erizoO ovaloE ovaloN ovalo1 ovaloO boxesO salitreO', 1),
  gran: pista('La Gran Vuelta', 'Los tres circuitos en una sola vuelta de cinco kilómetros', 'ovalo2 ovaloE erizoO erizoE salitreE eses horca salitreO boxesO ovaloO', 1),
  isla_entera: isla('Vuelta a Calima', 'La isla entera por la costa, de un tirón', 'costa', 'oeste riscos:5,2 riscos:5,1 riscos:0,1 riscos:0,2 cabo punta ceniza coladas hangares:2,0 hangares:2,4 pistaE darsena:6,1 darsena:0,1 bahia sur', 'molinos pescador salina'),
});
// Cada ruta también se corre al revés: su nombre acaba en _r y la meta sigue en la misma recta
const vueltas = {}, alReves = L => [L[1], L[0], ...L.slice(2).reverse()];
export const ruta = id => RUTAS[id] || (id?.endsWith('_r') && RUTAS[id.slice(0, -2)] ? vueltas[id] ||= (R => ({ ...R, ...(R.nudos ? { nudos: alReves(R.nudos) } : { esquinas: alReves(R.esquinas) }), reves: true }))(RUTAS[id.slice(0, -2)]) : undefined);
export const BARRIOS = { ...ZONAS_ISLA, ...Object.fromEntries(Object.values(CIUDAD).map(c => [c.id, c.nombre])) };
