// Garaje: qué se puede cambiar en cada coche, con qué viene de serie y cómo se revisa lo guardado. Sin gráficos.
import { COCHES } from './fisica.js';

// base: color de la chapa; perla: tono al mirarla de refilón; metal: escamas de serie
export const COLORES = {
  brasa: { nombre: 'Brasa', base: '#b01c06', perla: '#ff6a1c', metal: .25 }, tajinaste: { nombre: 'Tajinaste', base: '#7a0a26', perla: '#ff3d6e', metal: .35 }, tunera: { nombre: 'Tunera', base: '#c4145c', perla: '#ff8ac0', metal: .25 }, flamenco: { nombre: 'Flamenco', base: '#e2788a', perla: '#ffd6dc', metal: .12 },
  atardecer: { nombre: 'Atardecer', base: '#d9480a', perla: '#ffb04a', metal: .2 }, jable: { nombre: 'Jable', base: '#c98a1e', perla: '#ffd27a', metal: .35 }, retama: { nombre: 'Retama', base: '#d8a406', perla: '#fff08a', metal: .15 }, limon: { nombre: 'Limón', base: '#b8cc10', perla: '#f4ff9a', metal: .15 },
  verode: { nombre: 'Verode', base: '#4a9a1c', perla: '#c8ff7a', metal: .25 }, laurel: { nombre: 'Laurel', base: '#0b3b22', perla: '#4fae5a', metal: .4 }, charco: { nombre: 'Charco', base: '#0a8a6a', perla: '#7affd8', metal: .3 }, marea: { nombre: 'Marea', base: '#045a66', perla: '#2fd0c0', metal: .45 },
  alisio: { nombre: 'Alisio', base: '#2a8ec8', perla: '#a8e4ff', metal: .3 }, oceano: { nombre: 'Océano', base: '#0a3fae', perla: '#5aa0ff', metal: .35 }, noche: { nombre: 'Noche', base: '#0a1c4a', perla: '#3f7bff', metal: .45 }, jacaranda: { nombre: 'Jacaranda', base: '#4a2398', perla: '#c08aff', metal: .35 },
  tierra: { nombre: 'Tierra', base: '#7c5a3a', perla: '#d8a878', metal: .3 }, cobre: { nombre: 'Cobre', base: '#9a4a22', perla: '#ffb88a', metal: .7 }, oro: { nombre: 'Oro viejo', base: '#a8812e', perla: '#ffe6a0', metal: .75 }, arena: { nombre: 'Arena', base: '#c8b48e', perla: '#fff0d0', metal: .12 },
  salitre: { nombre: 'Salitre', base: '#c9cac6', perla: '#ffffff', metal: .12 }, plata: { nombre: 'Plata', base: '#8d9399', perla: '#dfe7ee', metal: .75 }, basalto: { nombre: 'Basalto', base: '#15171b', perla: '#6b7686', metal: .5 }, picon: { nombre: 'Picón', base: '#08090a', perla: '#3a3d44', metal: .1 },
  lava: { nombre: 'Lava', base: '#e01e06', perla: '#ffb02a', metal: .3 }, coral: { nombre: 'Coral', base: '#e8583c', perla: '#ffc8a0', metal: .15 }, platano: { nombre: 'Plátano', base: '#f0c81c', perla: '#fff6b0', metal: .08 }, aloe: { nombre: 'Aloe', base: '#7ec89a', perla: '#e6ffe8', metal: .2 },
  turquesa: { nombre: 'Turquesa', base: '#08a8a8', perla: '#9affee', metal: .3 }, electrico: { nombre: 'Eléctrico', base: '#1250f0', perla: '#6ae0ff', metal: .4 }, uva: { nombre: 'Uva', base: '#2c0f3e', perla: '#c25aff', metal: .5 }, malva: { nombre: 'Malva', base: '#9a6ad0', perla: '#f0d0ff', metal: .3 },
};
// metal null: el del color. barniz: capa brillante por encima. perla: cuánto cambia de tono
export const ACABADOS = {
  serie: { nombre: 'De serie', metal: null, rugosidad: .38, barniz: 1, perla: 1 }, brillo: { nombre: 'Brillo', metal: 0, rugosidad: .34, barniz: 1, perla: .15 }, metal: { nombre: 'Metalizado', metal: .82, rugosidad: .30, barniz: 1, perla: .7 },
  perla: { nombre: 'Perlado', metal: .3, rugosidad: .34, barniz: 1, perla: 2.1 }, satinado: { nombre: 'Satinado', metal: .45, rugosidad: .44, barniz: .06, perla: .6 }, mate: { nombre: 'Mate', metal: 0, rugosidad: .72, barniz: 0, perla: .1 },
  camaleon: { nombre: 'Camaleón', metal: .4, rugosidad: .3, barniz: 1, perla: 4 }, espejo: { nombre: 'Espejo', metal: 1, rugosidad: .1, barniz: 1.25, perla: 1 },
};
export const VINILOS = {
  liso: { nombre: 'Sin vinilo' }, grietas: { nombre: 'Lava' }, viento: { nombre: 'Viento' }, drago: { nombre: 'Drago' }, franjas: { nombre: 'Franjas' }, pintadera: { nombre: 'Pintadera' }, estratos: { nombre: 'Estratos' }, plumas: { nombre: 'Plumas' }, ondas: { nombre: 'Ondas' },
  rofe: { nombre: 'Rofe' }, tuneras: { nombre: 'Tuneras' }, bruma: { nombre: 'Bruma' }, isobaras: { nombre: 'Isobaras' },
  panal: { nombre: 'Panal' }, damero: { nombre: 'Damero' }, llamarada: { nombre: 'Llamarada' }, rayo: { nombre: 'Rayo' }, mitades: { nombre: 'Dos mitades' }, brochazo: { nombre: 'Brochazo' }, doble: { nombre: 'Doble franja' }, astillas: { nombre: 'Astillas' },
};
export const LLANTAS = { estrella: { nombre: 'Estrella' }, malla: { nombre: 'Malla' }, aspa: { nombre: 'Aspa' }, cuenco: { nombre: 'Cuenco' }, disco: { nombre: 'Turbina' }, campo: { nombre: 'Campo' }, abanico: { nombre: 'Abanico' }, erizo: { nombre: 'Erizo' }, trebol: { nombre: 'Trébol' }, timple: { nombre: 'Timple' }, helice: { nombre: 'Hélice' }, gemela: { nombre: 'Gemela' }, rosa: { nombre: 'Rosa' }, cruceta: { nombre: 'Cruceta' }, hondo: { nombre: 'Hondo' } };
// color, rugosidad y metal de la llanta
export const TINTES = {
  grafito: { nombre: 'Grafito', color: '#686f7b', mat: [.23, .86] }, plata: { nombre: 'Plata', color: '#9a9ea5', mat: [.20, .95] }, negro: { nombre: 'Negro', color: '#24262a', mat: [.24, .6] }, blanco: { nombre: 'Blanco', color: '#c9c8c2', mat: [.34, .1] },
  bronce: { nombre: 'Bronce', color: '#7a5024', mat: [.30, .9] }, dorado: { nombre: 'Dorado', color: '#b08a34', mat: [.24, .95] }, rojo: { nombre: 'Rojo', color: '#8e1408', mat: [.28, .5] }, agua: { nombre: 'Agua', color: '#0e7f86', mat: [.26, .7] },
};
export const TALLAS = { serie: { nombre: 'De serie', k: 1 }, grande: { nombre: 'Grande', k: 1.07 }, enorme: { nombre: 'Muy grande', k: 1.14 } };
export const PINZAS = { mostaza: '#d8a012', naranja: '#d8580c', rojo: '#b8240c', azul: '#1c5f8a', miel: '#c06a10', amarillo: '#e8b21c', negro: '#0c0d0f', blanco: '#d8d6ce', verde: '#3a8a24', rosa: '#c83a74' };
export const NEONES = { no: null, fuego: '#ff5a1a', ascua: '#ff7a10', sol: '#ffc21a', ambar: '#ff9a2a', lima: '#a8ff2a', menta: '#3dff8a', agua: '#19e0c4', cielo: '#2aa8ff', indigo: '#4a5aff', violeta: '#a54aff', rosa: '#ff2f78', luna: '#dfe8ff' };
export const LUNAS = { claras: { nombre: 'Claras', color: '#141a1a', opaca: .38 }, serie: { nombre: 'De serie', color: '#0a0d0d', opaca: .62 }, ahumadas: { nombre: 'Ahumadas', color: '#060808', opaca: .84 }, negras: { nombre: 'Negras', color: '#030404', opaca: .97 }, espejo: { nombre: 'Espejo', color: '#7d8a94', opaca: .97, metal: .95 } };
export const CAPOS = { serie: { nombre: 'De serie' }, toma: { nombre: 'Toma' }, doble: { nombre: 'Doble toma' }, branquias: { nombre: 'Branquias' }, volcan: { nombre: 'Volcán' }, trio: { nombre: 'Trío' } };
export const ALAS = { serie: { nombre: 'De serie' }, sin: { nombre: 'Sin alerón' }, labio: { nombre: 'Labio' }, media: { nombre: 'Media' }, alta: { nombre: 'Alta' }, doble: { nombre: 'Doble' }, colin: { nombre: 'Colín' }, gigante: { nombre: 'Gigante' }, triple: { nombre: 'Triple' } };
export const BAJOS = { serie: { nombre: 'De serie' }, filo: { nombre: 'Filo' }, aletines: { nombre: 'Aletines' }, quilla: { nombre: 'Quillas' }, completo: { nombre: 'Kit completo' } };
// Lo que va encima del techo, las colas del escape y el color de los faros
export const TECHOS = { serie: { nombre: 'De serie' }, toma: { nombre: 'Toma de aire' }, focos: { nombre: 'Barra de focos' }, tabla: { nombre: 'Tabla de surf' }, aleta: { nombre: 'Aleta' } };
export const ESCAPES = { serie: { nombre: 'De serie' }, doble: { nombre: 'Doble' }, cuatro: { nombre: 'Cuatro colas' }, centro: { nombre: 'Al centro' }, trabuco: { nombre: 'Trabuco' } };
export const FAROS = { serie: { nombre: 'De serie', color: '#fff2df' }, ambar: { nombre: 'Ámbar', color: '#ffb02a' }, hielo: { nombre: 'Hielo', color: '#8ac8ff' }, menta: { nombre: 'Menta', color: '#7affc0' }, violeta: { nombre: 'Violeta', color: '#b07aff' }, rojo: { nombre: 'Rojo', color: '#ff4a3a' } };
export const ALTURAS = { suelo: { nombre: 'A ras', y: -.026 }, baja: { nombre: 'Baja', y: -.013 }, serie: { nombre: 'De serie', y: 0 }, alta: { nombre: 'Alta', y: .035 } };
export const CAIDAS = { recta: { nombre: 'Recta', k: 0 }, serie: { nombre: 'De serie', k: 1 }, abierta: { nombre: 'Abierta', k: 3 } };

const S = (color, vinilo, va, vb, llanta, tinte, pinza, neon) => ({ color, acabado: 'serie', vinilo, va, vb, llanta, tinte, talla: 'serie', pinza, neon, lunas: 'serie', capo: 'serie', ala: 'serie', bajos: 'serie', altura: 'serie', caida: 'serie', techo: 'serie', escape: 'serie', faros: 'serie' });
export const SERIE = {
  guirre: S('brasa', 'plumas', 'picon', 'jable', 'aspa', 'grafito', 'mostaza', 'fuego'), perenquen: S('marea', 'pintadera', 'arena', 'atardecer', 'cuenco', 'blanco', 'naranja', 'agua'),
  malpais: S('basalto', 'grietas', 'atardecer', 'retama', 'cuenco', 'bronce', 'rojo', 'ascua'), cernicalo: S('retama', 'franjas', 'picon', 'brasa', 'malla', 'bronce', 'azul', 'sol'),
  tabaiba: S('tierra', 'estratos', 'picon', 'atardecer', 'campo', 'grafito', 'miel', 'ambar'), alisio: S('salitre', 'viento', 'marea', 'retama', 'disco', 'negro', 'amarillo', 'cielo'),
  jameo: S('tajinaste', 'ondas', 'picon', 'flamenco', 'estrella', 'plata', 'rojo', 'rosa'), mencey: S('laurel', 'drago', 'oro', 'arena', 'estrella', 'bronce', 'negro', 'menta'),
  drago: S('noche', 'astillas', 'brasa', 'retama', 'cruceta', 'bronce', 'naranja', 'fuego'),
  siroco: S('marea', 'rayo', 'salitre', 'retama', 'cuenco', 'blanco', 'amarillo', 'agua'),
  nacar: S('salitre', 'panal', 'noche', 'cobre', 'helice', 'grafito', 'rojo', 'ascua'),
  pardela: S('atardecer', 'brochazo', 'picon', 'arena', 'campo', 'grafito', 'miel', 'sol'), sabina: S('laurel', 'tuneras', 'arena', 'cobre', 'helice', 'plata', 'verde', 'lima'),
  cardon: S('jable', 'damero', 'picon', 'salitre', 'malla', 'negro', 'rojo', 'ascua'), hubara: S('tunera', 'doble', 'salitre', 'picon', 'erizo', 'grafito', 'blanco', 'rosa'),
  garoe: S('charco', 'isobaras', 'salitre', 'noche', 'timple', 'plata', 'azul', 'indigo'), timanfaya: S('picon', 'llamarada', 'brasa', 'retama', 'cruceta', 'negro', 'rojo', 'fuego'),
  lapa: S('salitre', 'doble', 'brasa', 'picon', 'timple', 'blanco', 'rojo', 'no'),
  burgao: S('brasa', 'liso', 'salitre', 'picon', 'campo', 'grafito', 'negro', 'no'),
  majorero: S('cobre', 'estratos', 'arena', 'picon', 'cruceta', 'plata', 'negro', 'ambar'),
  chinijo: S('limon', 'astillas', 'picon', 'salitre', 'helice', 'blanco', 'rojo', 'lima'),
  orchilla: S('lava', 'franjas', 'salitre', 'noche', 'malla', 'blanco', 'amarillo', 'no'),
  falua: S('plata', 'liso', 'picon', 'brasa', 'rosa', 'plata', 'negro', 'no'),
  verode: S('verode', 'ondas', 'salitre', 'picon', 'estrella', 'bronce', 'amarillo', 'lima'),
  tarajal: S('electrico', 'rayo', 'salitre', 'limon', 'gemela', 'negro', 'rojo', 'cielo'),
  bimbache: S('uva', 'doble', 'salitre', 'picon', 'cuenco', 'grafito', 'naranja', 'violeta'),
  tenique: S('laurel', 'rofe', 'arena', 'cobre', 'trebol', 'grafito', 'miel', 'no'),
  guayota: S('platano', 'brochazo', 'picon', 'uva', 'hondo', 'dorado', 'rojo', 'violeta'),
  chacara: S('salitre', 'franjas', 'brasa', 'noche', 'abanico', 'dorado', 'rojo', 'no'),
  faycan: S('basalto', 'liso', 'cobre', 'brasa', 'erizo', 'bronce', 'rojo', 'ascua'),
  echeyde: S('oceano', 'mitades', 'limon', 'salitre', 'campo', 'dorado', 'rojo', 'sol'),
  magec: S('turquesa', 'bruma', 'salitre', 'electrico', 'disco', 'blanco', 'azul', 'agua'),
  atlante: S('tajinaste', 'liso', 'picon', 'oro', 'timple', 'plata', 'amarillo', 'no'),
  achaman: S('lava', 'liso', 'picon', 'salitre', 'estrella', 'plata', 'negro', 'rosa'),
  tindaya: S('aloe', 'damero', 'picon', 'limon', 'hondo', 'negro', 'amarillo', 'menta'),
  sirinoque: S('noche', 'viento', 'lava', 'salitre', 'disco', 'rojo', 'blanco', 'fuego'),
  tajogaite: S('coral', 'llamarada', 'picon', 'retama', 'cruceta', 'dorado', 'negro', 'ascua'),
  bencomo: S('oro', 'doble', 'picon', 'salitre', 'timple', 'dorado', 'rojo', 'sol'),
  tibicena: S('picon', 'rayo', 'uva', 'lava', 'cruceta', 'negro', 'rojo', 'violeta'),
};
// Cómo está el primer coche hasta que lo restauras: no se elige, es lo que hay
export const GASTADO = { color: 'arena', acabado: 'gastado', vinilo: 'oxido', va: 'cobre', vb: 'basalto', llanta: 'campo', tinte: 'negro', talla: 'serie', pinza: 'negro', neon: 'no', lunas: 'claras', capo: 'serie', ala: 'serie', bajos: 'serie', altura: 'alta', caida: 'recta' };
/** Con óxido manda el óxido en la chapa; lo demás es lo que le hayas puesto */
export const conOxido = E => ({ ...E, ...Object.fromEntries(['color', 'acabado', 'vinilo', 'va', 'vb'].map(k => [k, GASTADO[k]])) });
/** Tal y como sale de la lona, y lo que queda al quitarle el óxido */
export const deLona = id => ({ ...revisarEstilo(id, null), ...Object.fromEntries(['llanta', 'tinte', 'pinza', 'neon', 'lunas', 'altura', 'caida'].map(k => [k, GASTADO[k]])) });
export const sinOxido = (id, E) => ({ ...E, ...Object.fromEntries(['llanta', 'tinte', 'pinza', 'neon', 'lunas', 'altura', 'caida'].filter(k => E[k] === GASTADO[k]).map(k => [k, SERIE[id][k]])) });
export const CON_ALA = ['nacar', 'guirre', 'perenquen', 'alisio', 'cernicalo', 'drago', 'pardela', 'cardon', 'hubara', 'garoe', 'timanfaya', 'chinijo', 'orchilla', 'tarajal', 'guayota', 'echeyde', 'achaman', 'tindaya', 'sirinoque', 'tajogaite', 'tibicena']; // los que ya salen de fábrica con alerón
export const SIN_TECHO = ['jameo', 'verode']; // son descapotables: no hay dónde poner nada
const VALE = { color: COLORES, acabado: ACABADOS, vinilo: VINILOS, va: COLORES, vb: COLORES, llanta: LLANTAS, tinte: TINTES, talla: TALLAS, pinza: PINZAS, neon: NEONES, lunas: LUNAS, capo: CAPOS, ala: ALAS, bajos: BAJOS, altura: ALTURAS, caida: CAIDAS, techo: TECHOS, escape: ESCAPES, faros: FAROS };

// Puesta a punto: cada mando da por un lado lo que quita por el otro
export const MANDOS = {
  cambio: { nombre: 'Cambio', menos: 'Más salida', mas: 'Más punta' }, tacto: { nombre: 'Tacto', menos: 'Más agarre', mas: 'Más derrape' }, turbo: { nombre: 'Turbo', menos: 'Dura más', mas: 'Empuja más' },
};
export const TOPE = 2;
const entero = v => Number.isFinite(v) ? Math.max(-TOPE, Math.min(TOPE, Math.round(v))) : 0;
export function afinar(m, p) {
  if (!p) return m; const c = entero(p.cambio), a = entero(p.tacto), t = entero(p.turbo); if (!c && !a && !t) return m;
  return { ...m, traccion: m.traccion * (1 - .022 * c), punta: m.punta * (1 + .011 * c), agarre: m.agarre * (1 - .014 * a), derrape: m.derrape * (1 + .07 * a), empuje: (m.empuje ?? 1) + .10 * t, gasto: (m.gasto ?? 1) + .12 * t };
}

export const PLACA = 8;
export const limpiarPlaca = s => typeof s === 'string' ? s.toUpperCase().replace(/[^A-Z0-9Ñ \-]/g, '').replace(/\s+/g, ' ').trimStart().slice(0, PLACA) : '';

// Lo guardado puede venir de otra versión o estar roto: lo que no valga vuelve a como sale de fábrica
export function revisarEstilo(id, g) {
  const o = g && typeof g === 'object' ? g : {}, e = {};
  for (const k in VALE) e[k] = typeof o[k] === 'string' && Object.hasOwn(VALE[k], o[k]) ? o[k] : SERIE[id][k];
  if (SIN_TECHO.includes(id)) e.techo = 'serie'; e.placa = limpiarPlaca(o.placa).trimEnd(); const p = o.puesta && typeof o.puesta === 'object' ? o.puesta : {}; e.puesta = Object.fromEntries(Object.keys(MANDOS).map(k => [k, entero(p[k])])); return e;
}
export const revisarGaraje = g => Object.fromEntries(Object.keys(COCHES).map(id => [id, revisarEstilo(id, g && typeof g === 'object' ? g[id] : null)]));
export const deSerie = id => revisarEstilo(id, null);
export const esDeSerie = (id, e) => JSON.stringify(revisarEstilo(id, e)) === JSON.stringify(deSerie(id));

// Combinación al azar con criterio: el vinilo contrasta con la chapa y la luz acompaña. No toca la matrícula ni la puesta a punto
const claro = c => { const n = parseInt(COLORES[c].base.slice(1), 16); return ((n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11) / 255; };
export function alAzar(id, e, r = Math.random) {
  const de = o => { const l = Array.isArray(o) ? o : Object.keys(o); return l[Math.floor(r() * l.length) % l.length]; }, color = de(COLORES), L = claro(color), lejos = Object.keys(COLORES).filter(k => Math.abs(claro(k) - L) > .22), va = de(lejos);
  return revisarEstilo(id, { ...e, color, acabado: de(ACABADOS), vinilo: de(VINILOS), va, vb: de(Object.keys(COLORES).filter(k => k !== va && k !== color)), llanta: de(LLANTAS), tinte: de(TINTES), talla: de(TALLAS), pinza: de(PINZAS), neon: de(NEONES), lunas: de(LUNAS), capo: de(CAPOS), ala: de(ALAS), bajos: de(BAJOS), altura: de(ALTURAS), caida: de(CAIDAS), techo: de(TECHOS), escape: de(ESCAPES), faros: de(FAROS) });
}
