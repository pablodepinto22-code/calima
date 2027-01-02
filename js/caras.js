// El aspecto de los 100 corredores del Ranking, los comentaristas y la gente del puerto. Solo datos.
import { CAMPOS, NUEVA } from './aspecto.js';
import { PELDANOS } from './escalera.js';
import { BANDAS_META, CORREDOR_DE } from './ranking.js';

// Los colores de cada banda: la prenda, los detalles y lo que va debajo
const UNIFORME = {
  risco: ['rosa', 'blanco', 'negro'],
  bajamar: ['marino', 'amarillo', 'blanco'],
  brezo: ['verde', 'negro', 'arena'],
  picon: ['naranja', 'negro', 'gris'],
  alisios: ['blanco', 'azul', 'marino'],
  cero: ['morado', 'gris', 'blanco'],
};
// Colores callejeros neutros para corredores Sin Banda
const CALLE = [
  ['gris', 'negro', 'blanco'],
  ['arena', 'negro', 'gris'],
  ['marino', 'gris', 'blanco'],
  ['negro', 'naranja', 'gris'],
  ['blanco', 'negro', 'arena'],
  ['verde', 'gris', 'negro'],
];

const TENIENTES = {
  aday: { figura: 'media', piel: 'p4', rostro: 'afilada', peinado: 'flequillo', tinte: 'negro', barba: 'perilla', prenda: 'chaleco', gorro: 'gorra', colorGorro: 'amarillo', guantes: 'medios' },
  gara: { figura: 'curva', piel: 'p5', rostro: 'redonda', peinado: 'coleta', tinte: 'castano', mechas: 'rosa', mirada: 'pestanas', ojos: 'verde', prenda: 'cazadora', pendientes: 'aros', labios: 'rosas' },
  nauzet: { figura: 'fuerte', piel: 'p3', peinado: 'melena', tinte: 'rubio', barba: 'sombra', ojos: 'azul', prenda: 'sudadera', color: 'agua', marca: 'pecas' },
  rayco: { figura: 'grande', piel: 'p5', rostro: 'cuadrada', nariz: 'ancha', cejas: 'gruesas', peinado: 'rapado', tinte: 'negro', barba: 'barba', prenda: 'abrigo', gorro: 'beanie', colorGorro: 'rojo' },
  chaxi: { figura: 'fuerte2', piel: 'p6', rostro: 'cuadrada', peinado: 'trenzas', tinte: 'negro', mechas: 'agua', ojos: 'miel', mirada: 'sombra', prenda: 'mono', color: 'amarillo', color2: 'negro', marca: 'cicatriz', pendientes: 'piercings' },
  idaira: { figura: 'fina', piel: 'p3', rostro: 'ovalada', peinado: 'coleta', tinte: 'rubio', ojos: 'azul', prenda: 'camiseta', color: 'rojo', color2: 'blanco', gafas: 'deporte', marca: 'pecas' },
  airam: { figura: 'media', piel: 'p2', rostro: 'afilada', nariz: 'grande', peinado: 'corto', tinte: 'canas', barba: 'barba', prenda: 'abrigo', ojos: 'gris', gafas: 'redondas' },
  dacil: { figura: 'curva', piel: 'p4', rostro: 'redonda', peinado: 'mono', tinte: 'pelirrojo', ojos: 'verde', prenda: 'chaleco', debajo: 'blanco', labios: 'oscuros', gorro: 'cinta', colorGorro: 'morado' },
  iballa: { figura: 'fina', piel: 'p1', rostro: 'afilada', peinado: 'bob', tinte: 'canas', ojos: 'gris', cejas: 'finas', mirada: 'sombra', prenda: 'abrigo', color: 'blanco', color2: 'verde', guantes: 'enteros' },
  yeray: { figura: 'fuerte', piel: 'p4', rostro: 'cuadrada', cejas: 'gruesas', peinado: 'cresta', tinte: 'pelirrojo', barba: 'sombra', prenda: 'chaleco', marca: 'tizne', pendientes: 'piercings', guantes: 'medios' },
  cathaysa: { figura: 'fuerte2', piel: 'p7', rostro: 'afilada', peinado: 'rastas', tinte: 'negro', mechas: 'canas', ojos: 'miel', prenda: 'mono', color: 'negro', color2: 'naranja', mirada: 'color', pendientes: 'aros' },
  ayoze: { figura: 'grande', piel: 'p3', rostro: 'redonda', nariz: 'ancha', peinado: 'calvo', barba: 'larga', tinte: 'castano', prenda: 'camiseta', color: 'naranja', gafas: 'frente', marca: 'tizne' },
  echedey: { figura: 'media', piel: 'p2', rostro: 'afilada', peinado: 'corto', tinte: 'negro', ojos: 'azul', prenda: 'abrigo', color: 'azul', color2: 'blanco', barba: 'no', gafas: 'sol', cejas: 'finas' },
  sira: { figura: 'fina', piel: 'p5', rostro: 'afilada', peinado: 'melena', tinte: 'negro', ojos: 'verde', prenda: 'cazadora', guantes: 'enteros', labios: 'rojos', mirada: 'sombra', pendientes: 'bolitas' },
  moneiba: { figura: 'curva', piel: 'p3', rostro: 'redonda', peinado: 'bob', tinte: 'miel', prenda: 'mono', color: 'azul', color2: 'blanco', gorro: 'cascos', colorGorro: 'blanco', ojos: 'cafe' },
  naira: { figura: 'curva', piel: 'p6', rostro: 'ovalada', peinado: 'mono', tinte: 'negro', ojos: 'miel', prenda: 'cazadora', color: 'marino', color2: 'morado', labios: 'rojos', pendientes: 'aros' },
  ancor: { figura: 'fuerte', piel: 'p3', rostro: 'cuadrada', peinado: 'rapado', tinte: 'castano', barba: 'bigote', ojos: 'gris', prenda: 'mono', color: 'gris', color2: 'morado', adorno: 'todo', marca: 'cicatriz' },
  bentejui: { figura: 'media', piel: 'p5', rostro: 'ovalada', peinado: 'corto', tinte: 'canas', barba: 'perilla', prenda: 'cazadora', color: 'arena', color2: 'morado', gafas: 'sol', bajo: 'cargo' },
};

// Gente fuera de bandas: comentarista de Ciudad Circuito y gente del puerto
const APARTE = {
  comentarista: { figura: 'media', piel: 'p3', rostro: 'afilada', peinado: 'corto', tinte: 'canas', barba: 'sombra', ojos: 'cafe', prenda: 'abrigo', color: 'marino', color2: 'amarillo', debajo: 'blanco', gorro: 'cascos', colorGorro: 'negro', gafas: 'redondas' },
  ines: { figura: 'fuerte2', piel: 'p4', rostro: 'cuadrada', peinado: 'coleta', tinte: 'castano', mechas: 'no', prenda: 'chaleco', color: 'amarillo', color2: 'marino', debajo: 'blanco', gorro: 'cascos', colorGorro: 'amarillo', guantes: 'medios', marca: 'pecas' },
  elio: { figura: 'media', piel: 'p4', rostro: 'afilada', peinado: 'corto', tinte: 'castano', barba: 'sombra', prenda: 'mono', color: 'marino', color2: 'amarillo', debajo: 'gris', marca: 'tizne' },
};

const DE_ELLA = { figura: ['fina', 'curva', 'fuerte2'], peinado: ['coleta', 'mono', 'bob', 'melena', 'trenzas', 'rastas'], barba: ['no'] };
const DE_EL = { figura: ['media', 'fuerte', 'grande'], peinado: ['corto', 'rapado', 'calvo', 'cresta', 'flequillo', 'rastas'], barba: ['no', 'sombra', 'bigote', 'perilla', 'barba', 'larga'], mirada: ['natural'], labios: ['naturales'], pendientes: ['no', 'no', 'bolitas'] };
const TINTES = ['negro', 'negro', 'castano', 'castano', 'miel', 'rubio', 'pelirrojo', 'canas'];
const PRENDAS = ['cazadora', 'mono', 'sudadera', 'chaleco', 'camiseta'];

/** El aspecto determinista de cualquier corredor del Ranking (los 100), teniente o personaje secundario */
export function aspectoDe(id) {
  if (APARTE[id]) return { ...NUEVA, pantalon: 'negro', botas: 'negro', ...APARTE[id] };
  const C = CORREDOR_DE[id], Q = PELDANOS[id];
  if ((!C && !Q) || C?.piso >= 4) return null;
  let z = 11;
  for (const c of id) z = (z * 31 + c.charCodeAt(0)) % 2147483647;
  const r = () => (z = z * 16807 % 2147483647) / 2147483647;
  const uno = L => L[Math.floor(r() * L.length)];
  const banda = C ? C.banda : (Object.values(BANDAS_META).find(B => B.zonas.includes(Q.casa))?.id || null);
  const [color, color2, debajo] = banda && UNIFORME[banda] ? UNIFORME[banda] : CALLE[z % CALLE.length];
  const a = { ...NUEVA, color, color2, debajo, pantalon: 'negro', botas: 'negro' };
  if (TENIENTES[id]) return { ...a, ...TENIENTES[id] };
  const sexo = C?.sexo || Q?.sexo || 'm';
  const S = sexo === 'f' ? DE_ELLA : DE_EL;
  for (let n = 0; n < 5; n++) r();
  for (const k of ['piel', 'figura', 'altura', 'rostro', 'nariz', 'ojos', 'mirada', 'cejas', 'peinado', 'barba', 'adorno', 'bajo', 'guantes', 'labios', 'pendientes']) {
    a[k] = uno(S[k] || Object.keys(CAMPOS[k].de));
  }
  a.tinte = uno(+a.piel[1] > 5 ? ['negro', 'negro', 'castano', 'canas'] : TINTES);
  a.prenda = uno(PRENDAS);
  if (r() < .35) a.gorro = uno(['gorra', 'atras', 'beanie', 'cinta', 'cascos']);
  a.colorGorro = uno([color, color2]);
  if (r() < .3) a.gafas = uno(['redondas', 'sol', 'deporte']);
  if (r() < .3) a.marca = uno(['pecas', 'cicatriz', 'tizne', 'tirita']);
  return a;
}
