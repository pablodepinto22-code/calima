// Historia de Rebufo: prólogo retransmitido desde el exterior de Ciudad Circuito por el comentarista,
// regreso 5 años después fuera del Top 100, ascenso por pirámides de 4 pisos hasta el Top 10 Profesional
// y Temporada de 10 carreras por puntos contra Darío Vargas.
import { puestoJugador, terminada, TOTAL_RANKING } from './conquista.js';

const X = 'tu', P = 'polvo', VG = 'vargas', BR = 'bruno', CM = 'comentarista', V = 'acto';
const antes = (titulo, ...lineas) => ({ titulo, cuando: 'antes', lineas });
const despues = (titulo, ...lineas) => ({ titulo, cuando: 'despues', lineas });
const llegaA = puesto => e => puestoJugador(e) <= puesto;

export const ESCENAS_CAPITULOS = {
  // --- Prólogo exterior en Ciudad Circuito: el comentarista narra la final sobre la parrilla y el circuito ---
  prologo: {
    titulo: 'Final del Campeonato',
    capitulo: 1,
    cuando: 'cine',
    lineas: [
      [CM, 'normal', '¡Buenas noches desde Ciudad Circuito! Parrilla completa, focos encendidos y última carrera del Campeonato de Calima.'],
      [CM, 'risa', 'En primera línea, el vigente campeón Darío Vargas y el aspirante {n}. Dos décimas separan el título en este trazado.'],
      [CM, 'serio', 'Detrás arrancan los seis jefes de la isla: Bruno, Tino, Nira, Ubay, Doramas y Mateo. Nadie va a levantar el pie hoy.'],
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
      [CM, 'sorpresa', '¡ACCIDENTE EN LA RECTA DE META! ¡Chispas contra el hormigón! ¡El coche de {n} queda destrozado!'],
      [VG, 'burla', 'Se pasó de frenada, comisarios. Lances de carrera.'],
      [P, 'furia', '¡Lo cerraste contra el muro aposta, Vargas! ¡Iba emparejado contigo!'],
      [VG, 'serio', 'Sin telemetría solo hay un chasis partido y un piloto acabado. Retirad esa chatarra de mi pista.'],
      [X, 'furia', 'Me has robado el campeonato, Vargas. Volveré a esta parrilla.'],
      [VG, 'burla', 'Sin licencia, sin coche y sin respeto. Tu carrera acaba de morir hoy, {n}.'],
    ],
  },
  'prologo:embiste': {
    titulo: 'Sabotaje en directo',
    cuando: 'cine',
    lineas: [
      [CM, 'sorpresa', '¡BANDERA ROJA! ¡Vargas gira bruscamente sobre {n} a doscientos por hora y lo estrella contra el muro de boxes!'],
      [P, 'furia', '¡Lo sacaste de la pista a propósito delante de toda la grada, Vargas!'],
      [VG, 'serio', 'Lances de carrera. Si no aguanta la presión de Ciudad Circuito, que entregue la licencia.'],
      [BR, 'serio', 'El chasis está partido en dos. Dirección de carrera acaba de revocar su ficha profesional.'],
      [X, 'furia', 'Recuerda bien esta noche, Vargas. Voy a volver a por tu sitio.'],
      [VG, 'burla', 'Empieza desde cero si te atreves. Aquí arriba no vuelves a entrar.'],
    ],
  },
  'prologo:taller': {
    titulo: 'Cinco años después',
    cuando: 'cine',
    lineas: [
      [V, 'normal', 'Cinco años después. Regresas a Calima retirado, sin licencia y fuera del Ranking de los 100 mejores corredores.'],
      [P, 'normal', 'Cinco años fuera del asfalto, {n}. Pensaba que no volverías a pisar la isla.'],
      [X, 'serio', 'Cinco años viendo a Vargas mandar en Ciudad Circuito con mi trofeo. Se acabó.'],
      [P, 'serio', 'Ahora la isla funciona por un Ranking de 100 pilotos ordenado por Respeto. Tú empiezas fuera, sin puesto.'],
      [P, 'normal', 'Toma este Cernícalo. Empieza ganando a corredores sin banda para entrar entre los 100 y reclutar tu propia banda de 4 rangos.'],
      [P, 'serio', 'Cada una de las 6 bandas tiene un escalafón de 4 rangos: si vences a los 3 de un mismo rango, desbloqueas el rango superior para subir más rápido.'],
      [X, 'furia', '¿Y cuándo vuelvo a Ciudad Circuito?'],
      [P, 'risa', 'En cuanto entres en el Top 10 Profesional. Ahí se abren las 10 carreras de temporada por puntos contra la élite y Darío Vargas.'],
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
      [P, 'serio', 'Lo sabe. Y ha salido un dato viejo: la noche de tu accidente alguien apagó las cámaras de la recta. Bruno era su ingeniero de pista.'],
      [X, 'furia', 'Cuando llegue arriba, Bruno y Vargas me van a responder en el asfalto.'],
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
      [P, 'normal', 'Afina tu mejor deportivo en el taller y llena tu Rango III de banda: en Ciudad Circuito no te sobrará ni una décima.'],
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
      [P, 'serio', 'Nueve rondas al límite y llegas vivo a la Gran Final. Vargas va a defender cada metro con todo.'],
      [X, 'furia', 'Dos vueltas bajo la calima y meta donde me rompió el coche. Hoy cae su número uno.'],
    ],
  },
  'vuelta:antes': antes(
    'La Gran Final',
    [CM, 'risa', '¡Última salida de la Temporada Profesional! Darío Vargas defiende el número uno contra {n}.'],
    [VG, 'serio', 'Aquí te saqué hace cinco años y aquí te entierro hoy.'],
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
    [BR, 'normal', 'La telemetría de aquella noche ya es pública. Toda la isla sabe la verdad.'],
  ),
  epilogo: {
    titulo: 'Número 1 de Calima',
    capitulo: 8,
    cuando: 'menu',
    si: (e, q) => q.campeon,
    lineas: [
      [V, 'normal', 'Amanece sobre Ciudad Circuito. Tu nombre encabeza el Ranking de 100 por encima de Darío Vargas.'],
      [P, 'risa', 'De retirado sin puesto a campeón profesional con tu propia banda de cuatro rangos.'],
      [X, 'normal', 'Y todavía quedan récords, atajos y carreras por toda la isla.'],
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
