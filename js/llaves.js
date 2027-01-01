// Los seis jefes del Top 7 (Piso 4 de cada banda): solo hablan cuando ya los has desbloqueado y les plantas cara.
const X = 'tu', P = 'polvo', M = 'mateo', D = 'doramas', T = 'tino', N = 'nira', U = 'ubay', BR = 'bruno';
const antes = (titulo, ...lineas) => ({ titulo, cuando: 'antes', lineas });
const despues = (titulo, ...lineas) => ({ titulo, cuando: 'despues', lineas });

export const ESCENAS_LLAVES = {
  // --- Risco Vivo: Mateo (Piso 4, Top 7) ---
  'banda:risco': antes('Cima de Risco Vivo', [M, 'risa', 'Has barrido a mi gente en el escalafón. Veamos si aguantas al líder de Risco Vivo sin frenar.'], [X, 'serio', 'Quítate del medio, Mateo. Necesito tu sitio en el Top 7.']),
  'pierde:risco': despues('Aprende la bajada', [M, 'risa', 'Te faltó valor en la curva cuatro, {n}. Cuando controles ese coche, vuelve.']),
  'hilo:risco': despues('Primera pista', [M, 'normal', 'Qué ritmo. No mentían sobre lo que hacías en Ciudad Circuito.'], [M, 'serio', 'La noche de tu accidente, Vargas cambió neumáticos cinco minutos antes de salir. Sabía que iba a haber golpe.'], [X, 'furia', 'Gracias, Mateo. Me quedo tu coche y tu respeto.']),

  // --- Bajamar: Doramas (Líder, Top 7) ---
  'banda:bajamar': antes('Muelle de hierro', [D, 'serio', 'Has subido limpio por el escalafón de Bajamar, {n}. Ahora aguanta mi ritmo bajo el agua.'], [X, 'serio', 'No pido respeto gratis. He venido a ganármelo en el asfalto.']),
  'pierde:bajamar': despues('Demasiado peso', [D, 'serio', 'Te has ido largo. En Bajamar hay que tener paciencia. Vuelve cuando controles el coche.']),
  'hilo:bajamar': despues('Lo que se oyó por radio', [D, 'normal', 'Bien corrido. Sigues siendo un piloto de verdad, {n}.'], [D, 'serio', 'Aquella noche oí la frecuencia de boxes: Vargas preguntó si las cámaras de meta estaban apagadas.']),

  // --- Brezo: Ubay (Líder, Top 7) ---
  'banda:brezo': antes('Niebla cerrada', [U, 'serio', 'Superaste mi Rango III. Ahora entra en la niebla conmigo sin levantar el pie.'], [X, 'normal', 'Te sigo hasta el vértice, Ubay.']),
  'pierde:brezo': despues('La montaña manda', [U, 'normal', 'Has dudado medio segundo. En Brezo medio segundo es perder.']),
  'hilo:brezo': despues('El testigo silencioso', [U, 'normal', 'Trazada limpia, sin un solo fallo. Mereces estar en el Top 10.'], [U, 'serio', 'Polvo intentó denunciar el choque aquella noche, pero los patrocinadores de Vargas lo taparon todo.'], [P, 'serio', 'Por eso te esperé cinco años, {n}.']),

  // --- Picón: Tino (Líder, Top 7) ---
  'banda:picon': antes('Hierro al rojo', [T, 'risa', '¡Me has tumbado a los tres del Rango III! ¡Ahora mano a mano hasta que hierva el aceite!'], [X, 'furia', 'Ponte delante y escucha mi escape, Tino.']),
  'pierde:picon': despues('Falta motor', [T, 'risa', '¡Te he pasado por encima! Vuelve al taller y ponle chispa a eso.']),
  'hilo:picon': despues('El chasis roto', [T, 'serio', 'Nadie me había frenado tan tarde en el cono.'], [T, 'normal', 'Yo recogí los restos de tu coche aquella noche, {n}. Ese golpe lateral fue aposta a doscientos.']),

  // --- Los Alisios: Nira (Piso 4, Top 7) ---
  'banda:alisios': antes('Cuestión de décimas', [N, 'burla', 'Has llegado muy alto en el Ranking, {n}. Pero aquí manda la precisión pura.'], [X, 'serio', 'Pues deja de hablar y mira el crono, Nira.']),
  'pierde:alisios': despues('Insuficiente', [N, 'burla', 'Todavía estás verde para el Top 7. Mejora esa trazada y vuelve.']),
  'hilo:alisios': despues('El miedo de Vargas', [N, 'serio', 'Impecable. Vargas está obsesionado con tus tiempos. Te dejo mi Alisio preparado: lo vas a necesitar en Ciudad Circuito.']),

  // --- Kilómetro Cero: Bruno (Piso 4, Top 7) ---
  'banda:cero': antes('La última barrera', [BR, 'serio', 'Has llegado hasta Kilómetro Cero, {n}. Si quieres mirar de frente a Vargas, pásame antes.'], [X, 'furia', 'Tú estabas en su box la noche que me sacó. Hoy ajustamos cuentas.']),
  'pierde:cero': despues('Aún no estás listo', [BR, 'serio', 'Si no puedes conmigo, Vargas te destrozará en las diez rondas. Vuelve más fuerte.']),
  'hilo:cero': despues('La verdad en tus manos', [BR, 'pena', 'Me has ganado en pura trazada. Guardé la telemetría real de tu accidente cinco años. Aquí la tienes: acaba con Vargas en Ciudad Circuito.']),
};
