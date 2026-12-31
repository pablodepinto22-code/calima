// Los seis líderes de distrito: carácter duro estilo competición, rivalidad directa y pistas sobre el sabotaje de Vargas.
const X = 'tu', P = 'polvo', M = 'mateo', D = 'doramas', T = 'tino', N = 'nira', U = 'ubay', BR = 'bruno';
const antes = (titulo, ...lineas) => ({ titulo, cuando: 'antes', lineas });
const despues = (titulo, ...lineas) => ({ titulo, cuando: 'despues', lineas });

export const ESCENAS_LLAVES = {
  // --- Risco Vivo: Mateo "Navaja" (temerario, carisma agresivo estilo James Hunt) ---
  'banda:risco': antes('Sangre en las cuestas', [M, 'risa', '¡Mirad quién ha salido de la jubilación! ¿Te acordabas de dónde está el acelerador?'], [X, 'serio', 'Lo suficiente para cerrarte la boca en tu propia cuesta, Mateo.'], [M, 'burla', 'Me gusta ese genio. Veamos si aguantas sin frenar donde otros rezan.']),
  'reto:risco': antes('Sin red', [M, 'serio', 'Has juntado el Respeto. Ahora corremos en mis curvas. Si te pasas un metro, te comes el muro.'], [X, 'burla', 'Entonces procura no ir delante cuando frenemos.']),
  'tirar:risco': antes('Todo o nada', [M, 'furia', 'Me ganaste la previa por pura suerte. En el duelo mano a mano nadie me quita Risco Vivo.'], [X, 'serio', 'Vamos a comprobarlo.']),
  'pierde:risco': despues('Aprende la bajada', [M, 'risa', 'Te faltó valor en la curva cuatro, {n}. Cuando te atrevas, vuelves.']),
  'hilo:risco': despues('Primera pista', [M, 'normal', 'Joder, qué ritmo. No mentían sobre lo que hacías en Ciudad Circuito.'], [M, 'serio', 'Un consejo antes de irte: la noche de tu accidente, Vargas cambió los neumáticos cinco minutos antes de salir. Sabía que iba a haber golpe.'], [X, 'furia', 'Gracias, Mateo. Me quedo tus gomas y el paso libre.']),

  // --- Bajamar: Doramas (veterano duro, seco y respetuoso con quien aguanta) ---
  'banda:bajamar': antes('Muelle de hierro', [D, 'serio', 'Cinco años fuera es mucho tiempo, {n}. Aquí la gente nueva no respeta viejas glorias.'], [X, 'serio', 'No pido respeto gratis. He venido a quitártelo en el asfalto.']),
  'reto:bajamar': antes('Sin excusas', [D, 'serio', 'El puerto resbala y los contenedores no se apartan. Si aguantas mi ritmo, te ganas el duelo.'], [X, 'normal', 'Arranca, Doramas.']),
  'tirar:bajamar': antes('Mano a mano en lluvia', [D, 'serio', 'Me has aguantado el pulso. Ahora solos tú y yo bajo el agua.'], [X, 'furia', 'Perfecto. Así se ve quién tiene manos de verdad.']),
  'pierde:bajamar': despues('Demasiado peso', [D, 'serio', 'Te has ido largo. En Bajamar hay que tener paciencia. Vuelve cuando controles el coche.']),
  'hilo:bajamar': despues('Lo que se oyó por radio', [D, 'normal', 'Bien corrido. Sigues siendo un piloto de verdad, {n}.'], [D, 'serio', 'Aquella noche oí la frecuencia privada de boxes: Vargas preguntó si las cámaras de la recta estaban apagadas antes de la última vuelta.'], [X, 'furia', 'Cada vez está más claro.']),

  // --- Brezo: Ubay (purista obsesivo de la montaña y la niebla) ---
  'banda:brezo': antes('Niebla cerrada', [U, 'serio', 'Los pilotos de Ciudad Circuito solo sabéis correr con focos y escapatorias.'], [X, 'serio', 'Dame curvas ciegas y te enseño cómo traza un piloto de verdad.']),
  'reto:brezo': antes('El filo del monte', [U, 'serio', 'Has subido con Respeto. Ahora entra en la niebla conmigo sin levantar el pie.'], [X, 'normal', 'Te sigo hasta el vértice.']),
  'tirar:brezo': antes('Sin faros ni miedo', [U, 'serio', 'Buena previa. En el duelo no hay nadie más que tú, yo y el barranco.'], [X, 'furia', 'Enciende el motor.']),
  'pierde:brezo': despues('La montaña manda', [U, 'normal', 'Has dudado medio segundo. En Brezo medio segundo es perder.']),
  'hilo:brezo': despues('El testigo silencioso', [U, 'normal', 'Trazada limpia, sin un solo fallo. Te mereces volver allí arriba.'], [U, 'serio', 'Polvo intentó presentar una denuncia aquella noche, pero le cerraron las puertas con dinero de los patrocinadores de Vargas.'], [P, 'serio', 'Por eso te esperé cinco años, {n}.']),

  // --- Picón: Tino (salvaje, mecánico de fuego, agresividad pura) ---
  'banda:picon': antes('Hierro al rojo', [T, 'risa', '¡Vaya! ¡El fantasma de Ciudad Circuito! ¿Aún sabes cambiar de marcha sin romper la caja?'], [X, 'burla', 'Ponte delante y escucha cómo suena mi escape cuando te pase.']),
  'reto:picon': antes('Sin frenos', [T, 'furia', 'Aquí los coches sufren de verdad. Si aguantas mi ritmo en la colada, te doy el duelo.'], [X, 'serio', 'Prepara las pastillas, Tino.']),
  'tirar:picon': antes('Choque de titanes', [T, 'risa', '¡Eso ha sido brutal! Ahora mano a mano hasta que hierva el aceite.'], [X, 'furia', 'A fondo.']),
  'pierde:picon': despues('Falta motor', [T, 'risa', '¡Te he pasado por encima! Vuelve al taller y ponle chispa a eso.']),
  'hilo:picon': despues('El chasis roto', [T, 'serio', 'Me has ganado limpiamente. Nadie me había frenado tan tarde en el cono.'], [T, 'normal', 'Yo recogí los restos de tu coche aquella noche, {n}. El impacto lateral no fue un toque: fue un golpe seco a más de doscientos.'], [X, 'furia', 'Me lo va a pagar en la pista.']),

  // --- Los Alisios: Nira (fría, elitista, obsesiva con la perfección técnica) ---
  'banda:alisios': antes('Cuestión de décimas', [N, 'burla', '¿De verdad crees que ganando en callejones puedes volver al Campeonato de Calima?'], [X, 'serio', 'No creo nada, Nira. Lo estoy demostrando en el crono.']),
  'reto:alisios': antes('Ritmo de élite', [N, 'serio', 'Aquí no sirve conducir a lo loco. Aquí manda la velocidad punta y la precisión.'], [X, 'normal', 'Justo lo que mejor se me da.']),
  'tirar:alisios': antes('Al límite', [N, 'furia', 'Me has quitado dos décimas en mi propia recta. Ahora demuéstrame que no fue casualidad.'], [X, 'serio', 'Suelta el embrague y mírame.']),
  'pierde:alisios': despues('Insuficiente', [N, 'burla', 'Todavía estás verde para Ciudad Circuito. Mejora esa trazada y vuelve.']),
  'hilo:alisios': despues('El miedo de Vargas', [N, 'serio', 'Impecable. Hacía años que nadie me forzaba así en Los Alisios.'], [N, 'normal', 'Vargas sabe que estás volviendo y está obsesionado con tus tiempos. Te dejo mi Alisio preparado: lo vas a necesitar contra él.']),

  // --- Kilómetro Cero: Bruno "Crono" (ex-probador de Vargas, último muro antes del Campeonato) ---
  'banda:cero': antes('La última barrera', [BR, 'serio', 'Llegas lejos, {n}. Pero antes de entrar en Ciudad Circuito tienes que pasar por mí.'], [X, 'furia', 'Tú estabas en el equipo de Vargas la noche que me sacó. Hoy me cuentas todo.']),
  'reto:cero': antes('Prueba de campeonato', [BR, 'serio', 'En el aeródromo se corre como en Ciudad Circuito: si fallas una frenada, estás fuera.'], [X, 'serio', 'Vamos a rodar.']),
  'tirar:cero': antes('La verdad en juego', [BR, 'furia', 'Si me ganas este duelo te abro la verja y saco los archivos de telemetría de aquella noche.'], [X, 'furia', 'Trato hecho.']),
  'pierde:cero': despues('Aún no estás listo', [BR, 'serio', 'Si no puedes conmigo, Vargas te destrozará en las diez rondas. Vuelve más fuerte.']),
  'hilo:cero': despues('Puertas abiertas', [BR, 'pena', 'Me has ganado en pura trazada. Vargas tenía razón en tenerte miedo.'], [BR, 'serio', 'Guardé la telemetría real de tu accidente cinco años por cobardía. Aquí la tienes. Ciudad Circuito es tuyo: acaba con él.'], [X, 'furia', 'Diez carreras y ajustamos cuentas.']),
};
