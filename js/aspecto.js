// El aspecto de quien juega: nombre, apellidos y todo lo que se puede elegir en el editor. Solo datos y reglas, sin pantalla.
const tonos = L => Object.fromEntries(L.map(([id, nombre, c]) => [id, { nombre, c }])), nombres = L => Object.fromEntries(L.map(([id, nombre, x]) => [id, { nombre, ...x }]));
const PELOS = tonos([['negro', 'Negro', '#1c1416'], ['castano', 'Castaño', '#4a2a18'], ['miel', 'Miel', '#8a5628'], ['rubio', 'Rubio', '#e2c07a'], ['pelirrojo', 'Pelirrojo', '#b5461c'], ['canas', 'Canas', '#c9ced3'], ['rosa', 'Rosa', '#ff4f93'], ['morado', 'Morado', '#7a45d9'], ['azul', 'Azul', '#2b7cff'], ['agua', 'Turquesa', '#2fd6c3'], ['verde', 'Verde', '#58b83a']]);
const TELAS = tonos([['rojo', 'Rojo', '#d9202f'], ['naranja', 'Naranja', '#ff6a2b'], ['amarillo', 'Amarillo', '#ffc21a'], ['verde', 'Verde', '#2f8f4a'], ['agua', 'Turquesa', '#1fb5a5'], ['azul', 'Azul', '#2463d9'], ['marino', 'Marino', '#1f3550'], ['morado', 'Morado', '#6a3fc4'], ['rosa', 'Rosa', '#ff4f93'], ['blanco', 'Blanco', '#f2ede2'], ['gris', 'Gris', '#6d7078'], ['negro', 'Negro', '#1d1b26'], ['arena', 'Arena', '#c79f63']]);
/** Lo que se puede cambiar, por apartados. tono: se enseña con su color */
export const APARTADOS = [
  { id: 'cuerpo', nombre: 'Cuerpo', campos: {
    piel: { nombre: 'Piel', tono: true, de: tonos([['p1', 'Muy clara', '#f1c9ab'], ['p2', 'Clara', '#e4b08a'], ['p3', 'Dorada', '#d39a6e'], ['p4', 'Tostada', '#bb7d52'], ['p5', 'Morena', '#98603a'], ['p6', 'Oscura', '#734326'], ['p7', 'Muy oscura', '#4f2d1b']]) },
    figura: { nombre: 'Figura', de: nombres([['fina', 'Fina', { ancho: .90, talle: .88, cadera: 1.0, brazo: .84, cuello: .88 }], ['curva', 'Con curvas', { ancho: .92, talle: .88, cadera: 1.14, pecho: 1, brazo: .92, cuello: .88 }], ['media', 'Media', { ancho: 1 }], ['fuerte', 'Fuerte', { ancho: 1.20, talle: .98, brazo: 1.24, cuello: 1.20 }], ['fuerte2', 'Atlética', { ancho: 1.04, talle: .88, cadera: 1.06, pecho: .8, brazo: 1.08, cuello: .96 }], ['grande', 'Grande', { ancho: 1.18, gordo: 1.24, cadera: 1.06, brazo: 1.22, cuello: 1.25 }]]) },
    altura: { nombre: 'Altura', de: nombres([['baja', 'Baja', { alto: .92 }], ['media', 'Media', { alto: 1 }], ['alta', 'Alta', { alto: 1.08 }]]) } } },
  { id: 'cara', nombre: 'Cara', campos: {
    rostro: { nombre: 'Forma', de: nombres([['ovalada', 'Ovalada', { cara: .98, mandibula: .30 }], ['afilada', 'Afilada', { cara: .93, mandibula: .40, pomulos: 1.5, menton: .8 }], ['redonda', 'Redonda', { cara: 1.04, mandibula: .18, mofletes: 1, menton: .6 }], ['cuadrada', 'Cuadrada', { cara: 1.05, mandibula: .12, menton: 1.4 }]]) },
    nariz: { nombre: 'Nariz', de: nombres([['media', 'Media', { nariz: 1 }], ['pequena', 'Pequeña', { nariz: .76, nariz2: .9 }], ['ancha', 'Ancha', { nariz: 1.05, nariz2: 1.4 }], ['grande', 'Grande', { nariz: 1.4, nariz2: 1.12 }]]) },
    ojos: { nombre: 'Color de ojos', tono: true, de: tonos([['cafe', 'Café', '#4a2a14'], ['miel', 'Miel', '#9a6420'], ['verde', 'Verde', '#3f9a4a'], ['azul', 'Azul', '#2f8fe0'], ['gris', 'Gris', '#7d8b97'], ['violeta', 'Violeta', '#8a5cff']]) },
    mirada: { nombre: 'Mirada', de: nombres([['natural', 'Natural', {}], ['pestanas', 'Con pestañas', { pestanas: 1, ojo: 1.05 }], ['sombra', 'Con sombra oscura', { pestanas: 1, ojo: 1.05, sombraOjos: '#2a1a3a' }], ['color', 'Con sombra de color', { pestanas: 1, ojo: 1.05, sombraOjos: '#1f8fa5' }]]) },
    cejas: { nombre: 'Cejas', de: nombres([['medias', 'Medias', { gordaCeja: 1 }], ['finas', 'Finas', { gordaCeja: .72 }], ['gruesas', 'Gruesas', { gordaCeja: 1.5 }]]) },
    labios: { nombre: 'Labios', de: nombres([['naturales', 'Naturales', {}], ['rojos', 'Rojos', { labio: '#c01f3c', labios: 1.2 }], ['rosas', 'Rosas', { labio: '#d9558a', labios: 1.2 }], ['oscuros', 'Oscuros', { labio: '#5a1f38', labios: 1.15 }]]) },
    marca: { nombre: 'Marcas', de: nombres([['no', 'Ninguna', {}], ['pecas', 'Pecas', { marcas: ['pecas'] }], ['cicatriz', 'Cicatriz', { marcas: ['cicatriz'] }], ['tizne', 'Grasa del taller', { marcas: ['tizne'] }], ['tirita', 'Tirita', { marcas: ['tirita'] }], ['pintura', 'Pintura de guerra', { pintura: '#17131f' }]]) } } },
  { id: 'pelo', nombre: 'Pelo', campos: {
    peinado: { nombre: 'Peinado', de: nombres([['corto', 'Corto'], ['rapado', 'Rapado'], ['calvo', 'Sin pelo'], ['rizado', 'Rizado'], ['afro', 'Afro'], ['trenzas', 'Trenzas'], ['rastas', 'Rastas'], ['cresta', 'Cresta'], ['flequillo', 'Flequillo'], ['coleta', 'Coleta'], ['mono', 'Moño'], ['bob', 'Media melena'], ['melena', 'Melena']]) },
    tinte: { nombre: 'Color', tono: true, de: PELOS }, mechas: { nombre: 'Mechas', tono: true, de: { no: { nombre: 'Sin mechas', c: '' }, ...PELOS } },
    barba: { nombre: 'Barba', de: nombres([['no', 'Sin barba'], ['sombra', 'De dos días'], ['bigote', 'Bigote'], ['perilla', 'Perilla'], ['barba', 'Corta'], ['larga', 'Larga']]) } } },
  { id: 'ropa', nombre: 'Ropa', campos: {
    prenda: { nombre: 'Prenda', de: nombres([['cazadora', 'Cazadora'], ['mono', 'Mono de carreras'], ['sudadera', 'Sudadera'], ['abrigo', 'Abrigo largo'], ['chaleco', 'Chaleco'], ['camiseta', 'Camiseta']]) },
    color: { nombre: 'Color', tono: true, de: TELAS }, color2: { nombre: 'Detalles', tono: true, de: TELAS }, debajo: { nombre: 'Debajo', tono: true, de: TELAS }, pantalon: { nombre: 'Pantalón', tono: true, de: TELAS }, botas: { nombre: 'Zapatillas', tono: true, de: TELAS },
    guantes: { nombre: 'Guantes', de: nombres([['no', 'Sin guantes', {}], ['enteros', 'Enteros', { guante: '#1d1b26' }], ['medios', 'Sin dedos', { guante: '#1d1b26', medioGuante: 1 }]]) } } },
  { id: 'encima', nombre: 'Accesorios', campos: {
    gorro: { nombre: 'En la cabeza', de: nombres([['no', 'Nada'], ['gorra', 'Gorra'], ['atras', 'Gorra al revés'], ['beanie', 'Gorro de lana'], ['cinta', 'Pañuelo'], ['cascos', 'Auriculares'], ['capucha', 'Capucha'], ['casco', 'Casco cerrado']]) }, colorGorro: { nombre: 'Su color', tono: true, de: TELAS },
    gafas: { nombre: 'Gafas', de: nombres([['no', 'Sin gafas'], ['redondas', 'Redondas'], ['sol', 'De sol'], ['deporte', 'Deportivas'], ['frente', 'De soldar, en la frente']]) },
    pendientes: { nombre: 'Pendientes', de: nombres([['no', 'Ninguno'], ['bolitas', 'Bolitas'], ['aros', 'Aros'], ['piercings', 'Piercings']]) } } },
];
export const CAMPOS = Object.assign({}, ...APARTADOS.map(a => a.campos));
export const NUEVA = { nombre: '', apellidos: '', piel: 'p3', figura: 'media', altura: 'media', rostro: 'ovalada', nariz: 'media', ojos: 'cafe', mirada: 'natural', cejas: 'medias', labios: 'naturales', marca: 'no', peinado: 'corto', tinte: 'castano', mechas: 'no', barba: 'no', prenda: 'cazadora', color: 'rojo', color2: 'negro', debajo: 'blanco', pantalon: 'negro', botas: 'blanco', guantes: 'medios', gorro: 'no', colorGorro: 'rojo', gafas: 'no', pendientes: 'no' };
/** Deja un nombre en letras, espacios, guiones, puntos y apóstrofos, y con un largo que cabe en los marcadores */
export const limpio = (t, n = 16) => String(t ?? '').normalize('NFC').replace(/[^\p{L}\p{M}\p{N} .'’·-]/gu, '').replace(/\s+/g, ' ').trimStart().slice(0, n);
/** Una ficha guardada, con lo que falte o no valga puesto a lo de siempre */
export function revisarAspecto(g) { const a = { ...NUEVA }; if (g && typeof g === 'object') { a.nombre = limpio(g.nombre).trim(); a.apellidos = limpio(g.apellidos, 24).trim(); for (const [k, C] of Object.entries(CAMPOS)) if (typeof g[k] === 'string' && Object.hasOwn(C.de, g[k])) a[k] = g[k]; } return a; }
/** Alguien al azar. r(): de 0 a 1 */
export function alAzar(a, r = Math.random) { const n = { ...a }; for (const [k, C] of Object.entries(CAMPOS)) { const L = Object.keys(C.de), raro = ['barba', 'gorro', 'gafas', 'pendientes', 'marca', 'mechas'].includes(k); n[k] = raro && r() < .6 ? L[0] : L[Math.floor(r() * L.length)]; } if (n.gorro === 'casco') n.gorro = 'no'; return n; }
export const nombreDe = a => a.nombre || 'Tú', nombreEntero = a => [a.nombre, a.apellidos].filter(Boolean).join(' ') || 'Sin nombre';
/** De lo elegido en el editor a la ficha que entiende persona-malla.js */
export function fichaDe(x) {
  const a = { ...NUEVA, ...x }, c = k => CAMPOS[k].de[a[k]].c, m = k => { const { nombre, ...r } = CAMPOS[k].de[a[k]]; return r; }, pelo = c('tinte');
  return { gordo: 1, ...m('figura'), ...m('altura'), ...m('rostro'), ...m('nariz'), ...m('mirada'), ...m('cejas'), ...m('labios'), ...m('marca'), ...m('guantes'), piel: c('piel'), ojos: c('ojos'), cejas: a.tinte === 'rubio' ? '#a37d3c' : a.tinte === 'canas' ? '#9a9da2' : pelo, pelo: [a.peinado, pelo, c('mechas') || pelo],
    barba: a.barba === 'no' ? null : [a.barba, pelo], ropa: [a.prenda, c('color'), c('color2')], camiseta: c('debajo'), pantalon: c('pantalon'), zapato: c('botas'), canesu: 1, solapa: a.prenda === 'abrigo' ? c('color2') : null, gorro: a.gorro === 'no' ? null : [a.gorro, c('colorGorro'), a.gorro === 'casco' ? c('color2') : '#1d1b26'], cristal: '#2b6cff', gafas: a.gafas === 'no' ? null : [a.gafas, a.gafas === 'frente' ? '#ff8a1e' : '#1d1b26'], pendiente: a.pendientes === 'no' ? null : a.pendientes, pose: 'firme' };
}
/** Pone el nombre de quien juega en un texto: {n} */
export const conNombre = (txt, a) => txt.replace(/\{n\}/g, a.nombre || 'piloto').replace(/\{a\}/g, a.apellidos || a.nombre || 'piloto');
