// Los seis líderes, en el orden de la historia. Quien pierde cuenta lo que vio la noche del accidente (caso.js) y te da su coche.
const X = 'tu', M = 'mateo', D = 'doramas', T = 'tino', N = 'nira', U = 'ubay', BR = 'bruno';
const antes = (titulo, ...lineas) => ({ titulo, cuando: 'antes', lineas });
const despues = (titulo, ...lineas) => ({ titulo, cuando: 'despues', lineas });

export const ESCENAS_LLAVES = {
  // --- Risco Vivo: Mateo ---
  'banda:risco': antes('Mateo',
    [M, 'risa', '{n}. Creía que la próxima vez que te viera sería en una foto.'],
    [X, 'serio', 'Aquella noche salías detrás de mí, Mateo. Cuéntame qué viste.'],
    [M, 'burla', 'Gáname y te lo cuento. Pierde y te invito a algo, que tampoco es mal plan.']),
  'pierde:risco': despues('Te invito yo', [M, 'risa', 'Lo prometido: pago yo. Cuando quieras la otra mitad del trato, aquí sigo.']),
  'hilo:risco': despues('El refuerzo',
    [M, 'normal', 'Trato es trato. En la parrilla me fijé en su coche: llevaba una barra de acero en el costado.'],
    [M, 'serio', 'Eso pesa y no da velocidad. Solo sirve para dar golpes.'],
    [X, 'serio', '¿Y por qué no lo dijiste?'],
    [M, 'pena', 'Porque nadie me preguntó, y porque me dio miedo. Ya no. Firmo, y llévate mi Falúa: te va a hacer falta.']),

  // --- Bajamar: Doramas ---
  'banda:bajamar': antes('Doramas',
    [D, 'serio', 'Sé a qué vienes. En el puerto se oye todo.'],
    [X, 'serio', 'Por eso vengo. Tú escuchabas la radio de Vargas.'],
    [D, 'normal', 'Con lluvia, de noche y por mi muelle. Si llegas delante, te digo lo que oí.']),
  'pierde:bajamar': despues('El agua manda', [D, 'serio', 'Has corrido contra la lluvia. Hay que correr con ella. Vuelve cuando quieras.']),
  'hilo:bajamar': despues('La frecuencia',
    [D, 'normal', 'Bien corrido. Sigues teniendo lo que tenías, {n}.'],
    [D, 'serio', 'Dos curvas antes del golpe, Vargas preguntó por radio si las cámaras de la recta ya estaban apagadas.'],
    [D, 'serio', 'Y una voz de su equipo le contestó que sí. Firmo eso. Y llévate el Tenique, que por el monte hace falta hierro.']),

  // --- Brezo: Ubay ---
  'banda:brezo': antes('Ubay',
    [U, 'normal', 'Cinco años esperando a que alguien subiera a por este papel.'],
    [X, 'serio', 'Pues ya ha subido alguien. Dámelo.'],
    [U, 'serio', 'Se lo daré a quien pueda usarlo. Demuéstrame que eres tú.']),
  'pierde:brezo': despues('El monte espera', [U, 'normal', 'El papel ha esperado cinco años. Puede esperar otra carrera.']),
  'hilo:brezo': despues('La denuncia',
    [U, 'serio', 'Toma. La denuncia del choque, escrita aquella misma noche. Lleva dos firmas: la mía y otra.'],
    [X, 'sorpresa', 'Esta letra… Es de Polvo.'],
    [U, 'serio', 'La retiró al amanecer. Pregúntale a él por qué. Yo te firmo otra hoy, y te llevas mi Mencey.']),

  // --- Los Alisios: Nira ---
  'banda:alisios': antes('Nira',
    [N, 'burla', 'Llegas once segundos tarde. Ya sé cómo acaba esto.'],
    [X, 'risa', '¿Lo has calculado?'],
    [N, 'serio', 'Yo lo calculo todo. Incluido lo que Vargas quería saber de ti. Gana y te lo enseño.']),
  'pierde:alisios': despues('Como estaba previsto', [N, 'burla', 'Lo que decían mis números. Cámbialos y hablamos.']),
  'hilo:alisios': despues('Los tiempos',
    [N, 'sorpresa', 'Esto no estaba en la hoja. Repasaré la hoja.'],
    [N, 'serio', 'Esta otra es de hace cinco años. Vargas me pidió tus tiempos la víspera. Le sacabas dos décimas en cada vuelta.'],
    [X, 'serio', 'Sabía que no podía ganarme.'],
    [N, 'normal', 'Por dos décimas. Te la firmo. Y toma las llaves del Magec: es lo más preciso que tengo.']),

  // --- Picón: Tino ---
  'banda:picon': antes('Tino',
    [T, 'risa', '¡{n}! ¡La última vez que te vi te saqué yo por la ventanilla!'],
    [X, 'normal', 'Nunca te di las gracias.'],
    [T, 'risa', '¡Dámelas corriendo! ¡Y no levantes el pie, que lo noto!']),
  'pierde:picon': despues('Otra, otra', [T, 'risa', '¡Qué bien lo he pasado! ¡Ponle más motor a eso y repetimos!']),
  'hilo:picon': despues('El asfalto',
    [T, 'risa', '¡Eso era! ¡Así corrías tú!'],
    [T, 'serio', 'Cuando te saqué miré el suelo. Tus marcas de frenada estaban. De las suyas, ni una. Vargas no intentó parar.'],
    [X, 'serio', 'Gracias, Tino. Por las dos cosas.'],
    [T, 'normal', 'Firmo donde digas. Y el Tindaya es tuyo: conmigo solo sube volcanes.']),

  // --- Kilómetro Cero: Bruno ---
  'banda:cero': antes('Bruno',
    [BR, 'serio', 'No tengo nada que contarte.'],
    [X, 'serio', 'Guaci dice que cambias de tema cada vez que se nombra aquella noche.'],
    [BR, 'pena', 'Corre conmigo. Si pierdo, se me habrá acabado la excusa.']),
  'pierde:cero': despues('La excusa', [BR, 'serio', 'Has perdido, así que sigo sin tener nada que contar. Vuelve, {n}. Por favor.']),
  'hilo:cero': despues('La telemetría',
    [BR, 'pena', 'La voz que contestó por radio era la mía. Yo apagué las cámaras. Me lo mandó él, y dije que sí.'],
    [BR, 'serio', 'También me mandó borrar la telemetría. Eso no lo hice. Su volante gira hacia ti medio segundo antes del golpe.'],
    [X, 'furia', 'Cinco años, Bruno.'],
    [BR, 'pena', 'Lo sé. Ven al garaje. Bajo la lona hay otra cosa que tampoco tiré: el chasis de tu Alisio.']),
};
