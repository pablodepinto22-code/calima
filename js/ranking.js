// El Ranking: doscientos corredores, contándote a ti. Manda la suma de puntos de las copas de la última temporada, como en el tenis.
// Aquí están quiénes son, con qué corren y cómo se ordena la lista. Los puntos los reparte liga.js. Solo reglas.
import { ESCALERA, idDe } from './escalera.js';
import { NO_SE_VENDE, PRECIOS } from './economia.js';
import { suelo, techo } from './niveles.js';

export const TOTAL_RANKING = 200;
export const TOP_PRO = 10; // Los diez primeros al acabar el calendario corren el campeonato de Ciudad Circuito

/** Los 6 bandos de Calima, ordenados de entrada a élite */
export const BANDAS_ORDEN = ['risco', 'bajamar', 'brezo', 'alisios', 'picon', 'cero'];

export const nombreRango = p => ({ 1: 'Rango I', 2: 'Rango II', 3: 'Rango III', 4: 'Líder' }[p] || 'Sin banda');
export const siglaRango = p => ({ 1: 'R1', 2: 'R2', 3: 'R3', 4: 'Líder' }[p] || '');

export const BANDAS_META = {
  risco: { id: 'risco', nombre: 'Risco Vivo', jefe: 'Mateo', jefeId: 'mateo', color: '#ff4f6d', coche: 'hubara', pintura: 'tajinaste', duelo: 'mirador', zonas: ['flores', 'mirador', 'costa'], lema: 'El que frena primero, paga', nivelCoche: 76, destreza: 1.094, bote: 4200 },
  bajamar: { id: 'bajamar', nombre: 'Bajamar', jefe: 'Doramas', jefeId: 'doramas', color: '#ffd93b', coche: 'atlante', pintura: 'marea', duelo: 'bocana', zonas: ['muelle', 'naves', 'playa'], lema: 'Aquí se aguanta el golpe sin llorar', nivelCoche: 80, destreza: 1.104, bote: 4800 },
  brezo: { id: 'brezo', nombre: 'Brezo', jefe: 'Ubay', jefeId: 'ubay', color: '#8fdc5a', coche: 'achaman', pintura: 'laurel', duelo: 'acantilado', zonas: ['campanario', 'lagar', 'cumbre'], lema: 'La niebla no perdona al que duda', nivelCoche: 83, destreza: 1.114, bote: 5500 },
  alisios: { id: 'alisios', nombre: 'Los Alisios', jefe: 'Nira', jefeId: 'nira', plural: true, color: '#2fb4ff', coche: 'alisio', pintura: 'salitre', duelo: 'nudo', zonas: ['cristal', 'obsidiana', 'nudo'], lema: 'El crono no entiende de excusas', nivelCoche: 86, destreza: 1.124, bote: 6400 },
  picon: { id: 'picon', nombre: 'Picón', jefe: 'Tino', jefeId: 'tino', color: '#ff8a1e', coche: 'tindaya', pintura: 'brasa', duelo: 'cono', zonas: ['colada', 'cono', 'volcan'], lema: 'Hierro caliente y gas a fondo', nivelCoche: 89, destreza: 1.132, bote: 7200 },
  cero: { id: 'cero', nombre: 'Kilómetro Cero', jefe: 'Bruno', jefeId: 'bruno', color: '#b592ff', coche: 'garoe', pintura: 'basalto', duelo: 'llanura', zonas: ['terminal', 'plataforma', 'aero'], lema: 'En recta no hay excusas', nivelCoche: 92, destreza: 1.142, bote: 8200 },
};

export const VARGAS_RANK = {
  id: 'vargas',
  nombre: 'Darío Vargas',
  corto: 'Vargas',
  apodo: 'El Campeón',
  sexo: 'm',
  banda: null,
  piso: 5,
  esVargas: true,
  coche: 'timanfaya',
  pintura: 'noche',
  nivelCoche: 98,
  destreza: 1.158,
  arrojo: 1,
  circuito: 'gran',
  modo: 'circuito',
  hora: 'calima',
  vueltas: 2,
  desde: null,
  rol: 'cierre',
  bote: 25000,
};

/** Veintiuno que corren por libre y tienen algo que decir */
export const LIBRES_EXTRA = [
  { nombre: 'Kike', apodo: 'Gas Seco', sexo: 'm', rol: 'estela', arrojo: .55, pulla: '¿Y con eso piensas subir?', cae: 'Vale, sabes conducir.' },
  { nombre: 'Marcos', apodo: 'Bujía', sexo: 'm', rol: 'manitas', arrojo: .5, pulla: 'Si hoy no subes, apaga y vámonos.', cae: 'Ese coche anda más de lo que parece.' },
  { nombre: 'Saúl', apodo: 'Cuarta Plana', sexo: 'm', rol: 'baquiano', arrojo: .65, pulla: 'En la calle nadie pregunta qué ganaste ayer.', cae: 'Me has sacado dos coches en la frenada.' },
  { nombre: 'Rubén', apodo: 'Cruce Limpio', sexo: 'm', rol: 'cierre', arrojo: .6, pulla: 'Aquí abajo nadie regala un puesto.', cae: 'Buen paso. Te mereces el hueco.' },
  { nombre: 'Gorka', apodo: 'Hierro Viejo', sexo: 'm', rol: 'ariete', arrojo: .75, pulla: 'Con chatarra también se corre, si hay manos.', cae: 'Duro de pelar. Me apunto tu matrícula.' },
  { nombre: 'Sergio', apodo: 'Asfalto Frío', sexo: 'm', rol: 'estela', arrojo: .5, pulla: 'Aquí abajo se suda, no se firma.', cae: 'Me dejaste clavado en la salida.' },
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

/** Noventa y nueve más, también por libre: nombre, apodo y sexo */
const GENTE_LIBRE = `Aarón,Curva Larga,m|Acaymo,El Callado,m|Agoney,Media Luz,m|Alba,Primera Fila,f|Álex,Sin Espejo,m|Alicia,La Zurda,f|Amanda,Tercera,f|Amaya,Lluvia Fina,f|Ander,El Norte,m|Andrea,Cambio Rápido,f|Ángela,La Puntual,f|Ariadna,Hilo Rojo,f|Artemi,Roca,m|Asier,Dos Tiempos,m|Atenea,La Lista,f|Benito,El Largo,m|Berto,Bocina,m|Blanca,Goma Nueva,f|Borja,Peaje,m|Brenda,Chispa,f|Candela,Mecha Corta,f|Carla,Tinta,f|Carolina,La Maestra,f|Celso,Peso Pluma,m|Clara,Punto Muerto,f|Cristo,El Santo,m|Dácil María,La Otra Dácil,f|Dani,Medio Litro,m|Delia,Marcha Atrás,f|Diego,El Repartidor,m|Doramita,La Menuda,f|Edu,Pata Negra,m|Elena,Volantazo,f|Elías,El Abuelo,m|Ero,Cuneta,m|Estefanía,Carril Bus,f|Eva,Curva Ciega,f|Fabián,El Tuercas,m|Fabiola,Sin Prisa,f|Felipe,Rotonda,m|Fran,Gasoil,m|Gabriela,La Notaria,f|Gaizka,Pedal,m|Gerardo,El Guagüero,m|Gloria,Aleluya,f|Guille,Chapa Fina,m|Gustavo,Trueno,m|Héctor,El Troyano,m|Irene,Luz Larga,f|Iris,Siete Colores,f|Inma,Cuesta Arriba,f|Isaac,El Terrible,m|Jacob,Escalera,m|Jennifer,Uñas Largas,f|Jesús,Milagro,m|Judit,La Fiscal,f|Julia,Nocturna,f|Karim,Arena,m|Laura,Radar,f|Leo,El Felino,m|Lidia,Zigzag,f|Lorena,La Farera,f|Lucía,Cortacésped,f|Luis,El Domingo,m|Manu,Rebote,m|Marcial,Contravía,m|Marta,Tres en Raya,f|Mencía,La Condesa,f|Miriam,Salitre,f|Mónica,Ralentí,f|Nacho,Siesta,m|Natalia,Hielo,f|Noa,La Pólvora,f|Nuria,Ámbar,f|Olga,Bisagra,f|Omar,El Faro,m|Oswaldo,Alfombra Roja,m|Pablo,El Otro,m|Paula,Destornillador,f|Pedro,Piedra,m|Rafa,Doble Fila,m|Raquel,La Relojera,f|Raúl,Matrícula,m|Rebeca,Turbina,f|Ricardo,El Conde,m|Rita,La Cantante,f|Rocío,Parabrisas,f|Samuel,Humo,m|Sandra,Espiral,f|Selene,Luna Nueva,f|Silvia,La Silvestre,f|Tamara,Chincheta,f|Telmo,El Alto,m|Tomás,Hasta que lo vea,m|Vanesa,Rápida,f|Verónica,La Torera,f|Víctor,Segundo,m|Yeray Luis,El Segundo Yeray,m|Zoe,La Última,f`.split('|').map(q => q.split(','));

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

/** Los 199 corredores, del mejor al peor: Vargas, los seis líderes, la gente de las bandas y quienes corren por libre */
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
          esVargas: false,
      coche: B.coche,
      pintura: B.pintura,
      nivelCoche: B.nivelCoche,
      destreza: B.destreza,
      arrojo: .92,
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

  // Los 99 que corren por libre se reparten por toda la lista: cuanto más abajo, más hay
  const conocidos = [...fElite, ...fVet, ...fProm, ...fBase], resto = [], cola = GENTE_LIBRE.map(([nombre, apodo, sexo]) => ({ Q: { nombre, apodo, sexo, id: idDe(nombre) }, libre: true })); let puestos = 0;
  conocidos.forEach((it, k) => { resto.push(it); const toca = Math.round(((k + 1) / conocidos.length) ** 1.35 * (cola.length - 1)); if (k < conocidos.length - 1) while (puestos < toca) resto.push(cola[puestos++]); });
  while (puestos < cola.length) resto.splice(resto.length - 1, 0, cola[puestos++]); // la última de la lista no cambia: es la primera rival
  const usados = new Map();
  resto.forEach((it, idx) => {
    const puestoIni = 8 + idx; // 8..199
    const t = (TOTAL_RANKING - 1 - puestoIni) / (TOTAL_RANKING - 9); // 0 el último -> 1 en #8
    const Q = it.Q;
    const nivelCoche = Math.round(5 + t * 75);
    const coche = cocheParaNivel(nivelCoche, Q.id, usados);
    const destreza = +(0.942 + t * 0.166).toFixed(4); 
    const tramo = puestoIni === TOTAL_RANKING - 1
      ? ['flores', 'circuito', 'claros', 2, null]
      : puestoIni === TOTAL_RANKING - 2
        ? ['costa', 'circuito', 'claros', 1, null]
        : puestoIni === TOTAL_RANKING - 3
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
      esVargas: false,
      coche,
      pintura: B ? B.pintura : ['arena', 'retama', 'salitre', 'marea', 'brasa', 'laurel'][idx % 6],
      nivelCoche,
      destreza,
      arrojo: Q.arrojo ?? (.45 + t * .45),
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

  const jefes = lista.splice(1, 6).sort((a, b) => b.nivelCoche - a.nivelCoche); lista.splice(1, 0, ...jefes); // de Kilómetro Cero a Risco Vivo
  lista.forEach((c, i) => { c.puestoBase = i + 1; });
  return lista;
}

export const CORREDORES = construirCorredores();
export const CORREDOR_DE = Object.fromEntries(CORREDORES.map(c => [c.id, c]));
export const JEFES_IDS = CORREDORES.filter(c => c.piso === 4).map(c => c.id);

/** Las divisiones de la lista. Dicen a qué copas te invitan (liga.js) */
export const CATEGORIAS = [
  { id: 'callejero', nombre: 'Callejero', minPuesto: 141, maxPuesto: 200, color: '#62e86b' },
  { id: 'promesa', nombre: 'Promesa', minPuesto: 81, maxPuesto: 140, color: '#3fe6d2' },
  { id: 'veterano', nombre: 'Veterano', minPuesto: 41, maxPuesto: 80, color: '#ffc92e' },
  { id: 'elite', nombre: 'Élite', minPuesto: 11, maxPuesto: 40, color: '#ff8a1e' },
  { id: 'pro', nombre: 'Profesional', minPuesto: 1, maxPuesto: 10, color: '#ff4a5f' },
];
export const categoriaDe = puesto => CATEGORIAS.find(c => puesto >= c.minPuesto && puesto <= c.maxPuesto) || CATEGORIAS[0];

/** A quién has ganado y quién te ha ganado, cuántas veces. Con quien ganas una vez ya puedes contar para tu banda */
export const nuevoRanking = () => ({ vencidos: {}, derrotas: {} });
export function revisarRanking(g) {
  const r = nuevoRanking(); for (const k of ['vencidos', 'derrotas']) if (g?.[k] && typeof g[k] === 'object') for (const id in g[k]) if (CORREDOR_DE[id] && g[k][id] > 0) r[k][id] = Math.min(9999, Math.trunc(g[k][id]));
  return r;
}

export const suma = L => { let n = 0; if (L) for (const v of L) n += v; return n; };
/** Los puntos de cada cual: lo que lleva sumado en la última temporada */
export const puntosDe = (e, id) => suma(e.liga?.puntos[id]);
const MEMORIA = new WeakMap(); // ordenar doscientos cuesta: se guarda mientras no cambie nada
/** La lista entera, del primero al último. Con los mismos puntos va delante quien mejor era; quien juega, detrás */
export function tablaRanking(e) {
  const L = e.liga, M = MEMORIA.get(L); if (M && M.v === L.v && M.coche === e.coche && M.n === e.pruebas && M.b === e.banda.miembros.length) return M.filas; const mia = new Set(e.banda.miembros.map(m => m.id));
  const filas = CORREDORES.map(c => ({ ...c, esJugador: false, enMiBanda: mia.has(c.id), puntos: suma(L.puntos[c.id]), vencido: (e.ranking.vencidos[c.id] || 0) > 0 }));
  filas.push({ id: 'tu', nombre: 'Tú', corto: 'Tú', apodo: '', banda: e.banda.fundada ? 'tu' : null, piso: 0, esJugador: true, enMiBanda: true, coche: e.coche, puntos: suma(L.puntos.tu), vencido: false, puestoBase: TOTAL_RANKING });
  filas.sort((a, b) => b.puntos - a.puntos || a.puestoBase - b.puestoBase); filas.forEach((f, k) => { f.puesto = k + 1; f.sube = L.antes?.[f.id] ? L.antes[f.id] - f.puesto : 0; });
  MEMORIA.set(L, { v: L.v, coche: e.coche, n: e.pruebas, b: e.banda.miembros.length, filas }); return filas;
}
export const puestoDe = (e, id) => tablaRanking(e).find(f => f.id === id)?.puesto || TOTAL_RANKING;
export const puestoJugador = e => puestoDe(e, 'tu');

/** Los diez de una banda, por rangos, con su puesto de hoy */
export function genteDe(e, banda) { return tablaRanking(e).filter(f => f.banda === banda && !f.esJugador); }
