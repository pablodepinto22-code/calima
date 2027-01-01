// Historia de Rebufo: prólogo retransmitido desde el exterior de Ciudad Circuito por el comentarista,
// regreso 5 años después fuera del Top 100, ascenso por pirámides de 4 pisos hasta el Top 10 Profesional
// y Temporada de 10 carreras por puntos contra Darío Vargas.
import { puestoJugador, terminada, TOTAL_RANKING } from './conquista.js';
import { testimonios } from './caso.js';

const X = 'tu', P = 'polvo', VG = 'vargas', BR = 'bruno', CM = 'comentarista', V = 'acto';
const antes = (titulo, ...lineas) => ({ titulo, cuando: 'antes', lineas });
const despues = (titulo, ...lineas) => ({ titulo, cuando: 'despues', lineas });
const llegaA = puesto => e => puestoJugador(e) <= puesto, hablan = n => e => testimonios(e).length >= n, callan = n => e => testimonios(e).length < n;

export const ESCENAS_CAPITULOS = {
  // --- Prólogo exterior en Ciudad Circuito: el comentarista narra la final sobre la parrilla y el circuito ---
  prologo: {
    titulo: 'Final del Campeonato',
    capitulo: 1,
    cuando: 'cine',
    lineas: [
      [CM, 'normal', '¡Buenas noches desde Ciudad Circuito! Parrilla completa, focos encendidos y última carrera del Campeonato de Calima.'],
      [CM, 'risa', 'En primera línea, el vigente campeón Darío Vargas y el aspirante {n}. Dos décimas separan el título en este trazado.'],
      [CM, 'serio', 'Detrás arrancan los líderes de las seis bandas: Bruno, Tino, Nira, Ubay, Doramas y Mateo. Nadie va a levantar el pie hoy.'],
      [P, 'serio', 'Por radio desde boxes, {n}: tienes mejor salida en las curvas lentas. Clava el arranque y no le regales el interior.'],
      [VG, 'burla', '¿Me oyes en tu frecuencia, {n}? Esta parrilla tiene dueño. Si metes el morro por dentro, no acabas la vuelta.'],
      [X, 'furia', 'Guárdate el sermón para el podio, Vargas. Hoy me llevo tu número uno.'],
    ],
  },
  'prologo:apuesta': {
    titulo: 'Semáforo en rojo',
    cuando: 'cine',
    lineas: [
      [CM, 'serio', '¡Rugido en la recta principal! Comisarios fuera de pista, motores al corte y última oportunidad del año.'],
      [CM, 'risa', '¡Se encienden las luces rojas sobre Ciudad Circuito! Todo Calima aguanta la respiración... ¡ARRANCAN!'],
    ],
  },
  'prologo:cae': {
    titulo: 'Bandera roja',
    cuando: 'cine',
    lineas: [
      [CM, 'sorpresa', '¡Recta de meta! Van... ¡Se va la imagen! ¡Hemos perdido todas las cámaras de la recta!'],
      [CM, 'serio', 'Bandera roja. Vuelve la señal... Hay un coche contra el muro. Es el de {n}.'],
      [VG, 'burla', 'Se pasó de frenada, comisarios. Lances de carrera.'],
      [P, 'furia', '¡Le cerraste contra el muro aposta, Vargas! ¡Lo he visto desde boxes!'],
      [VG, 'serio', 'No hay imagen ni telemetría. Solo tu palabra, viejo. Retirad esa chatarra de mi pista.'],
      [X, 'furia', 'Alguien más lo ha visto, Vargas. Volveré a esta parrilla.'],
      [VG, 'burla', 'Sin licencia, sin coche y sin respeto. Aquí arriba no vuelves a entrar, {n}.'],
    ],
  },
  'prologo:embiste': {
    titulo: 'Sin imagen',
    cuando: 'cine',
    lineas: [
      [CM, 'sorpresa', '¡Van emparejados a doscientos! ¡Y se...! ¡Se va la imagen! ¡Hemos perdido todas las cámaras de la recta!'],
      [CM, 'serio', 'Bandera roja. Vuelve la señal... El coche de {n} está contra el muro de boxes.'],
      [P, 'furia', '¡Le has echado contra el muro a propósito, Vargas! ¡Lo he visto desde boxes!'],
      [VG, 'serio', 'No hay imagen ni telemetría. Solo tu palabra, viejo. Lances de carrera.'],
      [CM, 'serio', 'Dirección de carrera culpa a {n} y le retira la licencia. Darío Vargas conserva el número uno.'],
      [X, 'furia', 'Alguien más lo ha visto, Vargas. Voy a volver a por tu sitio.'],
      [VG, 'burla', 'Empieza desde cero si te atreves. Aquí arriba no vuelves a entrar.'],
    ],
  },
  'prologo:taller': {
    titulo: 'Cinco años después',
    cuando: 'cine',
    lineas: [
      [V, 'normal', 'Cinco años después. Regresas a Calima sin licencia, sin coche y fuera del Ranking de los 100.'],
      [P, 'normal', 'Cinco años guardándote el sitio, {n}. Has tardado.'],
      [X, 'serio', 'Lo que dura la sanción. Y Vargas sigue en Ciudad Circuito con mi trofeo.'],
      [P, 'serio', 'Ahora la isla funciona por un Ranking de 100 pilotos ordenado por Respeto. Tú empiezas fuera, sin puesto.'],
      [P, 'normal', 'Toma este Cernícalo. Gana a corredores sin banda para entrar entre los 100 y monta la tuya con los que vayas venciendo.'],
      [P, 'serio', 'Hay seis bandas, y cada una tiene 4 rangos. Si vences a los 3 de un mismo rango, puedes retar al siguiente y subir más rápido.'],
      [X, 'furia', '¿Y cuándo vuelvo a Ciudad Circuito?'],
      [P, 'risa', 'Cuando entres en el Top 10. Ahí empieza la temporada de 10 carreras contra los mejores. Y contra Vargas.'],
    ],
  },

  // --- Progresión coherente ganada por puesto real en el Ranking de 100 ---
  top100: {
    titulo: 'Dentro de los 100',
    capitulo: 2,
    cuando: 'menu',
    si: llegaA(TOTAL_RANKING),
    lineas: [
      [P, 'risa', '¡Ya estás dentro del Top 100, {n}! Tu nombre vuelve a aparecer en las listas de la isla.'],
      [X, 'serio', 'Solo es el principio. Necesito un coche más serio y gente en mi banda.'],
      [P, 'normal', 'Sigue venciendo a iguales de tu categoría y recluta pilotos para llenar los 4 rangos de tu banda: te darán Respeto, descuentos de taller y más dinero.'],
    ],
  },
  top60: {
    titulo: 'El salto de las bandas',
    capitulo: 3,
    cuando: 'menu',
    si: llegaA(60),
    lineas: [
      [V, 'normal', 'Entre los sesenta mejores de Calima. Las seis bandas ya vigilan cada carrera que corres.'],
      [P, 'serio', 'A partir de aquí los coches corren de verdad y nadie regala una frenada.'],
      [P, 'normal', 'Usa los escalafones en el mapa: derrota a 3 pilotos de Rango I de una banda para desafiar al Rango II y dar saltos grandes en el Ranking.'],
      [X, 'risa', 'Perfecto. Voy a subir rango a rango hasta la puerta de Ciudad Circuito.'],
    ],
  },
  top30: {
    titulo: 'La telemetría oculta',
    capitulo: 4,
    cuando: 'menu',
    si: llegaA(30),
    lineas: [
      [P, 'serio', 'Ya estás en el Top 30, {n}. En el paddock de Ciudad Circuito se han puesto nerviosos.'],
      [X, 'sorpresa', '¿Vargas ya sabe que estoy subiendo?'],
      [P, 'serio', 'Lo sabe. Y hay algo que deberías saber tú: las cámaras de la recta no fallaron aquella noche. Alguien las apagó.'],
      [P, 'normal', 'Seis personas corrían justo detrás de ti: los líderes de las seis bandas. Cada uno vio algo, y ninguno ha hablado.', callan(1)],
      [P, 'normal', 'Ya te han empezado a contar lo que vieron. Los otros líderes corrían justo detrás de ti: también saben algo.', hablan(1)],
      [X, 'furia', 'Pues que me lo cuenten después de perder.'],
      [P, 'serio', 'Con cada testimonio, a Vargas le queda menos gente alrededor. Los iremos apuntando en el mapa, en «Bandas».'],
    ],
  },
  top15: {
    titulo: 'A las puertas del Top 10',
    capitulo: 5,
    cuando: 'menu',
    si: llegaA(15),
    lineas: [
      [P, 'serio', 'Top 15 de toda Calima. Aquí arriba los coches son de categoría A y S, y cada trazada tiene que ser limpia.'],
      [X, 'serio', 'Solo unos puestos más para entrar en los 10 Profesionales.'],
      [P, 'normal', 'Afina tu mejor deportivo en el taller y llena el Rango III de tu banda: en Ciudad Circuito no te sobrará ni una décima.'],
    ],
  },
  isla: {
    titulo: 'Piloto Profesional · Top 10',
    capitulo: 6,
    cuando: 'menu',
    si: e => terminada(e),
    lineas: [
      [CM, 'risa', '¡Noticia de última hora en Ciudad Circuito! ¡{n} irrumpe en el Top 10 Profesional tras cinco años fuera!'],
      [VG, 'furia', 'Así que lo lograste. Subiste desde la basura del Ranking para volver a mi pista.'],
      [X, 'serio', 'Diez carreras de temporada por puntos, Vargas. Sin trucos, sin comisarios comprados.'],
      [VG, 'burla', 'Nadie me ha quitado el número uno en cinco años. En diez rondas verás por qué sigo aquí arriba.'],
      [P, 'serio', 'La Temporada Profesional ya está abierta en Ciudad Circuito. Gana puntos en cada ronda y termina primero por delante de Vargas.'],
    ],
  },
  calima: {
    titulo: 'Última ronda por el título',
    capitulo: 7,
    cuando: 'menu',
    si: (e, q) => q.polvo,
    lineas: [
      [CM, 'serio', 'La calima cubre Ciudad Circuito. Todo el campeonato se decide en la décima y última carrera de la temporada.'],
      [P, 'serio', 'Nueve rondas al límite y queda la Gran Final. Vargas va a defender cada metro con todo.'],
      [X, 'furia', 'Dos vueltas bajo la calima y meta donde me rompió el coche. Hoy cae su número uno.'],
    ],
  },
  // --- El caso Vargas: los testimonios de los seis líderes ---
  'caso:tres': {
    titulo: 'Tres que ya no callan',
    cuando: 'menu',
    si: (e, q) => e.ronda === 1 && !q.campeon && testimonios(e).length >= 3,
    lineas: [
      [P, 'serio', 'Tres líderes han contado lo que vieron. Ya no es tu palabra contra la suya, {n}.'],
      [X, 'normal', '¿Basta para reabrir el caso?'],
      [P, 'normal', 'Para eso hacen falta los seis. Pero en el equipo de Vargas ya hay quien no quiere seguir trabajando para él.'],
    ],
  },
  'caso:seis': {
    titulo: 'El caso, completo',
    cuando: 'menu',
    si: (e, q) => e.ronda === 1 && !q.campeon && testimonios(e).length >= 6,
    lineas: [
      [P, 'serio', 'Seis testimonios y seis firmas. Dirección de carrera tiene que reabrir el caso.'],
      [VG, 'furia', '¡Papeles! El número uno se gana en la pista.'],
      [X, 'serio', 'En eso estamos de acuerdo, Vargas. Nos vemos allí.'],
    ],
  },
  'vuelta:antes': antes(
    'La Gran Final',
    [CM, 'risa', '¡Última salida de la Temporada Profesional! Darío Vargas defiende el número uno contra {n}.'],
    [VG, 'serio', 'Aquí acabaste hace cinco años y aquí acabas hoy.'],
    [P, 'normal', 'Los seis han firmado su testimonio, {n}. Hoy las cámaras de la recta no se apagan.', hablan(6)],
    [VG, 'furia', 'Me da igual lo que digan esos seis. Esto se decide en la pista.', hablan(6)],
    [X, 'furia', 'Esta vez no vas a poder cerrarme, Vargas. Voy a ir delante desde la primera curva.'],
  ),
  'vuelta:pierde': despues(
    'Vargas conserva el número uno',
    [VG, 'burla', 'Casi, {n}. Pero el segundo en la tabla no se lleva el número uno.'],
    [P, 'serio', 'Puedes repetir rondas para mejorar puntos o empezar una nueva temporada en Ciudad Circuito hasta superarle.'],
  ),
  'vuelta:gana': despues(
    'Nuevo Número Uno',
    [CM, 'risa', '¡BANDERA A CUADROS EN CIUDAD CIRCUITO! ¡{n} GANA EL CAMPEONATO Y ARREBATA EL NÚMERO UNO A DARÍO VARGAS!'],
    [P, 'risa', '¡Lo has hecho, {n}! ¡De fuera del Top 100 a número uno absoluto de Calima!'],
    [VG, 'pena', 'Me has ganado una temporada entera, sin trucos y en mi propia pista. El uno es tuyo.'],
    [X, 'serio', 'Me rompiste el coche y me obligaste a empezar desde abajo. Solo me hiciste más rápido.'],
    [BR, 'normal', 'Y la telemetría de aquella noche ya es pública, con seis firmas debajo. Toda la isla sabe la verdad.', hablan(6)],
    [P, 'normal', 'De aquella noche quedan líderes por hablar. Pero el número uno ya es tuyo.', callan(6)],
  ),
  epilogo: {
    titulo: 'Número 1 de Calima',
    capitulo: 8,
    cuando: 'menu',
    si: (e, q) => q.campeon,
    lineas: [
      [V, 'normal', 'Amanece sobre Ciudad Circuito. Tu nombre encabeza el Ranking de 100 por encima de Darío Vargas.'],
      [P, 'risa', 'De no tener ni licencia a mandar en el Ranking con tu propia banda.'],
      [V, 'normal', 'Dirección de carrera ha anulado tu sanción. Darío Vargas tendrá que explicar quién apagó las cámaras.', hablan(6)],
      [X, 'normal', 'Y todavía quedan desafíos, atajos y carreras por toda la isla.'],
    ],
  },
  ronda: {
    titulo: 'Nueva temporada',
    cuando: 'menu',
    si: e => e.ronda > 1,
    lineas: [
      [P, 'serio', 'Nueva temporada en Calima. Todos los pilotos del Ranking han subido el nivel de sus coches.'],
      [X, 'risa', 'Que vengan. Esta vez defendemos el número uno.'],
    ],
  },
};
