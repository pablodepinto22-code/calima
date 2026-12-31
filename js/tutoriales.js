// Tutoriales contextuales de cada función y enciclopedia visual de todos los iconos y acciones de Rebufo.

/** Avisos que salen una sola vez al encontrarte por primera vez con cada sistema */
export const AVISOS_TUTORIAL = {
  bienvenida: {
    id: 'bienvenida',
    icono: 'tu',
    color: '#ffc92e',
    titulo: 'Vuelves desde cero',
    texto: 'Toda la isla está abierta. Corre pruebas secundarias para ganar Respeto, dinero y fichajes hasta poder retar a los 6 líderes.',
  },
  mapa_gps: {
    id: 'mapa_gps',
    icono: 'circuito',
    color: '#3fe6d2',
    titulo: 'El Mapa de Calima',
    texto: 'Aquí ves tu rango de Respeto, tu banda, las carreras principales y las 48 secundarias. Toca cualquiera y sigue la línea en el suelo.',
  },
  respeto: {
    id: 'respeto',
    icono: 'cara',
    color: '#ffc92e',
    titulo: 'Sistema de Respeto',
    texto: 'Cada carrera que ganas sube tu Respeto. Al subir de rango se abren tu propia banda, los 6 líderes de distrito y Ciudad Circuito.',
  },
  tu_banda: {
    id: 'tu_banda',
    icono: 'equipo',
    color: '#ff6a2b',
    titulo: 'Funda tu propia banda',
    texto: 'Ya te conocen en la calle. Entra en Mi Banda en el mapa o en el Bar El Rebufo para elegir nombre, color y emblema.',
  },
  fichar: {
    id: 'fichar',
    icono: 'mando',
    color: '#3fe6d2',
    titulo: 'Fichar rivales tras ganar',
    texto: 'Cuando vences a un piloto en una prueba de fichaje, puedes reclutarlo en la pantalla final para que corra contigo con tus colores.',
  },
  equipo_boton: {
    id: 'equipo_boton',
    icono: 'equipo',
    color: '#ffc92e',
    titulo: 'Botón de Equipo en carrera',
    texto: 'Cuando el aro dorado de Equipo se llene, púlsalo para activar la habilidad de tu compañero: abrir rebufo, frenar rivales o reparar chapa.',
  },
  retrovisor: {
    id: 'retrovisor',
    icono: 'radares',
    color: '#3fe6d2',
    titulo: 'Retrovisor y sensor trasero',
    texto: 'El espejo superior te muestra siempre quién viene detrás. Las tres barras LED te avisan si un coche o muro está cerca al frenar o recular.',
  },
  turbo_rebufo: {
    id: 'turbo_rebufo',
    icono: 'duelo',
    color: '#3fe6d2',
    titulo: 'Turbo, rebufo y derrape',
    texto: 'Pégate detrás de un rival para coger rebufo y llenar el turbo. Suéltalo al salir de curvas lentas o justo antes de los radares.',
  },
  atajos: {
    id: 'atajos',
    icono: 'atajo',
    color: '#ffc92e',
    titulo: 'Atajos y barreras rompibles',
    texto: 'Busca vallas de madera o entradas laterales: embístelas a velocidad para abrir atajos. Quedan marcados con puntos dorados en tu mapa.',
  },
  taller: {
    id: 'taller',
    icono: 'taller',
    color: '#ff6a2b',
    titulo: 'Taller y contratos',
    texto: 'En el taller mejoras motor, turbo, frenos y ruedas. Ganar contratos de taller en el mapa te da descuentos permanentes en piezas y coches.',
  },
  campeonato: {
    id: 'campeonato',
    icono: 'final',
    color: '#ff6a5a',
    titulo: 'Campeonato de Ciudad Circuito',
    texto: 'Son 10 carreras distintas con tabla de puntos contra los mejores pilotos y Darío Vargas. Quien sume más puntos se lleva el título.',
  },
};

/** Guía completa de TODOS los iconos y mecánicas: visible en Pausa y en el Mapa */
export const GUIA_ICONOS = [
  {
    titulo: 'Carreras principales y secundarias',
    items: [
      { icono: 'cara', color: '#ffffff', nombre: 'Líder de distrito (Principal)', texto: 'Prueba previa y duelo directo contra uno de los 6 líderes. Se desbloquean subiendo tu Respeto.' },
      { icono: 'final', color: '#ff6a5a', nombre: 'Campeonato de Calima (10 pruebas)', texto: 'Las 10 carreras finales en Ciudad Circuito por puntos contra la élite y Darío Vargas.' },
      { icono: 'mando', color: '#3fe6d2', nombre: 'Prueba de fichaje (Secundaria)', texto: 'Vence a un piloto callejero con nombre propio y podrás ficharlo para tu banda al terminar.' },
      { icono: 'taller', color: '#ff8a1e', nombre: 'Contrato de taller (Secundaria)', texto: 'Paga un 35 % más de dinero y suma un -3 % de descuento permanente en taller y concesionario.' },
      { icono: 'tu', color: '#ffc92e', nombre: 'Pique de respeto (Secundaria)', texto: 'Da el doble de Respeto para subir rápido de rango y desbloquear a los líderes.' },
      { icono: 'radares', color: '#b592ff', nombre: 'Reto de velocidad (Secundaria)', texto: 'Te regala 1 vale gratuito para subir el nivel del coche de un miembro de tu banda.' },
    ],
  },
  {
    titulo: 'Tipos de prueba',
    items: [
      { icono: 'circuito', color: '#ff6a2b', nombre: 'Circuito', texto: 'Carrera a vueltas contra varios rivales: gana quien cruza primero la meta.' },
      { icono: 'travesia', color: '#ff6a2b', nombre: 'Travesía', texto: 'De un punto a otro de la isla sin segunda vuelta: no hay margen para errores.' },
      { icono: 'eliminacion', color: '#ff4a5f', nombre: 'Último fuera', texto: 'Cada pocos segundos queda eliminado el último coche. Aguanta hasta ser el único.' },
      { icono: 'crono', color: '#ffc92e', nombre: 'Contrarreloj', texto: 'Tú solo contra el reloj: busca oro o plata clavando frenadas y atajos.' },
      { icono: 'radares', color: '#3fe6d2', nombre: 'Radares', texto: 'Gana quien suma más km/h al pasar bajo los radares. Guarda el turbo para justo antes.' },
      { icono: 'puertas', color: '#3fe6d2', nombre: 'Puertas', texto: 'El reloj baja sin parar; cada arco que cruzas te regala segundos extra.' },
      { icono: 'caza', color: '#ff4a5f', nombre: 'Caza', texto: 'Tu rival sale con ventaja: acércate con su rebufo, adelántalo y sácalo de distancia.' },
      { icono: 'tropel', color: '#ff8a1e', nombre: 'Tropel / Copa de Bandas', texto: 'Parrilla masiva de coches a la vez; en Copa de Bandas los puntos de tu compañero también suman.' },
      { icono: 'duelo', color: '#ffffff', nombre: 'El Hilo (1 contra 1)', texto: 'Duelo a solas contra un líder o Vargas: quien va delante tira del hilo hasta ganarlo.' },
    ],
  },
  {
    titulo: 'Servicios del mapa abierto',
    items: [
      { icono: 'taller', color: '#ff6a2b', nombre: 'Taller', texto: 'Compra mejoras mecánicas, cambia de coche, quita el óxido y personaliza tu deportivo.' },
      { icono: 'coches', color: '#ffc21a', nombre: 'La Explanada (Coches)', texto: 'Concesionario para comprar deportivos de categorías más altas según subes de nivel.' },
      { icono: 'equipo', color: '#3fe6d2', nombre: 'Base / Bar El Rebufo', texto: 'Gestiona tu banda: nombre, color, emblema, compañero activo y mejoras de sus coches.' },
      { icono: 'gasolina', color: '#f0605a', nombre: 'Gasolinera', texto: 'Pasa despacio junto al surtidor para rellenar el turbo y reparar toda la chapa al instante.' },
      { icono: 'pintura', color: '#ff4f93', nombre: 'Pintura y Vinilos', texto: 'Cambia el color, el acabado y los vinilos de tu coche.' },
      { icono: 'ruedas', color: '#ff8a1e', nombre: 'Llantas y Suspensión', texto: 'Llantas, tamaño, pinzas de freno, altura y caída de ruedas.' },
      { icono: 'piezas', color: '#8fdc5a', nombre: 'Carrocería', texto: 'Alerón, capó, bajos, escapes y matrícula personalizada.' },
      { icono: 'luces', color: '#2fb4ff', nombre: 'Luces y Neones', texto: 'Color de faros, neones inferiores y tintado de lunas.' },
      { icono: 'escuela', color: '#f6e58a', nombre: 'Escuela de Conducción', texto: 'Practica derrapes, rebufo, frenadas, turbo y atajos sin rivales ni presión.' },
      { icono: 'ferri', color: '#e9f2ff', nombre: 'Ferri de Calima', texto: 'Carreras libres en cualquier trazado y hora, o pruebas rápidas sin afectar a la historia.' },
      { icono: 'emisora', color: '#b592ff', nombre: 'Radio Rebufo', texto: 'Ajustes de juego y archivo para volver a ver las escenas de la historia.' },
      { icono: 'atajo', color: '#ffc21a', nombre: 'Atajos de la isla', texto: 'Hay 43 repartidos por Calima. Descubrirlos todos te regala el deportivo exclusivo Drago.' },
    ],
  },
  {
    titulo: 'Roles de tu banda y controles en pantalla',
    items: [
      { icono: 'alisios', color: '#3fe6d2', nombre: 'Rompevientos (Rol)', texto: 'Se coloca delante de ti para darte rebufo constante y disparar tu velocidad punta.' },
      { icono: 'defensa', color: '#ff4a5f', nombre: 'Cierrapuertas (Rol)', texto: 'Bloquea y frena a los rivales que intentan adelantarte por detrás.' },
      { icono: 'atajo', color: '#ffc92e', nombre: 'Baquiano (Rol)', texto: 'Conoce la isla al dedillo: cada atajo que tomas te recarga el turbo mucho más rápido.' },
      { icono: 'picon', color: '#ff8a1e', nombre: 'Abrepuertas (Rol)', texto: 'Lanza un ataque directo contra el rival que llevas delante para abrirte hueco.' },
      { icono: 'taller', color: '#62e86b', nombre: 'Manitas (Rol)', texto: 'Endereza tu chapa en plena carrera y te transfiere carga de turbo.' },
      { icono: 'cierre', color: '#b592ff', nombre: 'Candado / Bloqueado', texto: 'Indica un líder o Ciudad Circuito aún cerrados: sube tu Respeto para desbloquearlos.' },
    ],
  },
];
