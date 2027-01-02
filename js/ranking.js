// Ranking dinámico de 100 corredores por Respeto, 6 bandas con pirámide de 4 pisos (3 por piso + jefe)
// y 39 pilotos independientes (sin banda). Sin pantalla ni dependencias circulares.
import { ESCALERA, idDe, PELDANOS } from './escalera.js';
import { NO_SE_VENDE, PRECIOS } from './economia.js';
import { suelo, techo } from './niveles.js';

export const TOTAL_RANKING = 100;
export const TOP_BLOQUEADO = 7; // Los 7 primeros (Vargas + 6 jefes) nunca pueden ser adelantados por el resto de NPCs
export const TOP_PRO = 10; // Entrar en el Top 10 te convierte en Corredor Profesional y abre Ciudad Circuito

/** Los 6 bandos de Calima, ordenados de entrada a élite */
export const BANDAS_ORDEN = ['risco', 'bajamar', 'brezo', 'alisios', 'picon', 'cero'];

export const nombreRango = p => ({ 1: 'Rango I', 2: 'Rango II', 3: 'Rango III', 4: 'Líder' }[p] || 'Sin banda');
export const siglaRango = p => ({ 1: 'R1', 2: 'R2', 3: 'R3', 4: 'Líder' }[p] || '');

export const BANDAS_META = {
  risco: { id: 'risco', nombre: 'Risco Vivo', jefe: 'Mateo', jefeId: 'mateo', color: '#ff4f6d', coche: 'hubara', pintura: 'tajinaste', duelo: 'mirador', zonas: ['flores', 'mirador', 'costa'], lema: 'El que frena primero, paga', respetoBase: 3560, nivelCoche: 76, destreza: 1.094, bote: 4200 },
  bajamar: { id: 'bajamar', nombre: 'Bajamar', jefe: 'Doramas', jefeId: 'doramas', color: '#ffd93b', coche: 'atlante', pintura: 'marea', duelo: 'bocana', zonas: ['muelle', 'naves', 'playa'], lema: 'Aquí se aguanta el golpe sin llorar', respetoBase: 3700, nivelCoche: 80, destreza: 1.104, bote: 4800 },
  brezo: { id: 'brezo', nombre: 'Brezo', jefe: 'Ubay', jefeId: 'ubay', color: '#8fdc5a', coche: 'achaman', pintura: 'laurel', duelo: 'acantilado', zonas: ['campanario', 'lagar', 'cumbre'], lema: 'La niebla no perdona al que duda', respetoBase: 3840, nivelCoche: 83, destreza: 1.114, bote: 5500 },
  alisios: { id: 'alisios', nombre: 'Los Alisios', jefe: 'Nira', jefeId: 'nira', plural: true, color: '#2fb4ff', coche: 'alisio', pintura: 'salitre', duelo: 'nudo', zonas: ['cristal', 'obsidiana', 'nudo'], lema: 'El crono no entiende de excusas', respetoBase: 3980, nivelCoche: 86, destreza: 1.124, bote: 6400 },
  picon: { id: 'picon', nombre: 'Picón', jefe: 'Tino', jefeId: 'tino', color: '#ff8a1e', coche: 'tindaya', pintura: 'brasa', duelo: 'cono', zonas: ['colada', 'cono', 'volcan'], lema: 'Hierro caliente y gas a fondo', respetoBase: 4120, nivelCoche: 89, destreza: 1.132, bote: 7200 },
  cero: { id: 'cero', nombre: 'Kilómetro Cero', jefe: 'Bruno', jefeId: 'bruno', color: '#b592ff', coche: 'garoe', pintura: 'basalto', duelo: 'llanura', zonas: ['terminal', 'plataforma', 'aero'], lema: 'Si vuelves a la parrilla, pásame antes', respetoBase: 4260, nivelCoche: 92, destreza: 1.142, bote: 8200 },
};

export const VARGAS_RANK = {
  id: 'vargas',
  nombre: 'Darío Vargas',
  corto: 'Vargas',
  apodo: 'El Campeón',
  sexo: 'm',
  banda: null,
  piso: 5,
  top7: true,
  esVargas: true,
  coche: 'timanfaya',
  pintura: 'noche',
  nivelCoche: 98,
  destreza: 1.158,
  arrojo: 1,
  respetoBase: 4750,
  circuito: 'gran',
  modo: 'circuito',
  hora: 'calima',
  vueltas: 2,
  desde: null,
  rol: 'cierre',
  bote: 25000,
};

/** 21 pilotos callejeros independientes adicionales para completar los 100 corredores del Ranking */
export const LIBRES_EXTRA = [
  { nombre: 'Kike', apodo: 'Gas Seco', sexo: 'm', rol: 'estela', arrojo: .55, pulla: '¿Cinco años fuera y vuelves con eso?', cae: 'Vale, todavía te acuerdas de conducir.' },
  { nombre: 'Marcos', apodo: 'Bujía', sexo: 'm', rol: 'manitas', arrojo: .5, pulla: 'Si no entras en los cien hoy, apaga y vámonos.', cae: 'Ese coche anda más de lo que parece.' },
  { nombre: 'Saúl', apodo: 'Cuarta Plana', sexo: 'm', rol: 'baquiano', arrojo: .65, pulla: 'En la calle nadie pregunta qué ganaste ayer.', cae: 'Me has sacado dos coches en la frenada.' },
  { nombre: 'Rubén', apodo: 'Cruce Limpio', sexo: 'm', rol: 'cierre', arrojo: .6, pulla: 'Aquí abajo nadie regala un puesto.', cae: 'Buen paso. Te mereces el hueco.' },
  { nombre: 'Gorka', apodo: 'Hierro Viejo', sexo: 'm', rol: 'ariete', arrojo: .75, pulla: 'Con chatarra también se corre, si hay manos.', cae: 'Duro de pelar. Me apunto tu matrícula.' },
  { nombre: 'Sergio', apodo: 'Asfalto Frío', sexo: 'm', rol: 'estela', arrojo: .5, pulla: 'El puesto cien cuesta sudor, no fama.', cae: 'Me dejaste clavado en la salida.' },
  { nombre: 'Aitor', apodo: 'Tope de Giro', sexo: 'm', rol: 'baquiano', arrojo: .6, pulla: 'Vamos a ver si aguantas dos curvas seguidas.', cae: 'No has soltado el gas ni una vez.' },
  { nombre: 'Braulio', apodo: 'Biela', sexo: 'm', rol: 'manitas', arrojo: .45, pulla: 'Ese Cernícalo pide taller a gritos.', cae: 'Pues el Cernícalo me ha pintado la cara.' },
  { nombre: 'César', apodo: 'Punta Seca', sexo: 'm', rol: 'estela', arrojo: .7, pulla: 'Sin banda y sin padrino. Como tiene que ser.', cae: 'Tienes hambre de verdad.' },
  { nombre: 'Damián', apodo: 'Línea Baja', sexo: 'm', rol: 'cierre', arrojo: .65, pulla: 'Por mi interior no pasa nadie.', cae: 'Bueno, casi nadie.' },
  { nombre: 'Efraín', apodo: 'Suelo Mojao', sexo: 'm', rol: 'baquiano', arrojo: .55, pulla: 'Si frenas tarde aquí, acabas en la cuneta.', cae: 'Has entrado fino como un reloj.' },
  { nombre: 'Flavio', apodo: 'Rueda Fina', sexo: 'm', rol: 'estela', arrojo: .6, pulla: 'Me dijeron que estabas acabado.', cae: 'Quien me lo dijo se equivocó.' },
  { nombre: 'Germán', apodo: 'Trompo Corto', sexo: 'm', rol: 'ariete', arrojo: .75, pulla: 'Chapa contra chapa. Sin llorar.', cae: 'Aguantas bien el cuerpo a cuerpo.' },
  { nombre: 'Iker', apodo: 'Escape Libre', sexo: 'm', rol: 'manitas', arrojo: .65, pulla: 'Escucha esto antes de que desaparezca.', cae: 'El que ha desaparecido eres tú.' },
  { nombre: 'Javi', apodo: 'Sin Reloj', sexo: 'm', rol: 'baquiano', arrojo: .55, pulla: 'Corro por libre, pero corro rápido.', cae: 'Si montas banda, avísame.' },
  { nombre: 'Lukas', apodo: 'Doble Recta', sexo: 'm', rol: 'estela', arrojo: .7, pulla: 'En la recta no me coges ni con rebufo.', cae: 'Me has ganado donde duele: en las curvas.' },
  { nombre: 'Manolo', apodo: 'Embrague', sexo: 'm', rol: 'manitas', arrojo: .5, pulla: 'Llevo diez años defendiendo mi sitio.', cae: 'Te lo has ganado a pulso.' },
  { nombre: 'Nico', apodo: 'Curva Ciega', sexo: 'm', rol: 'cierre', arrojo: .7, pulla: 'Conozco cada bache de esta cuesta.', cae: 'Tú también, por lo visto.' },
  { nombre: 'Óscar', apodo: 'Chasis Seco', sexo: 'm', rol: 'ariete', arrojo: .8, pulla: 'Para subir al Top 10 hay que pasar por mí.', cae: 'Tienes ritmo de profesional.' },
  { nombre: 'Ramiro', apodo: 'Goma Dura', sexo: 'm', rol: 'cierre', arrojo: .75, pulla: 'Nadie me quita el sitio sin sudar.', cae: 'Impecable. Sigue subiendo.' },
  { nombre: 'Unai', apodo: 'Último Metro', sexo: 'm', rol: 'estela', arrojo: .85, pulla: 'A un paso del Top 7. No voy a regalarte nada.', cae: 'Nos vemos en Ciudad Circuito.' },
].map(q => ({ ...q, id: idDe(q.nombre) }));

export const EXTRA_DE = Object.fromEntries(LIBRES_EXTRA.map(q => [q.id, q]));

/** Circuitos reales de la isla (fuera de Ciudad Circuito) para repartir a los 93 corredores */
const TRAMOS_ISLA = [
  ['flores', 'circuito', 'claros', 2, null],
  ['flores_r', 'puertas', 'noche', null, null],
  ['escaleras', 'eliminacion', 'noche', null, null],
  ['tejados', 'circuito', 'claros', 2, null],
  ['mirador', 'caza', 'noche', null, .15],
  ['tejados_r', 'circuito', 'claros', 2, null],
  ['mirador_r', 'travesia', 'noche', null, .2],
  ['costa', 'circuito', 'claros', 1, null],
  ['costa_r', 'radares', 'ocaso', null, null],
  ['poniente', 'travesia', 'claros', null, .25],
  ['muelle', 'circuito', 'noche', 2, null],
  ['faro', 'puertas', 'claros', null, null],
  ['muelle_r', 'eliminacion', 'lluvia', null, null],
  ['bocana', 'circuito', 'lluvia', 2, null],
  ['naves', 'tropel', 'noche', null, null],
  ['faro_r', 'radares', 'noche', null, null],
  ['playa', 'circuito', 'claros', 1, null],
  ['litoral', 'travesia', 'ocaso', null, .2],
  ['playa_r', 'caza', 'noche', null, .04],
  ['litoral_r', 'radares', 'claros', null, null],
  ['campanario', 'circuito', 'bruma', 2, null],
  ['aserradero', 'eliminacion', 'claros', null, null],
  ['secadero', 'puertas', 'bruma', null, null],
  ['campanario_r', 'tropel', 'noche', null, null],
  ['secadero_r', 'circuito', 'noche', 2, null],
  ['aserradero_r', 'radares', 'lluvia', null, null],
  ['lagar_r', 'caza', 'noche', null, .1],
  ['cumbre', 'circuito', 'claros', 1, null],
  ['interior', 'travesia', 'claros', null, .45],
  ['travesera', 'radares', 'bruma', null, null],
  ['colada', 'circuito', 'noche', 2, null],
  ['fragua', 'radares', 'lluvia', null, null],
  ['colada_r', 'eliminacion', 'lluvia', null, null],
  ['jable', 'puertas', 'noche', null, null],
  ['fragua_r', 'tropel', 'bruma', null, null],
  ['cono_r', 'circuito', 'noche', 2, null],
  ['jable_r', 'radares', 'noche', null, null],
  ['volcan', 'circuito', 'noche', 1, null],
  ['volcan_r', 'travesia', 'claros', null, .2],
  ['levante', 'caza', 'claros', null, .1],
  ['cristal', 'circuito', 'noche', 2, null],
  ['rascacielos', 'radares', 'noche', null, null],
  ['cristal_r', 'puertas', 'lluvia', null, null],
  ['marea', 'caza', 'claros', null, .35],
  ['obsidiana', 'eliminacion', 'noche', null, null],
  ['linea', 'circuito', 'lluvia', 2, null],
  ['obsidiana_r', 'tropel', 'noche', null, null],
  ['nudo', 'circuito', 'claros', 1, null],
  ['marea_r', 'radares', 'claros', null, null],
  ['anillo', 'travesia', 'ocaso', null, .3],
  ['terminal', 'circuito', 'noche', 2, null],
  ['carga', 'radares', 'claros', null, null],
  ['terminal_r', 'puertas', 'lluvia', null, null],
  ['radar_r', 'tropel', 'noche', null, null],
  ['plataforma', 'eliminacion', 'noche', null, null],
  ['carga_r', 'circuito', 'noche', 2, null],
  ['plataforma_r', 'caza', 'lluvia', null, .02],
  ['llanura', 'circuito', 'claros', 1, null],
  ['aero_r', 'radares', 'noche', null, null],
  ['fuego', 'travesia', 'claros', null, .35],
  ['pinar', 'circuito', 'bruma', 1, null],
  ['cresta', 'travesia', 'claros', null, .2],
  ['central', 'circuito', 'noche', 2, null],
];

const COCHES_TIENDA = Object.keys(PRECIOS).filter(id => !NO_SE_VENDE.includes(id));
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296; };

/** Elige un coche real acorde a la categoría/nivel del corredor (peores puestos -> peores coches; mejores -> mejores) */
function cocheParaNivel(nivel, id, usados = null) {
  const candidatos = COCHES_TIENDA.filter(c => suelo(c) <= nivel + 4 && techo(c) >= nivel - 2);
  const lista = candidatos.length ? candidatos : [COCHES_TIENDA.reduce((a, b) => Math.abs((suelo(b) + techo(b)) / 2 - nivel) < Math.abs((suelo(a) + techo(a)) / 2 - nivel) ? b : a)];
  // Priorizar coches cuya ventana natural encaje y repartir variedad entre puestos cercanos
  lista.sort((a, b) => {
    const repA = usados ? (usados.get(a) || 0) * 8 : 0;
    const repB = usados ? (usados.get(b) || 0) * 8 : 0;
    const da = Math.abs((suelo(a) * .6 + techo(a) * .4) - nivel) + repA + hash(id + a) * 5;
    const db = Math.abs((suelo(b) * .6 + techo(b) * .4) - nivel) + repB + hash(id + b) * 5;
    return da - db;
  });
  const elegido = lista[0];
  if (usados) usados.set(elegido, (usados.get(elegido) || 0) + 1);
  return elegido;
}

const DE_OFICIO = { mecanico: 'manitas', vigia: 'baquiano', maton: 'ariete' };
const TALENTO = { aday: 'baquiano', gara: 'estela', nauzet: 'estela', rayco: 'cierre', chaxi: 'ariete', idaira: 'manitas', airam: 'baquiano', dacil: 'manitas', iballa: 'estela', yeray: 'ariete', cathaysa: 'cierre', ayoze: 'manitas', echedey: 'cierre', sira: 'estela', moneiba: 'baquiano', naira: 'ariete', ancor: 'cierre', bentejui: 'estela' };

/** Construye la tabla maestra de los 100 corredores NPC (#1 Vargas, #2-#7 Jefes, 54 en pisos 1-3, 39 Sin Banda) */
function construirCorredores() {
  const lista = [];
  // 1. #1 Darío Vargas
  lista.push({ ...VARGAS_RANK });

  // 2. #2-#7 Los 6 Jefes de Banda (Piso 4)
  for (const b of BANDAS_ORDEN) {
    const B = BANDAS_META[b];
    lista.push({
      id: B.jefeId,
      nombre: B.jefe,
      corto: B.jefe,
      apodo: `Líder de ${B.nombre}`,
      sexo: B.jefeId === 'nira' ? 'f' : 'm',
      banda: b,
      piso: 4,
      top7: true,
      esVargas: false,
      coche: B.coche,
      pintura: B.pintura,
      nivelCoche: B.nivelCoche,
      destreza: B.destreza,
      arrojo: .92,
      respetoBase: B.respetoBase,
      circuito: B.duelo,
      modo: 'duelo',
      hora: b === 'bajamar' ? 'lluvia' : 'noche',
      vueltas: null,
      desde: null,
      rol: b === 'risco' || b === 'alisios' ? 'estela' : b === 'brezo' ? 'baquiano' : 'cierre',
      bote: B.bote,
    });
  }

  // 3. 54 miembros de las 6 bandas (Piso 3 = 3 tenientes, Piso 2 = 3 suyos[0], Piso 1 = 3 suyos[1])
  //    + 18 independientes de ESCALERA (suyos[2]) + 21 independientes de LIBRES_EXTRA = 39 Sin Banda
  const libresPool = [];
  const piso3 = [], piso2 = [], piso1 = [];

  BANDAS_ORDEN.forEach((b, bi) => {
    const B = BANDAS_META[b];
    B.zonas.forEach((z, zi) => {
      const E = ESCALERA[z];
      piso3.push({ Q: E.teniente, banda: b, bi, zi, piso: 3, zona: z });
      piso2.push({ Q: E.suyos[0], banda: b, bi, zi, piso: 2, zona: z });
      piso1.push({ Q: E.suyos[1], banda: b, bi, zi, piso: 1, zona: z });
      libresPool.push({ Q: E.suyos[2], zona: z, origBi: bi });
    });
  });
  for (const Q of LIBRES_EXTRA) libresPool.push({ Q, zona: null, origBi: -1 });

  // Reparto de los 39 Sin Banda por franjas del Ranking:
  // 3 Élite (#8-#28), 6 Veteranos (#29-#52), 6 Promesas (#53-#76), 24 Callejeros de entrada (#77-#100)
  const libresOrden = [...libresPool].reverse(); // los nuevos de LIBRES_EXTRA salen primero en la base (#77-#100) y algunos arriba
  const libresElite = libresOrden.splice(0, 3);
  const libresVet = libresOrden.splice(0, 6);
  const libresProm = libresOrden.splice(0, 6);
  const libresBase = libresOrden; // 24 exactos

  // Construimos franjas de respeto descendentes para #8..#100 (93 pilotos)
  const franja = (items, rMax, rMin) => {
    const n = items.length;
    return items.map((it, idx) => {
      const f = n > 1 ? idx / (n - 1) : 0;
      const respetoBase = Math.round(rMax - f * (rMax - rMin));
      return { ...it, respetoBase };
    });
  };

  // Ordenar cada rango de banda de la banda más dura (cero) a la inicial (risco)
  const porDureza = L => [...L].sort((a, b) => (b.bi - a.bi) || (b.zi - a.zi));
  const fElite = franja([...libresElite.slice(0, 2), ...porDureza(piso3), libresElite[2]], 3320, 2100); // 21 (#8..#28)
  const fVet = franja([...porDureza(piso2).slice(0, 9), ...libresVet.slice(0, 3), ...porDureza(piso2).slice(9), ...libresVet.slice(3)], 2040, 1120); // 24 (#29..#52)
  const fProm = franja([...porDureza(piso1).slice(0, 9), ...libresProm.slice(0, 3), ...porDureza(piso1).slice(9), ...libresProm.slice(3)], 1080, 470); // 24 (#53..#76)
  const fBase = franja(libresBase, 440, 50); // 24 (#77..#100)

  const resto = [...fElite, ...fVet, ...fProm, ...fBase]; // 21 + 24 + 24 + 24 = 93
  const usados = new Map();
  resto.forEach((it, idx) => {
    const puestoIni = 8 + idx; // 8..100
    const t = (100 - puestoIni) / 92; // 0 en #100 -> 1 en #8
    const Q = it.Q;
    const nivelCoche = Math.round(5 + t * 75); // D 5 en #100 -> S 80 en #8
    const coche = cocheParaNivel(nivelCoche, Q.id, usados);
    const destreza = +(0.942 + t * 0.166).toFixed(4); // 0.942 en #100 -> 1.108 en #8
    const tramo = puestoIni === 100
      ? ['flores', 'circuito', 'claros', 2, null]
      : puestoIni === 99
        ? ['costa', 'circuito', 'claros', 1, null]
        : puestoIni === 98
          ? ['playa', 'circuito', 'claros', 1, null]
          : TRAMOS_ISLA[(idx * 7 + (it.piso || 0) * 5) % TRAMOS_ISLA.length];
    const banda = it.banda || null;
    const B = banda ? BANDAS_META[banda] : null;
    const bote = Math.round((850 + t * t * 5200) / 50) * 50;
    lista.push({
      id: Q.id,
      nombre: Q.nombre,
      corto: Q.nombre,
      apodo: Q.apodo || 'Piloto libre',
      sexo: Q.sexo || 'm',
      banda,
      piso: it.piso || 0,
      top7: false,
      esVargas: false,
      coche,
      pintura: B ? B.pintura : ['arena', 'retama', 'salitre', 'marea', 'brasa', 'laurel'][idx % 6],
      nivelCoche,
      destreza,
      arrojo: Q.arrojo ?? (.45 + t * .45),
      respetoBase: it.respetoBase,
      circuito: tramo[0],
      modo: tramo[1],
      hora: tramo[2],
      vueltas: tramo[3],
      desde: tramo[4],
      rol: Q.rol || TALENTO[Q.id] || DE_OFICIO[Q.oficio] || 'estela',
      pulla: Q.pulla || Q.consejo || 'A ver qué traes hoy.',
      cae: Q.cae || 'Bien corrido.',
      bote,
    });
  });

  // Ordenar maestros por respetoBase descendente (#1..#100)
  lista.sort((a, b) => b.respetoBase - a.respetoBase);
  lista.forEach((c, i) => { c.puestoBase = i + 1; });
  return lista;
}

export const CORREDORES = construirCorredores();
export const CORREDOR_DE = Object.fromEntries(CORREDORES.map(c => [c.id, c]));
export const TOP7_IDS = CORREDORES.filter(c => c.top7).map(c => c.id);
export const JEFES_IDS = CORREDORES.filter(c => c.piso === 4).map(c => c.id);

/** 6 divisiones de Respeto según tu posición real en el Ranking de 100 */
export const CATEGORIAS = [
  { id: 'fuera', nombre: 'Sin Ranking', minPuesto: 101, maxPuesto: 999, color: '#9aa4b2', texto: 'Vuelves tras 5 años fuera del Top 100. Gana a pilotos sin banda para entrar.' },
  { id: 'callejero', nombre: 'Callejero', minPuesto: 77, maxPuesto: 100, color: '#62e86b', texto: 'Ya estás entre los 100. Vence a 4 rivales distintos para optar al ascenso a Promesa.' },
  { id: 'promesa', nombre: 'Promesa', minPuesto: 53, maxPuesto: 76, color: '#3fe6d2', texto: 'Entras en el Rango I de las bandas. Vence a 3 del mismo rango para saltar arriba.' },
  { id: 'veterano', nombre: 'Veterano', minPuesto: 29, maxPuesto: 52, color: '#ffc92e', texto: 'Rivales de Rango II y coches de clase B. Perder contra iguales ya duele.' },
  { id: 'elite', nombre: 'Élite', minPuesto: 11, maxPuesto: 28, color: '#ff8a1e', texto: 'A las puertas del Top 10. Derrumba el Rango III o a un líder para entrar en Ciudad Circuito.' },
  { id: 'pro', nombre: 'Profesional', minPuesto: 1, maxPuesto: 10, color: '#ff4a5f', texto: 'Top 10 profesional. Ciudad Circuito está abierto: 10 carreras de temporada por el título.' },
];

/** Pruebas / requisitos de licencia para cruzar cada división superior */
export const DIVISIONES_ASCENSO = [
  { id: 'promesa', nombre: 'Promesa', umbral: 470, techo: 469, req: { distintos: 4 }, texto: '4 rivales distintos vencidos' },
  { id: 'veterano', nombre: 'Veterano', umbral: 1120, techo: 1119, req: { distintos: 9, rango1: 3 }, texto: '9 distintos y 3 de Rango I' },
  { id: 'elite', nombre: 'Élite', umbral: 2100, techo: 2099, req: { distintos: 15, rango2: 3 }, texto: '15 distintos y 3 de Rango II' },
  { id: 'pro', nombre: 'Profesional', umbral: 3160, techo: 3159, req: { distintos: 22, eliteHito: 1 }, texto: '22 distintos y 1 Líder (o 3 de Rango III)' },
];

export function categoriaDe(puesto) {
  return CATEGORIAS.find(c => puesto >= c.minPuesto && puesto <= c.maxPuesto) || CATEGORIAS[0];
}

/** Cuenta los hitos reales acumulados para las puertas de ascenso entre divisiones */
export function estadoAscenso(e) {
  const v = e?.ranking?.vencidos || {};
  const vencidosIds = Object.keys(v).filter(id => v[id] > 0 && CORREDOR_DE[id]);
  const distintos = vencidosIds.length;
  const rango1 = vencidosIds.filter(id => CORREDOR_DE[id].banda && CORREDOR_DE[id].piso === 1).length;
  const rango2 = vencidosIds.filter(id => CORREDOR_DE[id].banda && CORREDOR_DE[id].piso === 2).length;
  const rango3 = vencidosIds.filter(id => CORREDOR_DE[id].banda && CORREDOR_DE[id].piso === 3).length;
  const lideres = vencidosIds.filter(id => CORREDOR_DE[id].piso === 4).length;
  const hechos = new Set(e?.ranking?.ascensos || []);
  const respeto = Math.max(0, Math.trunc(e?.respeto || 0));

  const cumple = d => {
    if (d.req.distintos && distintos < d.req.distintos) return false;
    if (d.req.rango1 && rango1 < d.req.rango1) return false;
    if (d.req.rango2 && rango2 < d.req.rango2) return false;
    if (d.req.eliteHito && lideres < 1 && rango3 < 3) return false;
    return true;
  };
  const itemsDe = d => {
    const L = [];
    if (d.req.distintos) L.push({ k: 'distintos', lbl: 'Rivales distintos', van: distintos, pide: d.req.distintos, ok: distintos >= d.req.distintos });
    if (d.req.rango1) L.push({ k: 'rango1', lbl: 'Pilotos Rango I', van: rango1, pide: d.req.rango1, ok: rango1 >= d.req.rango1 });
    if (d.req.rango2) L.push({ k: 'rango2', lbl: 'Pilotos Rango II', van: rango2, pide: d.req.rango2, ok: rango2 >= d.req.rango2 });
    if (d.req.eliteHito) L.push({ k: 'eliteHito', lbl: '1 Líder o 3 Rango III', van: lideres >= 1 ? 1 : rango3, pide: lideres >= 1 ? 1 : 3, ok: lideres >= 1 || rango3 >= 3 });
    return L;
  };

  const siguiente = DIVISIONES_ASCENSO.find(d => !hechos.has(d.id)) || null;
  if (!siguiente) {
    return {
      siguiente: null, ok: true, bloqueado: false, techo: Infinity, umbral: 0,
      respeto, pct: 100, items: [], motivo: 'Licencia Profesional completada.',
      stats: { distintos, rango1, rango2, rango3, lideres },
    };
  }
  const ok = cumple(siguiente);
  const items = itemsDe(siguiente);
  const faltan = items.filter(it => !it.ok).map(it => `${it.lbl} (${it.van}/${it.pide})`);
  const prevUmbral = DIVISIONES_ASCENSO[DIVISIONES_ASCENSO.indexOf(siguiente) - 1]?.umbral || 0;
  const pct = Math.max(0, Math.min(100, Math.round((respeto - prevUmbral) / Math.max(1, siguiente.umbral - prevUmbral) * 100)));
  return {
    siguiente,
    ok,
    bloqueado: !ok && respeto >= siguiente.techo,
    techo: siguiente.techo,
    umbral: siguiente.umbral,
    respeto,
    pct,
    items,
    motivo: ok ? `Licencia lista para ${siguiente.nombre}.` : `Para ascender a ${siguiente.nombre}: ${faltan.join(' · ')}.`,
    stats: { distintos, rango1, rango2, rango3, lideres },
  };
}

export const nuevoRanking = () => {
  const respeto = {}, prev = {};
  for (const c of CORREDORES) {
    respeto[c.id] = c.respetoBase;
    prev[c.id] = c.puestoBase;
  }
  prev.tu = TOTAL_RANKING + 1;
  return {
    respeto,
    prev,
    vencidos: {}, // { rivalId: numeroDeVictorias }
    derrotas: {}, // { rivalId: numeroDeDerrotas }
    rachas: {},   // { rivalId: -3..+3 } estado de forma vivo
    revancha: null, // rivalId del último piloto que te venció
    ascensos: [], // IDs de divisiones desbloqueadas
    tick: 0,
    talon: null,  // quien te pisa los talones en la historia: { id, quedan } (puestos.js)
    calma: 0,     // carreras que faltan para que aparezca otro
    hitos: [],    // tramos de la lista ya cobrados
  };
};

export function revisarRanking(g) {
  const r = nuevoRanking();
  if (!g || typeof g !== 'object') return r;
  if (g.respeto && typeof g.respeto === 'object') {
    for (const c of CORREDORES) {
      const v = Number(g.respeto[c.id]);
      if (Number.isFinite(v) && v >= 0) r.respeto[c.id] = Math.trunc(v);
    }
  }
  if (g.prev && typeof g.prev === 'object') {
    for (const k of [...Object.keys(CORREDOR_DE), 'tu']) {
      const v = Number(g.prev[k]);
      if (Number.isFinite(v) && v >= 1 && v <= TOTAL_RANKING + 1) r.prev[k] = Math.trunc(v);
    }
  }
  if (g.vencidos && typeof g.vencidos === 'object') {
    for (const c of CORREDORES) {
      const v = Number(g.vencidos[c.id]);
      if (Number.isFinite(v) && v > 0) r.vencidos[c.id] = Math.trunc(v);
    }
  }
  if (g.derrotas && typeof g.derrotas === 'object') {
    for (const c of CORREDORES) {
      const v = Number(g.derrotas[c.id]);
      if (Number.isFinite(v) && v > 0) r.derrotas[c.id] = Math.trunc(v);
    }
  }
  if (g.rachas && typeof g.rachas === 'object') {
    for (const c of CORREDORES) {
      const v = Number(g.rachas[c.id]);
      if (Number.isFinite(v) && v !== 0) r.rachas[c.id] = Math.max(-3, Math.min(3, Math.trunc(v)));
    }
  }
  if (typeof g.revancha === 'string' && CORREDOR_DE[g.revancha] && !CORREDOR_DE[g.revancha].esVargas) {
    r.revancha = g.revancha;
  }
  if (Array.isArray(g.ascensos)) {
    const valid = new Set(DIVISIONES_ASCENSO.map(d => d.id));
    r.ascensos = [...new Set(g.ascensos.filter(id => valid.has(id)))];
  }
  r.tick = Number.isFinite(g.tick) ? Math.max(0, Math.trunc(g.tick)) : 0;
  if (CORREDOR_DE[g.talon?.id] && g.talon.quedan > 0) r.talon = { id: g.talon.id, quedan: Math.min(9, Math.trunc(g.talon.quedan)) };
  if (g.calma > 0) r.calma = Math.min(9, Math.trunc(g.calma)); if (Array.isArray(g.hitos)) r.hitos = [...new Set(g.hitos.filter(n => n >= 1 && n <= TOTAL_RANKING))];
  normalizarInvariantes(r);
  return r;
}

/**
 * Invariantes duros del Ranking dinámico:
 * 1) Los 7 primeros (Vargas + 6 líderes) nunca pueden bajar por debajo de ningún NPC #8-#100.
 * 2) Los 6 líderes (#2-#7) sí pueden adelantarse entre ellos, pero nunca a Vargas.
 * 3) Vargas conserva siempre el #1 hasta que el protagonista gane la temporada de Ciudad Circuito.
 */
export function normalizarInvariantes(r) {
  const R = r.respeto;
  const vargasR = Math.max(4650, R.vargas ?? VARGAS_RANK.respetoBase);
  R.vargas = vargasR;
  let minJefe = Infinity;
  for (const id of JEFES_IDS) {
    const base = CORREDOR_DE[id].respetoBase;
    const v = Math.max(3460, Math.min(vargasR - 50, R[id] ?? base));
    R[id] = v;
    if (v < minJefe) minJefe = v;
  }
  const techoResto = minJefe - 40;
  for (const c of CORREDORES) {
    if (c.top7) continue;
    R[c.id] = Math.max(25, Math.min(techoResto, R[c.id] ?? c.respetoBase));
  }
}

const esCampGanado = e => !!(e?.campeonTemporada || e?.hechas?.vuelta);

/**
 * Devuelve la clasificación viva completa (101 entradas: los 100 NPCs + 'tu'),
 * respetando estrictamente los bloqueos del Top 7 y de Vargas.
 */
export function tablaRanking(e) {
  const r = e?.ranking || nuevoRanking();
  normalizarInvariantes(r);
  const ganoCamp = esCampGanado(e);
  const rTu = Math.max(0, Math.trunc(e?.respeto || 0));
  const enMiBanda = new Set((e?.banda?.miembros || []).map(m => m.id));

  const filas = CORREDORES.map(c => {
    const racha = r.rachas?.[c.id] || 0;
    const forma = racha >= 2 ? 'fuego' : racha === 1 ? 'alza' : racha <= -2 ? 'baja' : '';
    return {
      ...c,
      esJugador: false,
      enMiBanda: enMiBanda.has(c.id),
      bandaActual: enMiBanda.has(c.id) ? 'tu' : c.banda,
      respeto: r.respeto[c.id] ?? c.respetoBase,
      vencido: (r.vencidos[c.id] || 0) > 0,
      vecesVencido: r.vencidos[c.id] || 0,
      derrotas: r.derrotas?.[c.id] || 0,
      racha,
      forma,
      esRevancha: r.revancha === c.id,
    };
  });

  filas.push({
    id: 'tu',
    nombre: 'Tú',
    corto: 'Tú',
    apodo: ganoCamp ? 'Campeón de Calima' : 'En ascenso',
    banda: e?.banda?.fundada ? 'tu' : null,
    bandaActual: e?.banda?.fundada ? 'tu' : null,
    piso: 4,
    top7: false,
    esVargas: false,
    esJugador: true,
    enMiBanda: true,
    coche: e?.coche || 'cernicalo',
    respeto: rTu,
    vencido: false,
    vecesVencido: 0,
    derrotas: 0,
    racha: e?.racha || 0,
    forma: (e?.racha || 0) >= 2 ? 'fuego' : '',
    esRevancha: false,
  });

  // Ordenar por respeto con bloqueo estricto de Vargas #1 (antes de acabar la campaña) y Top 7 sobre NPCs #8-#100
  filas.sort((a, b) => {
    if (!ganoCamp) {
      if (a.esVargas) return -1;
      if (b.esVargas) return 1;
    } else {
      if (a.esJugador && b.esVargas) return -1;
      if (b.esJugador && a.esVargas) return 1;
      if (a.esJugador) return -1;
      if (b.esJugador) return 1;
      if (a.esVargas) return -1;
      if (b.esVargas) return 1;
    }
    if (a.top7 && !b.top7 && !b.esJugador) return -1;
    if (b.top7 && !a.top7 && !a.esJugador) return 1;
    if (b.respeto !== a.respeto) return b.respeto - a.respeto;
    if (a.esJugador !== b.esJugador) return a.esJugador ? 1 : -1;
    return (a.puestoBase || 999) - (b.puestoBase || 999);
  });

  filas.forEach((f, idx) => {
    f.puesto = idx + 1;
    const antes = r.prev[f.id] ?? f.puesto;
    f.prevPuesto = antes;
    f.delta = antes - f.puesto; // positivo = subió puestos
    f.enTop100 = f.puesto <= TOTAL_RANKING;
    f.categoria = categoriaDe(f.puesto);
  });

  return filas;
}

export function puestoJugador(e) {
  return tablaRanking(e).find(f => f.esJugador)?.puesto ?? (TOTAL_RANKING + 1);
}

export function esProfesional(e) {
  return puestoJugador(e) <= TOP_PRO;
}

export function corredorEn(e, id) {
  return tablaRanking(e).find(f => f.id === id) || null;
}

/** Cuántos pilotos distintos del rango `piso` de la banda `banda` has derrotado */
export function ganadosEnPiso(e, banda, piso) {
  const v = e?.ranking?.vencidos || {};
  return CORREDORES.filter(c => c.banda === banda && c.piso === piso && (v[c.id] || 0) > 0).length;
}

/**
 * Un rango superior `piso` (2, 3 o 4=Líder) de una banda se abre en cuanto vences
 * a los 3 corredores del rango inmediatamente inferior (`piso - 1`) de esa misma banda.
 */
export function pisoDesbloqueadoPorPiramide(e, banda, piso) {
  if (!banda || piso <= 1) return false;
  return ganadosEnPiso(e, banda, piso - 1) >= 3;
}

/** Devuelve el escalafón de 4 rangos de una banda con el estado vivo de cada corredor */
export function piramideBanda(e, banda) {
  const tabla = tablaRanking(e);
  const deBanda = tabla.filter(f => f.banda === banda && !f.esJugador);
  const pisos = {};
  for (const p of [4, 3, 2, 1]) {
    const miembros = deBanda.filter(f => f.piso === p).sort((a, b) => a.puesto - b.puesto);
    pisos[p] = {
      piso: p,
      ganados: miembros.filter(m => m.vencido).length,
      total: miembros.length,
      abiertoPorPiramide: pisoDesbloqueadoPorPiramide(e, banda, p),
      miembros: miembros.map(m => ({ ...m, reto: puedeRetar(e, m.id, tabla) })),
    };
  }
  return pisos;
}

/**
 * Reglas de desafío por categoría de Respeto (±12 puestos) + salto de escalafón (3 del mismo rango -> abre el rango superior) + revancha activa:
 */
export function puedeRetar(e, id, tablaCache = null) {
  const tabla = tablaCache || tablaRanking(e);
  const yo = tabla.find(f => f.esJugador);
  const r = tabla.find(f => f.id === id);
  if (!r || r.esJugador) return { ok: false, tipo: 'bloqueado', motivo: 'No disponible.', bonoRespeto: 0 };
  if (r.esVargas) {
    return {
      ok: false,
      tipo: 'bloqueado',
      motivo: yo.puesto <= TOP_PRO ? 'Corre contra Vargas en la Temporada de Ciudad Circuito.' : 'Entra en el Top 10 Profesional para desafiar a Vargas en Ciudad Circuito.',
      bonoRespeto: 0,
    };
  }

  // 1. Líder de Banda (Top 7, #2-#7): se abre venciendo a los 3 del Rango III de esa banda O siendo Top 10 Pro
  if (r.piso === 4) {
    const g3 = ganadosEnPiso(e, r.banda, 3);
    if (g3 >= 3) return { ok: true, tipo: 'piramide', motivo: 'Escalafón abierto (3/3 de Rango III). ¡Gran prima de Respeto!', bonoRespeto: 1.45 };
    if (yo.puesto <= TOP_PRO) return { ok: true, tipo: 'pro', motivo: 'Duelo de Top 10 Profesional.', bonoRespeto: 1.25 };
    return { ok: false, tipo: 'bloqueado', motivo: `Gana a los 3 pilotos de Rango III de ${BANDAS_META[r.banda].nombre} (${g3}/3) o entra en el Top 10.`, bonoRespeto: 0 };
  }

  // 2. Salto rápido por escalafón de banda (Rango II o Rango III)
  if (r.banda && r.piso >= 2 && pisoDesbloqueadoPorPiramide(e, r.banda, r.piso)) {
    const arriba = r.puesto < yo.puesto - 10;
    return {
      ok: true,
      tipo: 'piramide',
      motivo: arriba ? `Escalafón abierto (3/3 de ${nombreRango(r.piso - 1)}). Ganar te impulsa en el Ranking.` : `Disponible en ${BANDAS_META[r.banda].nombre} (${nombreRango(r.piso)}).`,
      bonoRespeto: arriba ? 1.35 : 1.15,
    };
  }

  // 3. Revancha activa: siempre puedes volver a retar al rival que te venció
  if (r.esRevancha) {
    return {
      ok: true,
      tipo: 'igual',
      motivo: 'Revancha pendiente: ganar devuelve +35 % de Respeto.',
      bonoRespeto: 1,
    };
  }

  // 4. Rivales dentro de tu categoría de Respeto (iguales: hasta 12 puestos por encima, o base Sin Banda #85-#100 al empezar)
  const ventanaArriba = yo.puesto > TOTAL_RANKING ? 85 : Math.max(8, yo.puesto - 12);
  if (r.puesto >= ventanaArriba) {
    const inferior = yo.puesto <= TOTAL_RANKING && r.puesto > yo.puesto + 12;
    return {
      ok: true,
      tipo: inferior ? 'inferior' : 'igual',
      motivo: inferior ? 'Muy por debajo de tu categoría: paga dinero, pero 0 Respeto.' : r.forma === 'fuego' ? 'Igual en racha (🔥): cortarla da +20 % de Respeto.' : 'Igual de tu categoría de Respeto.',
      bonoRespeto: inferior ? 0 : 1,
    };
  }

  // 5. Bloqueado: explicar exactamente cómo abrirlo (subiendo puesto O ganando a 3 del rango inferior)
  if (r.banda && r.piso >= 2) {
    const gAnt = ganadosEnPiso(e, r.banda, r.piso - 1);
    return { ok: false, tipo: 'bloqueado', motivo: `Gana a 3 de ${nombreRango(r.piso - 1)} de ${BANDAS_META[r.banda].nombre} (${gAnt}/3) o sube al #${r.puesto + 12}.`, bonoRespeto: 0 };
  }
  return { ok: false, tipo: 'bloqueado', motivo: `Sube hasta el puesto #${Math.min(TOTAL_RANKING, r.puesto + 12)} para desafiarlo.`, bonoRespeto: 0 };
}

/** Todos los corredores que el jugador puede retar ahora mismo, ordenados del más interesante al menor */
export function rivalesDisponibles(e, tablaCache = null) {
  const tabla = tablaCache || tablaRanking(e);
  return tabla
    .filter(f => !f.esJugador && !f.esVargas)
    .map(f => ({ ...f, reto: puedeRetar(e, f.id, tabla) }))
    .filter(f => f.reto.ok);
}

/**
 * Calcula cuánto Respeto se gana (o pierde) frente a un rival:
 * - Ganar a alguien muy por debajo de tu categoría (>12 puestos debajo) da 0 Respeto.
 * - Subir exige variedad (repetir penaliza fuerte), rachas propias (+5 %..+25 %),
 *   cortar rachas rivales (+20 %) y revanchas (+35 %).
 * - Perder contra un igual o inferior resta bastante Respeto.
 */
export function gananciaRespeto(e, rivalId, gana, multBanda = 1) {
  const tabla = tablaRanking(e);
  const yo = tabla.find(f => f.esJugador);
  const r = tabla.find(f => f.id === rivalId);
  if (!r) return 0;
  const diff = yo.puesto - r.puesto; // >0 si el rival está por encima de ti
  const veces = e?.ranking?.vencidos?.[rivalId] || 0;
  const reto = puedeRetar(e, rivalId, tabla);

  if (!gana) {
    // Perder siempre resta: más contra quien va por debajo de ti, menos si arriesgas contra alguien de muy arriba
    return -Math.min(yo.respeto, diff < 0 ? 40 : diff > 10 ? 14 : 28);
  }
  if (diff < -12 && !r.esRevancha) return 0; // Muy por debajo de tu categoría: 0 Respeto

  let base;
  if (r.piso === 4) base = 155;
  else if (diff > 12) base = 105 + Math.min(60, (diff - 12) * 2.2); // Salto de escalafón
  else if (diff >= 0) base = 52 + Math.min(34, diff * 2.5); // Igual o ligeramente superior
  else base = Math.max(18, 44 + diff * 2.2); // Ligeramente por debajo dentro de categoría

  if (veces === 1) base = Math.round(base * .35);
  else if (veces >= 2) base = Math.round(base * .12);

  const multRacha = (e?.racha || 0) > 0 ? 1 + Math.min(.25, e.racha * .05) : 1;
  const multForma = (e?.ranking?.rachas?.[rivalId] || 0) >= 2 ? 1.20 : 1;
  const multRevancha = e?.ranking?.revancha === rivalId ? 1.35 : 1;
  const mult = Math.max(1, reto.bonoRespeto || 1) * multBanda * multRacha * multForma * multRevancha;
  return Math.max(6, Math.round(base * mult));
}

/** Generador pseudoaleatorio determinista para las jornadas dinámicas del Ranking */
function rng(semilla) {
  let s = (semilla >>> 0) || 1;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}

const moverRacha = (rachas, id, gana) => {
  const act = rachas[id] || 0;
  rachas[id] = gana ? Math.min(3, Math.max(0, act) + 1) : Math.max(-3, Math.min(0, act) - 1);
};

/**
 * Ejecuta una jornada completa del Ranking dinámico tras una carrera:
 * - Actualiza tu Respeto, puertas de ascenso de división, historial H2H y revancha
 * - Simula carreras y rachas de forma entre NPCs (#8-#100 y entre los 6 líderes #2-#7)
 * - Mantiene inviolables los bloqueos del Top 7 y de Vargas #1
 */
export function simularJornadaRanking(e, rivalId, gana, multBanda = 1) {
  const r = e.ranking ||= nuevoRanking();
  r.derrotas ||= {};
  r.rachas ||= {};
  r.ascensos ||= [];
  const tablaAntes = tablaRanking(e);
  const puestoAntes = tablaAntes.find(f => f.esJugador)?.puesto ?? (TOTAL_RANKING + 1);
  // Guardar puestos previos de los 101 corredores para flechas ▲/▼
  for (const f of tablaAntes) r.prev[f.id] = f.puesto;

  const rival = rivalId ? CORREDOR_DE[rivalId] : null;
  let respetoDelta = 0;
  let pisoAbierto = null;
  let revanchaCumplida = false;
  let ascensoDivision = null;
  let ascensoBloqueado = null;
  let motivoAscenso = '';

  if (rival) {
    const respetoAntes = Math.max(0, e.respeto || 0);
    respetoDelta = gananciaRespeto(e, rivalId, gana, multBanda);
    e.respeto = Math.max(0, respetoAntes + respetoDelta);

    const ganAntes = rival.banda && rival.piso >= 1 && rival.piso <= 3 ? ganadosEnPiso(e, rival.banda, rival.piso) : 0;
    if (gana) {
      r.vencidos[rivalId] = (r.vencidos[rivalId] || 0) + 1;
      moverRacha(r.rachas, rivalId, false);
      if (r.revancha === rivalId) { r.revancha = null; revanchaCumplida = true; }
      if (!rival.top7) r.respeto[rivalId] = Math.max(25, (r.respeto[rivalId] || rival.respetoBase) - 24);
      else if (!rival.esVargas) r.respeto[rivalId] = Math.max(3460, (r.respeto[rivalId] || rival.respetoBase) - 30);

      if (rival.banda && rival.piso >= 1 && rival.piso <= 3 && ganAntes < 3 && ganadosEnPiso(e, rival.banda, rival.piso) >= 3) {
        pisoAbierto = { banda: rival.banda, piso: rival.piso + 1 };
      }
    } else {
      r.derrotas[rivalId] = (r.derrotas[rivalId] || 0) + 1;
      moverRacha(r.rachas, rivalId, true);
      if (!rival.esVargas) r.revancha = rivalId;
      if (!rival.top7) r.respeto[rivalId] = (r.respeto[rivalId] || rival.respetoBase) + 32;
      else if (!rival.esVargas) r.respeto[rivalId] = (r.respeto[rivalId] || rival.respetoBase) + 28;
    }

    // Comprobar puertas de ascenso entre divisiones
    const asc = estadoAscenso(e);
    if (asc.siguiente) {
      if (!asc.ok && respetoDelta > 0 && respetoAntes <= asc.techo && e.respeto > asc.techo) {
        e.respeto = asc.techo;
        respetoDelta = e.respeto - respetoAntes;
        ascensoBloqueado = asc.siguiente;
        motivoAscenso = asc.motivo;
      } else if (asc.ok && e.respeto >= asc.umbral) {
        r.ascensos.push(asc.siguiente.id);
        e.respeto += 90;
        respetoDelta += 90;
        ascensoDivision = { id: asc.siguiente.id, nombre: asc.siguiente.nombre };
      }
    }
  }

  // Simular carreras dinámicas entre NPCs (#8-#100 y #2-#7)
  r.tick = (r.tick || 0) + 1;
  const az = rng((e.semilla || 7) * 997 + r.tick * 131 + (e.pruebas || 0) * 17);

  // 1) Peleas entre #8-#100 (solo entre vecinos de nivel cercano)
  const resto = tablaAntes.filter(f => !f.esJugador && !f.top7);
  for (let k = 0; k < 16 && resto.length > 4; k++) {
    const i = Math.floor(az() * (resto.length - 1));
    const salto = 1 + Math.floor(az() * Math.min(6, resto.length - 1 - i));
    const a = resto[i], b = resto[i + salto];
    const delta = 18 + Math.floor(az() * 34);
    const ganaA = az() < .52;
    if (ganaA) {
      r.respeto[a.id] = (r.respeto[a.id] || a.respetoBase) + delta;
      r.respeto[b.id] = Math.max(25, (r.respeto[b.id] || b.respetoBase) - Math.round(delta * .75));
      moverRacha(r.rachas, a.id, true);
      moverRacha(r.rachas, b.id, false);
    } else {
      r.respeto[b.id] = (r.respeto[b.id] || b.respetoBase) + delta;
      r.respeto[a.id] = Math.max(25, (r.respeto[a.id] || a.respetoBase) - Math.round(delta * .75));
      moverRacha(r.rachas, b.id, true);
      moverRacha(r.rachas, a.id, false);
    }
  }

  // 2) Peleas internas entre los 6 líderes (#2-#7): se adelantan entre ellos sin bajar del Top 7 ni pasar a Vargas
  const jefes = [...JEFES_IDS];
  for (let k = 0; k < 2; k++) {
    const i = Math.floor(az() * jefes.length);
    const j = (i + 1 + Math.floor(az() * (jefes.length - 1))) % jefes.length;
    const a = jefes[i], b = jefes[j];
    const delta = 30 + Math.floor(az() * 55);
    if (az() < .5) {
      r.respeto[a] = (r.respeto[a] || CORREDOR_DE[a].respetoBase) + delta;
      r.respeto[b] = (r.respeto[b] || CORREDOR_DE[b].respetoBase) - Math.round(delta * .7);
      moverRacha(r.rachas, a, true);
      moverRacha(r.rachas, b, false);
    } else {
      r.respeto[b] = (r.respeto[b] || CORREDOR_DE[b].respetoBase) + delta;
      r.respeto[a] = (r.respeto[a] || CORREDOR_DE[a].respetoBase) - Math.round(delta * .7);
      moverRacha(r.rachas, b, true);
      moverRacha(r.rachas, a, false);
    }
  }

  normalizarInvariantes(r);
  const tablaAhora = tablaRanking(e);
  const puestoAhora = tablaAhora.find(f => f.esJugador)?.puesto ?? (TOTAL_RANKING + 1);

  return {
    puestoAntes,
    puestoAhora,
    puestoDelta: puestoAntes - puestoAhora,
    respetoDelta,
    entroTop100: puestoAntes > TOTAL_RANKING && puestoAhora <= TOTAL_RANKING,
    entroTop10: puestoAntes > TOP_PRO && puestoAhora <= TOP_PRO,
    pisoAbierto,
    revanchaCumplida,
    ascensoDivision,
    ascensoBloqueado,
    motivoAscenso,
  };
}

/**
 * Selector inteligente del Modo Automático:
 * - Si estás fuera del Top 100 -> elige a los corredores Sin Banda más cercanos (#96-#100)
 * - Si te falta un requisito concreto de licencia para ascender de división -> prioriza un rival que lo avance
 * - Si tienes una revancha activa asumible -> la recomienda para cobrar +35 % Respeto
 * - Si has abierto un rango superior en una banda (3/3 abajo) y tu coche da la talla -> te guía ahí
 * - Si no -> te guía al siguiente igual no vencido más cercano a tu nivel de coche y puesto
 */
export function siguienteRivalAuto(e, nivelTuCoche = 4) {
  const tabla = tablaRanking(e);
  const yo = tabla.find(f => f.esJugador);
  const disp = rivalesDisponibles(e, tabla).filter(r => r.reto.tipo !== 'inferior');
  if (!disp.length) return CORREDORES[CORREDORES.length - 1].id;

  // Fuera del Top 100: empezar por los pilotos sin banda de la base (#92-#100)
  if (yo.puesto > TOTAL_RANKING) {
    const base = disp.filter(r => !r.banda && !r.vencido).sort((a, b) => b.puesto - a.puesto);
    if (base.length) return base[0].id;
  }

  // Revancha pendiente y asumible
  const rev = disp.find(r => r.esRevancha && r.nivelCoche <= nivelTuCoche + 16);
  if (rev) return rev.id;

  // Priorizar hitos de ascenso de división si estás frenado o cerca del umbral
  const asc = estadoAscenso(e);
  if (asc.siguiente && !asc.ok && (asc.bloqueado || asc.pct >= 60)) {
    const sinVencer = disp.filter(r => !r.vencido);
    if (asc.items.some(it => it.k === 'rango1' && !it.ok)) {
      const r1 = sinVencer.filter(r => r.banda && r.piso === 1).sort((a, b) => a.nivelCoche - b.nivelCoche);
      if (r1.length) return r1[0].id;
    }
    if (asc.items.some(it => it.k === 'rango2' && !it.ok)) {
      const r2 = sinVencer.filter(r => r.banda && r.piso === 2).sort((a, b) => a.nivelCoche - b.nivelCoche);
      if (r2.length) return r2[0].id;
    }
    if (asc.items.some(it => it.k === 'eliteHito' && !it.ok)) {
      const r34 = sinVencer.filter(r => r.banda && (r.piso === 4 || r.piso === 3)).sort((a, b) => a.nivelCoche - b.nivelCoche);
      if (r34.length) return r34[0].id;
    }
    if (sinVencer.length) {
      return [...sinVencer].sort((a, b) => Math.abs(a.nivelCoche - nivelTuCoche) - Math.abs(b.nivelCoche - nivelTuCoche))[0].id;
    }
  }

  // Si tienes un salto de escalafón abierto (rango superior sin vencer) cuyo coche está al alcance -> recomiéndalo
  const piramide = disp.filter(r => r.reto.tipo === 'piramide' && !r.vencido && r.nivelCoche <= nivelTuCoche + 26)
    .sort((a, b) => a.nivelCoche - b.nivelCoche);
  if (piramide.length) return piramide[0].id;

  // Si ya llevas 1 o 2 victorias en un rango de banda, prioriza completar el 3/3 de ese mismo rango
  const noVencidos = disp.filter(r => !r.vencido);
  const enProgreso = noVencidos.filter(r => r.banda && r.piso >= 1 && r.piso <= 3 && ganadosEnPiso(e, r.banda, r.piso) > 0)
    .sort((a, b) => Math.abs(a.nivelCoche - nivelTuCoche) - Math.abs(b.nivelCoche - nivelTuCoche));
  if (enProgreso.length) return enProgreso[0].id;

  // Siguiente igual sin vencer más cercano a tu puesto/coche
  const porAjuste = (noVencidos.length ? noVencidos : disp)
    .sort((a, b) => (Math.abs(a.nivelCoche - (nivelTuCoche + 4)) * 2 + Math.abs(a.puesto - Math.max(8, yo.puesto - 6))) - (Math.abs(b.nivelCoche - (nivelTuCoche + 4)) * 2 + Math.abs(b.puesto - Math.max(8, yo.puesto - 6))));
  return porAjuste[0].id;
}
