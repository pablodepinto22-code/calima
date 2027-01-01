// Guía exhaustiva de TODOS los menús, cómo ir a cada sitio paso a paso y enciclopedia de iconos de Rebufo.

/** Avisos de consulta (ya no saltan solos invadiendo el HUD: se consultan en Mapa → Guía o Pausa → Guía) */
export const AVISOS_TUTORIAL = {
  bienvenida: {
    id: 'bienvenida',
    icono: 'tu',
    color: '#ffc92e',
    titulo: 'Fuera del Top 100',
    texto: 'Empiezas sin puesto. Vence a corredores sin banda para entrar en el Ranking de 100 y reclutar tu propia banda de 4 rangos.',
  },
};

/**
 * Explicación exhaustiva de TODOS los menús y ruta exacta para ir a cada sitio del juego.
 * Visible en Mapa → Guía y en Pausa → Guía y Partida.
 */
export const GUIA_MENUS = [
  {
    titulo: '1. Cómo abrir y moverte por los menús principales',
    items: [
      {
        icono: 'circuito',
        color: '#ffc92e',
        nombre: 'Abrir el Mapa y Centro de Mando',
        texto: 'En la calle toca el botón «Mapa» (arriba derecha), pulsa la tecla M, o abre Pausa (‖) → «Mapa y Ranking». Contiene 6 pestañas: Ranking, Calle, Bandas, Mi Banda, Tiendas y Guía.',
      },
      {
        icono: 'mando',
        color: '#3fe6d2',
        nombre: 'Abrir el Menú de Pausa y Ajustes',
        texto: 'Toca el botón «‖» (arriba derecha), pulsa Esc / P o el botón Atrás del móvil. Contiene 4 pestañas: Pausa (acciones rápidas), Controles, Pantalla y sonido, y Guía y Partida.',
      },
      {
        icono: 'atajo',
        color: '#62e86b',
        nombre: 'Entrar a una carrera o tienda conduciendo',
        texto: 'Cualquier destino marcado traza una línea verde sobre el asfalto y muestra la flecha arriba izquierda. Al llegar al punto iluminado, haz el gesto indicado (parar en la marca, frenar, derrapar o cruzar el arco).',
      },
      {
        icono: 'duelo',
        color: '#ff6a2b',
        nombre: 'Ir en coche o Correr ya al instante',
        texto: 'Cuando seleccionas un rival disponible en Ranking, Bandas o una ronda de Ciudad Circuito, tienes dos botones: «Ir en coche» (marca ruta GPS para llegar conduciendo) y «Correr ya» (empieza la carrera directamente).',
      },
    ],
  },
  {
    titulo: '2. Cómo ir al Ranking 100, Modo Automático y las 6 Bandas',
    items: [
      {
        icono: 'tu',
        color: '#ffc92e',
        nombre: 'Ver tu puesto en el Ranking 100 y tu Respeto',
        texto: 'Ruta: Mapa → pestaña «Ranking». Arriba ves tu puesto vivo («Sin Ranking» al empezar hasta #1), tu división (Callejero, Promesa, Veterano, Élite, Profesional), los requisitos de ascenso, tu racha y tu Respeto.',
      },
      {
        icono: 'radares',
        color: '#3fe6d2',
        nombre: 'Alternar Modo Automático y Elegir rival',
        texto: 'Ruta: Mapa → pestaña «Ranking» → botón superior «Modo: Automático / Elegir». En Automático el juego te guía siempre al siguiente rival ideal o requisito de ascenso. En Elegir puedes filtrar (Disponibles, Ascenso / Saltos, Top 10 Pro, Sin banda, Top 100).',
      },
      {
        icono: 'cara',
        color: '#ff4f6d',
        nombre: 'Subir rápido con los 6 escalafones de 4 rangos',
        texto: 'Ruta: Mapa → pestaña «Bandas» → toca una de las 6 bandas (Risco Vivo, Bajamar, Brezo, Picón, Los Alisios, Kilómetro Cero). Verás sus 4 rangos: Rango I (3 pilotos), Rango II (3), Rango III (3) y Líder (Top 7). Si ganas a los 3 de un rango (3/3), abres el rango superior para saltar puestos.',
      },
      {
        icono: 'final',
        color: '#ff5a4f',
        nombre: 'Ir a la Temporada Profesional (Ciudad Circuito)',
        texto: 'Requisito: entrar en el Top 10 del Ranking. En cuanto llegas al #10 o mejor, entra en Mapa → «Ranking» → botón «Temporada Ciudad Circuito (X/10)» o toca la isla de Ciudad Circuito en el mapa. Son 10 carreras por puntos; solo al ganar la temporada puedes adelantar a Darío Vargas al #1.',
      },
    ],
  },
  {
    titulo: 'En la calle: encargos, desafíos y retos',
    items: [
      { icono: 'caja', color: '#62e86b', nombre: 'Tablón de encargos', texto: 'Ruta: Mapa → «Calle». Hay tres a la vez: una entrega con carga frágil, una fuga con gente detrás y una persecución. Toca uno para empezarlo. Cada cinco, un vale para tu banda.' },
      { icono: 'radares', color: '#3fe6d2', nombre: 'Radares, esprints y zonas de derrape', texto: 'Están siempre en la calle y se hacen de paso. Cada uno da hasta tres estrellas, y al juntar estrellas ganas vales y contratos.' },
      { icono: 'duelo', color: '#ff6a2b', nombre: 'Retos por la calle', texto: 'Un rival del Ranking se pone a tu lado y te reta hasta un sitio. Pulsa el turbo para aceptar o sigue tu camino para rechazarlo.' },
      { icono: 'caza', color: '#ff4a5f', nombre: 'Revanchas', texto: 'A quien has ganado puede salir a buscarte. Aguanta, escápate o rómpele el coche: las tres valen.' },
      { icono: 'vigia', color: '#ffc92e', nombre: 'Misiones de tu banda', texto: 'Ruta: Mapa → «Mi Banda» → «Mandar». Quien no corre contigo sale de misión y vuelve al cabo de unas carreras.' },
      { icono: 'mando', color: '#ffffff', nombre: 'El caso Vargas', texto: 'Ruta: Mapa → «Bandas». Cada líder que vences te cuenta lo que vio la noche del accidente. Con cada testimonio, Vargas corre peor en la temporada.' },
    ],
  },
  {
    titulo: '3. Cómo crear, reclutar y gestionar tu propia banda (4 rangos)',
    items: [
      {
        icono: 'equipo',
        color: '#3fe6d2',
        nombre: 'Abrir el menú de Mi Banda',
        texto: 'Ruta rápida: Mapa → pestaña «Mi Banda» (o Pausa → «Mi Banda»). También puedes conducir hasta «Base El Rebufo» desde Mapa → «Tiendas» → «Mi Banda» y frenar en la puerta.',
      },
      {
        icono: 'mando',
        color: '#62e86b',
        nombre: 'Cómo reclutar nuevos pilotos',
        texto: 'Gana a cualquier corredor Sin Banda (los primeros contra los que corres) o de los Rangos I a III de las 6 bandas. Al terminar la carrera saldrá el selector «¿Fichar para tu banda?» para añadirlo a uno de tus 3 rangos (9 plazas + Tú como Líder).',
      },
      {
        icono: 'taller',
        color: '#ff8a1e',
        nombre: 'Colocar miembros por rango y activar ventajas',
        texto: 'Dentro de Mapa → «Mi Banda» ves tu escalafón de 4 rangos. Usa los botones ▲ y ▼ en cada piloto para moverlo de rango: Rango I da +Respeto (hasta +15 %), Rango II rebaja Taller y Coches (hasta −15 %), Rango III da +Dinero (hasta +25 %) y refuerza a tu compañero en pista.',
      },
      {
        icono: 'duelo',
        color: '#ffc92e',
        nombre: 'Elegir compañero en pista y mejorar su coche',
        texto: 'En Mapa → «Mi Banda» (o en Base El Rebufo), pulsa «Elegir» en el piloto que quieres que corra contigo y activa su habilidad con el botón «Equipo» (o tecla F) en carrera. Pulsa «Subir» para mejorar su nivel del 1 al 5.',
      },
    ],
  },
  {
    titulo: '4. Cómo ir a cada tienda y servicio de la isla',
    items: [
      {
        icono: 'taller',
        color: '#ff6a2b',
        nombre: 'Taller (Mejorar piezas, cambiar coche y personalizar)',
        texto: 'Ruta: Mapa → pestaña «Tiendas» → «Taller» (te marca el más cercano de los 4 de la isla). Entra al foso naranja y frena. Dentro tienes 3 pestañas: «Mejoras» (motor, turbo, frenos, gomas, dirección), «Mis coches» y «Personalizar».',
      },
      {
        icono: 'coches',
        color: '#ffc21a',
        nombre: 'La Explanada (Comprar coches mejores)',
        texto: 'Ruta: Mapa → «Tiendas» → «Coches». Para frente al escaparate. Imprescindible para subir en el Ranking: verás la clase actual (D, C, B, A, S) y el techo máximo de cada coche comparado con el tuyo.',
      },
      {
        icono: 'pintura',
        color: '#ff4f93',
        nombre: 'Pintura, Llantas, Carrocería y Luces',
        texto: 'Puedes personalizar todo desde cualquier Taller → «Personalizar», o ir directo desde Mapa → «Tiendas» a Pinturas Buganvilla (color/vinilos), Llantas Rueda Loca (llantas/altura/pinzas), Chapa y Viento (alerón/capó/escape/matrícula) o Neones Marina (faros/neones/lunas).',
      },
      {
        icono: 'gasolina',
        color: '#f0605a',
        nombre: 'Gasolineras (Reparar chapa y llenar turbo gratis)',
        texto: 'Ruta: Mapa → «Tiendas» → «Gasolina». Pasa despacio junto al surtidor para arreglar toda la chapa y llenar el turbo al 100 % sin entrar en ningún menú.',
      },
      {
        icono: 'escuela',
        color: '#f6e58a',
        nombre: 'Escuela de Pilotos (Practicar controles)',
        texto: 'Ruta: Mapa → «Tiendas» → «Escuela». Cruza el arco amarillo para repetir todas las maniobras con lecciones guiadas paso a paso y sin rivales.',
      },
      {
        icono: 'ferri',
        color: '#e9f2ff',
        nombre: 'Ferri de Calima (Carreras libres en otras islas)',
        texto: 'Ruta: Mapa → «Tiendas» → «Otras islas». Sube por la rampa del puerto para elegir cualquier circuito, modo y hora del día sin afectar al Ranking.',
      },
      {
        icono: 'emisora',
        color: '#b592ff',
        nombre: 'Radio Rebufo, Escenas, Personaje y Copias de partida',
        texto: 'Para revivir el prólogo o escenas vistas: Mapa → «Tiendas» → «Ajustes» (Radio Rebufo). Para cambiar nombre/aspecto de tu piloto: Pausa → «Tu personaje». Para controles (joystick/flechas, retrovisor, cámara, FPS, idioma) y copias de seguridad: Pausa → «Controles», «Pantalla y sonido» y «Guía y Partida».',
      },
    ],
  },
];

/** Enciclopedia visual de todos los iconos, modos y roles: visible en Mapa → Guía y en Pausa */
export const GUIA_ICONOS = [
  {
    titulo: 'Iconos del Ranking y las Bandas',
    items: [
      { icono: 'tu', color: '#3fe6d2', nombre: 'Piloto Sin Banda', texto: 'Corredores independientes (los primeros que enfrentas en el #77–#100). Vencerlos da Respeto y permite ficharlos.' },
      { icono: 'cara', color: '#ffffff', nombre: 'Líder de Banda (Top 7)', texto: 'Uno de los 6 líderes que bloquean el Top 7. Se abre al vencer a 3/3 de su Rango III o al entrar en el Top 10.' },
      { icono: 'final', color: '#ff5a4f', nombre: 'Temporada Ciudad Circuito (10 rondas)', texto: 'Solo para el Top 10 Profesional. Diez pruebas por puntos contra los mejores y Darío Vargas.' },
      { icono: 'equipo', color: '#ffc92e', nombre: 'Salto de Escalafón (3/3)', texto: 'Al ganar a 3 pilotos de la misma banda y rango, se abre un corredor del rango superior con prima de Respeto.' },
      { icono: 'cierre', color: '#b592ff', nombre: 'Rival bloqueado', texto: 'Aún está demasiado alto para tu puesto actual. Sube en el Ranking o completa 3/3 en el rango inferior de su banda.' },
      { icono: 'atajo', color: '#ffc21a', nombre: 'Atajos de la isla (43)', texto: 'Se marcan con puntos dorados al descubrirlos. Hallar los 43 te regala el deportivo exclusivo Drago.' },
    ],
  },
  {
    titulo: 'Modos de carrera',
    items: [
      { icono: 'circuito', color: '#ff6a2b', nombre: 'Circuito', texto: 'Carrera a vueltas contra varios rivales: gana quien cruza primero la meta.' },
      { icono: 'travesia', color: '#ff6a2b', nombre: 'Travesía', texto: 'De un punto a otro de la isla sin segunda vuelta: no hay margen para errores.' },
      { icono: 'eliminacion', color: '#ff4a5f', nombre: 'Último fuera', texto: 'Cada pocos segundos queda eliminado el último coche. Aguanta hasta ser el único.' },
      { icono: 'crono', color: '#ffc92e', nombre: 'Contrarreloj', texto: 'Tú solo contra el reloj: busca oro o plata clavando frenadas y atajos.' },
      { icono: 'radares', color: '#3fe6d2', nombre: 'Radares', texto: 'Gana quien suma más km/h al pasar bajo los radares. Guarda el turbo para justo antes.' },
      { icono: 'puertas', color: '#3fe6d2', nombre: 'Puertas', texto: 'El reloj baja sin parar; cada arco que cruzas te regala segundos extra.' },
      { icono: 'caza', color: '#ff4a5f', nombre: 'Caza', texto: 'Tu rival sale con ventaja: acércate con su rebufo, adelántalo y déjalo atrás.' },
      { icono: 'tropel', color: '#ff8a1e', nombre: 'Tropel / Copa de Bandas', texto: 'Parrilla llena de coches; en Copa de Bandas tu compañero también suma puntos contigo.' },
      { icono: 'duelo', color: '#ffffff', nombre: 'El Hilo (1 contra 1)', texto: 'Duelo a solas contra un jefe o Vargas: quien va delante tira del hilo hasta ganarlo.' },
    ],
  },
  {
    titulo: 'Roles de tu compañero en pista',
    items: [
      { icono: 'alisios', color: '#3fe6d2', nombre: 'Rompevientos', texto: 'Se coloca delante de ti para darte rebufo constante y disparar tu velocidad punta.' },
      { icono: 'defensa', color: '#ff4a5f', nombre: 'Cierrapuertas', texto: 'Bloquea y frena a los rivales que intentan adelantarte por detrás.' },
      { icono: 'atajo', color: '#ffc92e', nombre: 'Baquiano', texto: 'Conoce la isla al dedillo: cada atajo que tomas te recarga el turbo mucho más rápido.' },
      { icono: 'picon', color: '#ff8a1e', nombre: 'Abrepuertas', texto: 'Lanza un ataque directo contra el rival que llevas delante para abrirte hueco.' },
      { icono: 'taller', color: '#62e86b', nombre: 'Manitas', texto: 'Endereza tu chapa en plena carrera y te transfiere carga de turbo.' },
    ],
  },
];
