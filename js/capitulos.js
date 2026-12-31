// Historia de Rebufo: el accidente provocado en Ciudad Circuito, tu regreso desde cero con Polvo,
// la creación de tu banda, los 6 líderes de distrito y el Campeonato de Calima de 10 carreras contra Darío Vargas.
import { terminada } from './conquista.js';

const X = 'tu', P = 'polvo', VG = 'vargas', M = 'mateo', D = 'doramas', T = 'tino', N = 'nira', U = 'ubay', BR = 'bruno', V = 'acto';
const antes = (titulo, ...lineas) => ({ titulo, cuando: 'antes', lineas });
const despues = (titulo, ...lineas) => ({ titulo, cuando: 'despues', lineas });
const lideres = n => e => e.rendidas.length >= n;

export const ESCENAS_CAPITULOS = {
  // --- Prólogo en Ciudad Circuito: en la cima del campeonato, antes del sabotaje de Vargas ---
  prologo: {
    titulo: 'Campeonato de Calima',
    capitulo: 1,
    cuando: 'cine',
    lineas: [
      [V, 'normal', 'Ciudad Circuito. Última cita del Campeonato de Calima. Los seis mejores pilotos de la isla están en parrilla.'],
      [P, 'serio', 'Has llegado hasta aquí a base de manos, {n}. Hoy el título se decide en esta salida.'],
      [VG, 'burla', 'Qué bonito discurso, Polvo. Lástima que los trofeos no se ganen hablando en boxes.'],
      [X, 'serio', 'Llevo tres décimas de ventaja en tu mejor sector, Vargas. En dos vueltas se acaba tu reinado.'],
      [VG, 'furia', 'En este circuito solo cabe un campeón. Si metes el morro por dentro, atente a las consecuencias.'],
      [M, 'risa', '¡Esto huele a goma quemada y ego roto! Arrancad de una vez.'],
    ],
  },
  'prologo:apuesta': {
    titulo: 'Luz verde',
    cuando: 'cine',
    lineas: [
      [BR, 'serio', 'Vargas, recuerda el reglamento. Limpio hasta la meta.'],
      [VG, 'serio', 'El reglamento lo escribe quien cruza primero.'],
      [P, 'serio', 'Ojo con él al final de la recta, {n}. No va a dejarte sitio.'],
      [X, 'furia', 'No necesito que me deje sitio. Voy a pasarle por encima.'],
    ],
  },
  'prologo:cae': {
    titulo: 'Contra el muro',
    cuando: 'cine',
    lineas: [
      [V, 'normal', 'Chispas contra el hormigón. El chasis cede y el campeonato termina entre humo y hierro retorcido.'],
      [VG, 'burla', 'Un error de cálculo, comisarios. Se pasó de frenada.'],
      [P, 'furia', '¡Lo cerraste a propósito, Vargas! ¡Todos lo hemos visto!'],
      [VG, 'serio', 'Sin pruebas solo hay un coche siniestro y un piloto acabado. Retirad la chatarra de mi pista.'],
      [X, 'furia', 'Esto no se queda así, Vargas.'],
      [VG, 'burla', 'Tu carrera acaba de terminar hoy, {n}. Nadie va a volver a darte un asiento.'],
    ],
  },
  'prologo:embiste': {
    titulo: 'Sabotaje a doscientos',
    cuando: 'cine',
    lineas: [
      [V, 'normal', 'Vargas gira el volante en plena recta. El golpe seco te lanza contra el muro de boxes.'],
      [P, 'furia', '¡Lo sacaste de la pista aposta, Vargas! ¡Iba delante de ti!'],
      [VG, 'serio', 'Lances de carrera. Si no aguanta el ritmo de Ciudad Circuito, que se retire.'],
      [BR, 'serio', 'El coche está partido en dos. Los patrocinadores acaban de cancelar su licencia.'],
      [X, 'furia', 'Recuerda bien esta noche, Vargas. Volveré a esa parrilla.'],
      [VG, 'burla', 'Sin coche, sin nombre y sin respeto. Buena suerte con eso.'],
    ],
  },
  'prologo:taller': {
    titulo: 'Cinco años después',
    cuando: 'cine',
    lineas: [
      [V, 'normal', 'Cinco años después. Vuelves a Calima ya retirado, sin licencia y sin nadie esperándote en el muelle.'],
      [P, 'normal', 'Pensaba que te quedarías fuera para siempre, {n}.'],
      [X, 'serio', 'Cinco años viendo a Vargas levantar mi copa en la tele. Ya basta.'],
      [P, 'serio', 'En Ciudad Circuito nadie pronuncia tu nombre. Los seis líderes cierran la parrilla y Vargas manda en todo.'],
      [P, 'normal', 'Aquí tienes este Cernícalo viejo. No corre nada, pero arranca. Si quieres volver, empiezas desde cero.'],
      [X, 'furia', '¿Cómo vuelvo a Ciudad Circuito?'],
      [P, 'serio', 'Toda la isla está abierta. Corre pruebas callejeras, gana Respeto, monta tu propia banda y derrota a los seis líderes.'],
      [P, 'risa', 'Cuando los seis caigan, Ciudad Circuito tendrá que abrirte sus diez carreras del campeonato. Y allí te espera Vargas.'],
    ],
  },

  // --- Progresión por hitos y capítulos (estilo Rush: tensión creciente) ---
  hilos1: {
    titulo: 'El rumor en la calle',
    capitulo: 2,
    cuando: 'menu',
    si: lideres(1),
    lineas: [
      [P, 'serio', 'Uno menos. La calle ya empieza a preguntar quién ha vuelto al asfalto.'],
      [X, 'serio', 'Que pregunten. Aún quedan cinco líderes antes de volver a mi pista.'],
      [P, 'normal', 'Ficha bien a tu gente tras las carreras y mejora sus coches. En las pruebas duras te van a hacer falta.'],
    ],
  },
  luces: {
    titulo: 'Nervios en el paddock',
    capitulo: 3,
    cuando: 'menu',
    si: lideres(2),
    lineas: [
      [V, 'normal', 'Dos líderes han caído. En los boxes de Ciudad Circuito alguien revisa tus tiempos por vuelta.'],
      [P, 'burla', 'Vargas acaba de preguntar por ti a los comisarios. Dice que solo ganas carreras de barrio.'],
      [X, 'risa', 'Si pregunta por mí, es que ya me ve en el retrovisor.'],
      [P, 'serio', 'No te confíes. Los líderes que quedan corren mucho más fino y no regalan ni un vértice.'],
    ],
  },
  hilos3: {
    titulo: 'La grabación borrada',
    capitulo: 4,
    cuando: 'menu',
    si: lideres(3),
    lineas: [
      [P, 'serio', 'Tres líderes fuera. Y ha salido algo que llevaba cinco años enterrado.'],
      [X, 'sorpresa', '¿Las cámaras de la recta de meta?'],
      [P, 'serio', 'Alguien pagó para borrar la telemetría de tu accidente. Bruno era el probador de Vargas esa noche.'],
      [X, 'furia', 'Entonces Bruno va a tener que mirarme a la cara cuando llegue a Kilómetro Cero.'],
    ],
  },
  arena: {
    titulo: 'Tu nombre vuelve a sonar',
    capitulo: 5,
    cuando: 'menu',
    si: lideres(4),
    lineas: [
      [P, 'normal', 'Cuatro líderes derrotados. Tu banda ya manda respeto en toda la isla, {n}.'],
      [X, 'serio', 'No quiero respeto de la calle, Polvo. Quiero las diez carreras de Ciudad Circuito.'],
      [P, 'risa', 'Pues acaba con los dos que faltan y prepárate para la guerra.'],
    ],
  },
  hilos5: {
    titulo: 'A un paso del campeonato',
    capitulo: 6,
    cuando: 'menu',
    si: lideres(5),
    lineas: [
      [P, 'serio', 'Solo queda un líder en pie. Vargas ha movido hilos para subir el nivel de las diez rondas finales.'],
      [X, 'burla', 'Mejor. Así cuando le gane no podrá poner excusas.'],
      [P, 'normal', 'Pon el coche al máximo en el taller antes de abrir las puertas de Ciudad Circuito.'],
    ],
  },
  isla: {
    titulo: 'De vuelta a Ciudad Circuito',
    capitulo: 7,
    cuando: 'menu',
    si: e => terminada(e),
    lineas: [
      [V, 'normal', 'Las puertas de Ciudad Circuito se abren de par en par. Tu nombre vuelve a aparecer en la lista oficial.'],
      [VG, 'furia', 'Así que lo has conseguido. Cinco años haciendo ruido por las cunetas para volver aquí.'],
      [X, 'serio', 'Diez carreras, Vargas. Sin trucos, sin comisarios comprados. Puntos sobre la mesa.'],
      [VG, 'burla', 'Diez pruebas donde no vas a sobrevivir ni a la mitad. Te espero en la parrilla.'],
      [P, 'serio', 'Clasificación, lluvia, eliminación, radares, copa de bandas y el duelo final. Todo empieza ahora, {n}.'],
    ],
  },
  calima: {
    titulo: 'Última ronda',
    capitulo: 8,
    cuando: 'menu',
    si: (e, q) => q.polvo,
    lineas: [
      [V, 'normal', 'La calima cubre Ciudad Circuito. Solo queda la Gran Final de Calima.'],
      [P, 'serio', 'Has aguantado nueve rondas al límite. Vargas sale con todo y va a defender cada metro.'],
      [X, 'furia', 'Dos vueltas por toda la isla y meta en el circuito donde me rompió el coche. Es mía.'],
      [P, 'risa', 'Demuéstrale por qué nunca debió sacarte de la pista.'],
    ],
  },
  'vuelta:antes': antes(
    'La Gran Final',
    [VG, 'serio', 'Dos vueltas bajo la calima. Aquí te saqué hace cinco años y aquí te entierro hoy.'],
    [X, 'furia', 'Esta vez no vas a poder cerrarme, Vargas. Porque voy a ir por delante desde la primera curva.'],
    [P, 'serio', 'Gas limpio, cabeza fría y sin mirar atrás. A por el título, {n}.'],
  ),
  'vuelta:pierde': despues(
    'Aún no ha terminado',
    [VG, 'burla', 'Casi, {n}. Pero el segundo puesto no aparece en las copas.'],
    [P, 'serio', 'Le has visto frenar al límite. Vuelve a salir y quítale esas dos décimas.'],
  ),
  'vuelta:gana': despues(
    'Campeón de Calima',
    [V, 'normal', 'Bandera a cuadros entre la calima. La grada estalla y Darío Vargas golpea el volante en silencio.'],
    [P, 'risa', '¡Lo has hecho, {n}! ¡Cinco años después, el campeonato vuelve a ser tuyo!'],
    [VG, 'pena', 'Me has ganado en mi propia pista. Sin trucos, sin excusas.'],
    [X, 'serio', 'Me rompiste el coche y me obligaste a empezar de cero. Solo me hiciste más rápido.'],
    [BR, 'normal', 'La telemetría de aquella noche ya está en manos de la prensa. Todo el mundo sabe la verdad.'],
    [P, 'normal', 'Tu banda, tus coches y la corona de Calima. Hoy la isla entera recuerda tu nombre.'],
  ),
  epilogo: {
    titulo: 'El trono recuperado',
    capitulo: 9,
    cuando: 'menu',
    si: (e, q) => q.campeon,
    lineas: [
      [V, 'normal', 'Amanece sobre Ciudad Circuito. Tu coche descansa en la línea de meta con el trofeo en el techo.'],
      [P, 'risa', 'De retirado y olvidado a campeón absoluto con tu propia banda.'],
      [X, 'normal', 'Y todavía quedan récords por romper en cada carretera de la isla.'],
      [P, 'normal', 'Cuando quieras, puedes correr otra temporada del campeonato con la parrilla aún más dura.'],
    ],
  },
  ronda: {
    titulo: 'Nueva temporada',
    cuando: 'menu',
    si: e => e.ronda > 1,
    lineas: [
      [P, 'serio', 'Nueva temporada en Calima. Todos los rivales han afinado sus coches para venir a por tu título.'],
      [X, 'risa', 'Que vengan. Esta vez salimos defendiendo el número uno.'],
    ],
  },
};
