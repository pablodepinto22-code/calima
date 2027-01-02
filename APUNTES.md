# Apuntes de Rebufo

Qué se ha hecho, por qué y qué falta. El [README](./README.md) explica cómo está organizado el código; esto es la historia del proyecto. Al cerrar una versión, añade aquí su apartado.

Rebufo es un juego original: isla, circuitos, coches, bandas, nombres, letreros, sonido y piezas del garaje son propios. Comparte con otros juegos de carreras el género y algunas ideas de funcionamiento, nunca su contenido. Los recursos de otras personas tienen licencia libre y están en [`CREDITOS.md`](./CREDITOS.md).

## Versiones

Las anteriores a la 0.73 son de diciembre de 2026.

### 0.77: cinco clases de copa

El usuario pidió que las copas no fueran todas de carreras: contrarreloj, caza, a vueltas y a una vuelta, con circuitos distintos aunque el distrito sea el mismo.

- **Clases.** A vueltas, a una vuelta, mixta, contrarreloj (diez, pasan cinco, final) y caza (ocho, cuartos, semifinal y final). Las copas de una misma semana son de clases distintas, y la primera de una partida es siempre a vueltas. El campeonato no cambia.
- **Caza.** Cada cruce son dos carreras en el mismo circuito, la segunda al revés: en una sales 45 m por delante y en la otra 45 m por detrás. Uno a uno, decide quién se acercó más, y si hubo dos alcances, quién lo hizo antes. Son metros y no kilómetros, como lo pidió el usuario, porque las diferencias son de decenas de metros. El tercer puesto es de quien cayó en semifinales por menos.
- **Contrarreloj.** Los rivales no se ven: su tiempo sale de `js/tiempos.js`, con su nivel de coche y su destreza. El marcador enseña la diferencia con el tiempo que hay que batir.
- **Circuitos.** Ninguno se repite dentro de una copa. En un distrito salen primero los menos usados y, al repetir, en sentido contrario.
- **Dificultad medida** con jugadores simulados. En la Copa 100, quien empieza gana 7 de 12 cruces de caza, y uno normal, todos. Del puesto 100 hacia arriba, uno bueno gana 22 de 22 cruces de cuartos, 16 de 22 semifinales y 6 de 22 finales: ahí el coche del rival mejora con la ronda (`COCHE_CRUCE` en `js/conquista.js`). En contrarreloj, uno bueno gana 2 de 3 finales en el puesto 20.
- **Presentación.** Lo pidió el usuario: la entrada de cada copa con su trofeo, sus circuitos y lo que da; el telón de cada carrera; la clasificación, que sale como estaba, suma y se recoloca; y el podio final. Al elegirla en el mapa sale su nombre, también en la guía y en el telón, y nunca el del rival.
- **Tutorial.** Vuelve a la primera carrera, como hasta la 0.74: cinco mandos, con la cámara parada hasta pulsar. Después, una cosa nueva por carrera y sin parar: rebufo, atajo, compañero y romper. La cámara no se para con el coche roto o empotrado. La partida ya empezada recibe solo las de después.
- **Inglés.** «{0} de {1}» se llevaba por delante nombres de circuitos («Cuesta of las Flores»): un molde ligero ya no cruza un « · », unos dos puntos ni otra frase (`CORTES` en `js/idioma.js`).
- **Sin probar en un móvil.**

### 0.76: aviso de versión nueva

El usuario pidió avisar a quien tenga una versión antigua. Para las ya instaladas solo sirve la herramienta de recuperación de Play Console; desde esta, avisa el propio juego.

- **Cómo.** Al abrir, el juego pregunta a Google Play. Si hay versión nueva, sale a toda pantalla con «Actualizar» y «Ahora no», una vez por arranque, y queda un botón en la pausa. La descarga e instala la pantalla de Google Play. Si no se puede, se abre la ficha de la tienda.
- **Sin probar de verdad.** Hace falta tenerlo instalado desde Google Play y que haya otra versión publicada encima. Aquí se ha probado con una tienda fingida.
- **Código 100.** Google Play rechazó el 78 de la 0.75 porque ya constaba como usado. Se saltó a 100 para dejar margen con otros chats que también compilan.

### 0.75: temporadas, copas y Ranking de 200

El usuario pidió quitar la trama, que era liosa, y jugar de verdad por ser quien manda en el Ranking, como en el tenis. Primero habló de ganar territorios y después lo cambió por un calendario, porque con territorios el juego se acababa.

- **Temporada.** Diez semanas. Cada una ofrece a la vez una Copa 100, 250, 500 y 1000, o 100, 250 y un Grande en cuatro de ellas. Invitan según el puesto: 140, 80, 40 y, a los Grandes, los 100 primeros. Se corre una por semana, la que se elija conduciendo hasta ella.
- **Copa.** Diez coches y cuatro carreras en un distrito: 3, 2 y 1 puntos. El podio suma el 100, 60 y 35 % en el Ranking. Los puntos caducan al año, en la misma semana.
- **Final.** Los diez primeros corren diez carreras en Ciudad Circuito. Después empieza otra temporada y se conserva el puesto.
- **Ranking vivo.** Son 200. Los que no corren contra ti juegan sus copas simuladas, con una forma que sube y baja.
- **Apuestas.** Una por distrito y semana: dinero, un componente o el coche, si valen parecido. El coche perdido se recupera.
- **Bandas.** Emblema propio, distrito de su color, forma de correr y cómo ganarles, en Mapa → Bandas.
- **Empezar de cero.** Obligatorio y una sola vez, contado a toda pantalla. Se conservan personaje, ajustes, atajos, estrellas y legendarias.
- **Dificultad.** Con los primeros valores, ni quien conduce casi perfecto ganaba una Copa 1000 con un coche igual. Se bajó la destreza de los 80 primeros (`TRAMO`) y lo que los rivales se acercan a tu coche. Un jugador simulado bueno acaba la primera temporada hacia el 50 y uno normal hacia el 110.
- **Coste.** Diez coches en la parrilla cuestan un 1,3 % más de gráfica y unos 0,2 ms más de procesador que seis, medido por software.
- **Arreglado de paso.** Al salir de una carrera cuyo sitio caía en un atajo no se volvía a la puerta. Los sitios ya no se ponen en atajos ni callejones.
- **Fuera.** Capítulos, misiones principales, caso Vargas, retos del Ranking y la pregunta de seguir la partida.

### 0.74: secundarias y desafíos a la vista, novedades al abrir

- **Cuenta atrás invisible desde la 0.72**: las pantallas a toda pantalla definían `@keyframes late`, el mismo nombre que la del 3-2-1. Ahora es `latido` y `tests/estilos.test.mjs` vigila los nombres repetidos.
- **Pestañas propias** de Secundarias y Desafíos en el mapa; sus marcadores salen más grandes.
- **Presentación** al empezar una secundaria (`entrada` en `js/cartel.js`) y rival esperando en la calle.
- **Frenadas**: se empiezan a 80 km/h (antes 120), avisan con «¡FRENA!» y, si pasas despacio, dicen cuánto faltaba. Los Frenos de Basalto son ahora una carrera contra Dailos en Las Escaleras: de 120 a 0 en 65 m no le daba tiempo a nadie.
- **Novedades** (`js/novedades.js`): al abrir una versión nueva se cuentan sus cambios; a las partidas empezadas, también las misiones que se les dieron por hechas.

### 0.73: historia en abanico, Ranking vivo y misiones explicadas antes de empezar

- **Las misiones forman un grafo** (`js/camino.js`): once capítulos y 43 misiones. Cada una dice en `tras` cuáles hay que acabar antes, así que hay hasta tres principales abiertas a la vez y se hacen en cualquier orden. `camino.hechos` guarda las hechas y `camino.va` la que se sigue. Las partidas que iban por número de paso se convierten solas (`DE_ANTES`).
- **Clases nuevas de misión principal**: citas para hablar (`cita`), encargos (`encargo`) y un desafío de la calle (`desafio`). No son carreras: se cumplen con `cumplir` (`js/puestos.js`) y en pantalla con `lograr` y `cumplirPrincipal` (`js/principal.js`).
- **Más trama**: los sobres de Arminda, la hoja de guardia de Elio, lo que vio Bentor, las tres noches para salvar el taller, la carrera contra Guaci, la caja negra vacía y las seis firmas. Las escenas `tras:` se cuentan por la radio al volver a la calle.
- **Ranking durante la historia** (`js/puestos.js`): ganar sube y perder baja, pero repetir la misma misión solo baja dos veces. Hay tres retos para subir, alguien que pisa los talones y pasa si no se le gana en cuatro carreras, más dinero por carrera según el puesto y premios al entrar en 75, 50, 25 y 10. La historia no pide puesto: solo la final guarda plaza a los diez primeros, y quien no esté corre la repesca (`plaza`). En el modo libre, perder resta siempre.
- **Antes de cada misión** (`cartel.mision`): tres pasos, qué se gana y qué pasa al fallar, una sola vez. En el mapa quedan escritos. Si sale mal, una tarjeta dice por qué (`mal`). Con los desafíos sale al ponerles rumbo, nunca en plena marcha.
- **Bentor ya no es Polvo**: en la historia vieja eran la misma persona y compartían cara. Ahora tiene cuerpo, piel, pelo y ropa propios (`bentor` en `js/personas.js`) y su parche (`equipo`).
- **Las cinco secundarias de Guayarmina, jugadas enteras** en el navegador con un piloto automático. Arreglado: los Frenos de Basalto pedían 55 m, que con el coche de ese momento no salían (ahora 65); el duelo del Corazón de Timanfaya era casi imposible; Ayoze corre algo más, y al perder no se decía nada.
- **Dificultad**: el jugador simulado normal (.65) gana cada carrera de la historia entre el primer y el sexto intento. No se ha probado en un móvil de verdad.

### 0.72: taller por componentes, piezas legendarias, clases de coche, desafíos en series y rivales que aprenden

- **El Ranking, a toda pantalla** (`js/cartel.js`): al volver a la calle tras la primera carrera, cuatro pantallas cuentan qué es la lista de los 100, cómo se sube, las seis bandas y Vargas. Se puede saltar. Con el mismo cartel se entregan las piezas legendarias y los coches especiales.
- **Por qué frenaban sin motivo los rivales**: cada uno calculaba la velocidad de paso con una fórmula prudente, igual en todos los circuitos, y en curvas que se abren frenaba de más. `js/maestria.js` guarda, por tramos de 24 m, cuánto más rápido se puede ir en cada ruta. Lo aprende `scripts/maestria.mjs` corriendo solo una y otra vez. Quien tiene poca destreza usa menos de lo aprendido y pisa menos (`PISA` en `js/piloto.js`).
- **Dificultad**: con el mismo jugador simulado de la 0.71, antes uno bueno ganaba 22 de 24 pasos de la historia a la primera. Ahora uno normal (.65) gana entre el primer y el séptimo intento, y la primera carrera a la primera. En modo libre gana a la primera 5 de 36 carreras; antes, 17. Las contrarreloj piden uno o dos segundos menos. En los duelos se sale detrás: saliendo delante bastaba con taponar.
- **Taller** (`js/componentes.js`): 25 piezas en cinco sistemas, cada una con su foto y su efecto. Las montadas se ajustan gratis a cuatro caracteres (Viento, Risco, Volcán, Marea); con 8, 16 o las 25 iguales se forma un kit. Ninguno gana en todo. Las mejoras de las partidas viejas se convierten solas: el nivel es el número de piezas.
- **Legendarias**: diez, dos por sistema, y valen para todos los coches. Cinco se ganan en secundarias nuevas (las piezas de Guayarmina) y cinco completando una serie de desafíos con dos estrellas en todos. Las cinco de Guayarmina dan el Bencomo. Todas las series dan el Alma de Calima.
- **Clases de coche**: básico, avanzado, mítico, legendario e invencible. Invencible solo hay uno, la Tibicena: se gana con la historia, las secundarias y los desafíos completos, y ni se rompe ni estalla.
- **Desafíos**: 42, con dos series nuevas, Frenada y Aguante. Los derrapes dan puntos. El mapa enseña una serie cada vez.
- **Lo que se ajustó de lo pedido**: había dos premios para «reunirlo todo», así que cada colección da una cosa distinta. Para completar una serie bastan dos estrellas de tres. Las secundarias nuevas siguen saliendo de una en una, también al acabar la historia.
- **Fluidez**, con gráfica simulada: cada imagen cuesta lo mismo que en la 0.71 (entre un 4,3 % menos y un 1,2 % más), y en medio minuto de carrera ninguna tarea llega a 24 ms. No se ha probado en un móvil de verdad.

### 0.71: historia en línea recta, todo explicado al llegar y menos tirones

- **El camino** (`js/camino.js`): ocho capítulos y 24 pasos seguidos, con un solo objetivo a la vez. Ahí está todo: rival, nivel, destreza, qué se abre después y qué se dice. Mientras dura la historia no se elige nada; al acabarla la isla queda libre, con el Ranking de los 100 como antes. Las partidas viejas siguen en libre.
- **Seis secundarias**, una por capítulo y nunca más de una en el mapa. Cinco devuelven una pieza del Alisio, tu coche de antes: mejora ya el que llevas y deja el Alisio listo para la final. La sexta es de Guaci.
- **Los iconos salen poco a poco** (`SISTEMAS`): cada tienda y cada apartado del mapa aparece cuando toca, con una tarjeta de qué es y cómo se usa. La pastilla de arriba dice siempre qué toca y a cuánto está. En entregas y huidas, el cartel dice adónde ir y si hay que dar la vuelta.
- **Dificultad de la historia**: los rivales aflojan un poco tras varias derrotas seguidas (`alivio`). Con destreza .5, el piloto simulado pasa cada paso entre el primer y el quinto intento.
- **Carga**: `prepararCallejero` reparte el trazado de la isla en trozos (generadores en `js/callejero.js` y `js/afueras.js`) y el resto cede con `apurado`/`respiro`. Un coche de muestra escondido (`ponerMuestra`) hace que sus sombreadores se compilen durante la carga. Después de cargar ya no se compila nada al salir a la calle.
- **Lo que aparecía de golpe**: la hierba cercana lleva dentro la lejana y se pasa de una a otra por el ancho de las briznas (`aV` en `js/pradera.js`). Las piezas de fachada crecen desde nada (`CRECE` en `js/kit.js`). Medido dibujando dos veces cada imagen, antes y después de repasar las listas: en la ciudad saltan unos dos tercios menos de puntos y en el monte, la mitad.
- **Fluidez**, con gráfica simulada: en carrera, las imágenes de más de 24 ms bajan de 11 a 6 en medio minuto. Cada imagen cuesta lo mismo que en la 0.70 (entre un 2 % menos y un 0,1 % más). No se ha probado en un móvil de verdad.
- **Segunda compilación (código 73)**, con los tirones que quedaban en carrera y pedales nuevos:
  - Las caras de quienes hablan por la radio (`vocesDe` en `js/radio.js`) se tejen con el telón echado (`tenerListos`). En carrera `bustos.dibujar(…, true)` solo teje a quien ya está en pantalla.
  - `barrer` (`js/principal.js`) pide y suelta 128 MB sin escribir en ellos al acabar la carga: el navegador limpia entonces y no a los pocos segundos de la salida. No llegan a ocupar memoria real.
  - Los árboles van en listas de números (`AP` en `js/vegetacion.js`, `enListas` en `js/afueras.js`), no en objetos. `plano.arboles` se recorre con `for…of`; no es un array.
  - `js/destrozos-malla.js` guarda las piezas por cuadros de 64 m: repasar las ocho mil cada treinta metros costaba más de 10 ms.
  - La física no gasta memoria con el código caliente (10 a 19 KB por imagen): no hace falta tocarla. Ojo, el perfilador de memoria de Chrome la infla mucho.
  - Medido sin pintar, para dejar libres los núcleos como en un móvil: pasada la salida, en medio minuto de carrera ninguna tarea llega a 24 ms.
  - Los pedales están dibujados en `index.html`. El botón no se mueve (es lo que mide el dedo) y lo que cede es `.pisa`.

### 0.70: cosas que hacer en la calle, historia coherente, el caso Vargas y retrovisor a mitad de coste

Sale de `mejoras-ux-play` (0.69). Los modelos de `rebufo-personajes` (`arte/higgsfield`) **no van dentro**: hay que mejorarlos y que el usuario dé el visto bueno antes de subirlos.

- **Tablón de encargos** (`js/encargos.js`): tres a la vez en Mapa → Calle. Entrega con carga frágil, fuga con gente detrás y persecución a tres toques. El sueldo sale del bote del siguiente rival (`sueldo` en `js/calle.js`) y cada cinco dan un vale.
- **Desafíos** (`js/desafios.js`): diez radares, diez esprints y diez zonas de derrape fijos en la isla, con tres marcas cada uno. Las marcas se midieron conduciendo con el piloto de los rivales: si cambia la física, vuelve a medirlas. 90 estrellas y seis premios (`HITOS_ESTRELLAS`).
- **Misiones de la banda** (`js/misiones.js`): quien no corre contigo sale de misión y vuelve al cabo de unas carreras. Tres fuera a la vez como mucho.
- **Retos, asaltos y visitas** (`js/vida.js`): estaban atados a los territorios, que ya no existen, y no salían nunca. Ahora salen del Ranking.
- **El caso Vargas** (`js/caso.js`): cada líder que pierde cuenta lo que vio. Con cada testimonio Vargas trae el coche peor preparado. Bajarle la destreza no servía: por encima de 1,14 el piloto ya está al tope (`habil`).
- **Historia** (`js/capitulos.js`, `js/llaves.js`, `js/historia.js`): en el prólogo se va la imagen justo antes del golpe, así que nadie tiene pruebas y los testimonios hacen falta. Los seis líderes corrían detrás de ti, y cada uno vio una cosa. Lo que dice un líder depende de si has subido por sus rangos o por el Ranking.
- **Retrovisor** (`js/retrovisor.js`): sigue a 60 imágenes, como pidió el usuario, pero con lista propia. Lleva lo que se distingue a 256 × 80 y a menos de 150 m; lo marcado con `userData.menuda` no va. De 317.000 a 108.000 triángulos y de 126 a 62 órdenes en la ciudad. La imagen completa cuesta un 14 % menos que en la 0.69 en la ciudad y un 8 % menos en el campo, con gráfica simulada.
- **Fallos**: faltaba importar `nombreRango` en `js/principal.js` y fichar o ir a según qué rival daba error; los rivales no aprendían tus manías porque miraban `P.zona`. Una prueba busca funciones usadas sin importar.
- **Barrido de físicas**: 47.000 coches soltados al azar por la isla, sin hundimientos ni saltos, y unos 1.900 choques con su causa a la vista. No se ha probado en un móvil de verdad.

### 0.69: HUD limpio sin solapes, pedales de competición, Ranking 100 más exigente con licencias/rachas/revanchas, renombre a «Rangos» y correcciones 3D

- **HUD despejado y pedales deportivos sin solapes** (`index.html`, `css/juego.css`, `js/marcador.js`, `js/principal.js`, `js/entrada.js`): en calle libre `.arriba` oculta calle y distancia (dejando solo **Ranking** y **Dinero**) con `max-width` que impide tocar `#retrovisor`; `#guia` pasa a una pastilla compacta oscura de una línea con flecha, rival y distancia viva; **Acelerar** y **Freno** se rediseñan como pedales de competición (acelerador vertical perforado con borde naranja y freno ancho acanalado con luz carmesí) separados matemáticamente de **Turbo** y **Equipo**; `botonCercano` soporta ahora áreas rectangulares reales (`hw`, `hh`).
- **Ranking 100 más complejo y laborioso** (`js/ranking.js`, `js/conquista.js`, `js/mapa-isla.js`): escala de Respeto más amplia (`#100`–`#1`: `50 R` → `4.750 R`), ventana de reto más estricta (`±12` puestos), penalización antifarmeo al repetir rival (`×0,35` / `×0,12`), **puertas / licencias de ascenso** entre divisiones (**Promesa**, **Veterano**, **Élite**, **Profesional**) con tope de Respeto y prima de `+90 R` al cumplir los hitos, estado de forma vivo de los NPCs (`rachas` `🔥`), historial cara a cara (`H2H`), multiplicador de racha propia (hasta `+25 %`) y **Revancha activa** (`+35 %` Respeto) con filtro `Ascenso / Saltos` en `Mapa → Ranking`.
- **Adiós a «pisos»: Escalafón y Rangos I–III / Líder** (`js/banda.js`, `js/ranking.js`, `js/conquista.js`, `js/mapa-isla.js`, `js/objetivo.js`, `js/principal.js`, `js/opciones.js`, `js/tutoriales.js`, `js/historia.js`, `js/capitulos.js`, `js/llaves.js`, `js/ayuda-juego.js`, `index.html`, `js/ingles.js`): toda la interfaz y narrativa sustituyen «piso/pisos» por **Escalafón de 4 rangos** (`Rango I · Base`, `Rango II · Taller`, `Rango III · Élite`, `Líder`), manteniendo compatibilidad con partidas guardadas.
- **Correcciones quirúrgicas de geometría 3D** (`js/urbe.js`, `js/vallas.js`, `js/carretera.js`, `js/entorno.js`, `js/altos-malla.js`, `js/afueras.js`, `js/obras.js`, `js/arcos.js`, `js/tapias.js`): reducido el solape y añadido sesgo alterno en juntas de muros/barreras contra el parpadeo z-fighting; pasos de cebra y líneas de detención limitados a calles urbanas; tirantes de puentes contenidos dentro del vano y fuera de los carriles; eliminados paneles de curva flotantes en puentes y vigas duplicadas del pórtico; corregida la pared trasera del muelle, zanjas y pretiles peraltados en atajos altos, altura de calcas en bocas de atajos, hitos/farolas fuera de caminos y viaductos, cimentación de patas de arcos/pórticos y apoyo de tapias de troncos en pendiente.

### 0.68: Ranking dinámico de 100 corredores, pirámides de 4 pisos, prólogo exterior con comentarista, tutorial con pausa de cámara y guía exhaustiva de menús

- **Reinicio de historia y prólogo exterior con comentarista** (`js/principal.js`, `js/capitulos.js`, `js/noche.js`, `js/llaves.js`, `js/historia.js`, `js/caras.js`, `index.html`): la cinemática inicial arranca desde fuera sobre la parrilla y el trazado de Ciudad Circuito mientras el **Comentarista** narra en directo la final del campeonato contra **Darío Vargas**; tras el sabotaje y cinco años retirado, vuelves fuera del Top 100 (`#101 · Sin Ranking`) con progresión coherente por hitos reales del Ranking (`#100`, `#60`, `#30`, `#15`, `#10 Pro`, Ronda 10 y Campeón `#1`). Las partidas anteriores reciben el aviso de reinicio de historia (`historiaV4`).
- **Sin territorios: Ranking dinámico de 100 corredores y 6 pirámides de 4 pisos** (`js/ranking.js`, `js/conquista.js`, `js/lugares.js`, `js/mapa-isla.js`, `js/jefes.js`): eliminada la conquista de territorios; 100 pilotos únicos con progresión real de coches y destreza (`D 5` en `#100` hasta `S 98` en `#1`), 6 bandas estructuradas en 4 pisos (`3 por piso + Jefe en el Top 7`) donde vencer a `3/3` del mismo piso desbloquea el piso superior para dar grandes saltos de Respeto, y simulación dinámica tras cada carrera con bloqueos duros: el **Top 7** se adelanta entre sí sin ser superado por los NPCs `#8–#100`, y **Darío Vargas (`#1`)** solo puede ser adelantado por el protagonista al ganar la Temporada Profesional de 10 carreras por puntos en Ciudad Circuito.
- **Tu propia banda de 4 pisos y selector Automático / Manual** (`js/banda.js`, `js/mapa-isla.js`, `js/opciones.js`, `js/principal.js`): tu banda replica la misma estructura de 4 pisos (`Jefe Tú` en Piso 4 + `3 plazas` en Piso 1, Piso 2 y Piso 3 = `9` reclutables entre corredores sin banda y pisos 1–3 de las 6 bandas) con botones `▲/▼` para recolocar pilotos y ventajas reales (`P1 +Respeto`, `P2 −Taller/Coches`, `P3 +Dinero` y apoyo de élite). En `Mapa → Ranking` puedes alternar **Modo: Automático** o **Modo: Elegir rival** con botones `Ir en coche` y `Correr ya`.
- **Tutorial interactivo con pausa de cámara, guía exhaustiva de menús y HUD limpio** (`js/escuela.js`, `js/principal.js`, `js/tutoriales.js`, `js/ayuda-juego.js`, `js/marcador.js`, `js/radio.js`, `js/vida.js`, `css/juego.css`): en el primer tutorial de carrera (y en la Escuela), cada acción pedida **para la cámara** resaltando con halo pulsante el botón exacto (`Acelera`, `Gira`, `Frena`, `Derrapa`, `Turbo`) y vuelve a correr al instante en cuanto lo pulsas; nueva **Guía completa de menús** (4 bloques con rutas exactas a cada pestaña, menú y servicio en `Mapa → Guía` y `Pausa → Guía y Partida`); HUD despejado con limitación de avisos y radio espaciada.

### 0.67: retrovisor a 60 FPS y corrección integral de la nueva historia, prólogo, GPS e inglés

- **Retrovisor real a 60 FPS fluidos** (`js/retrovisor.js`, `js/principal.js`): se elimina el límite de ~15–20 FPS del espejo superior y pasa a actualizarse en cada fotograma (`60 FPS`, bajando a `30 FPS` solo con calor severo `calor >= 3`), desactivando el mapa de sombras en el pase del retrovisor, limitando `far` a `210 m`, evitando asignaciones por fotograma y cacheando `cam.aspect` para mantener la fluidez general del juego.
- **Prólogo y cinemáticas 3D restaurados** (`js/principal.js`, `js/noche.js`, `js/personas.js`): corregido el retorno prematuro en `estado === 'cine'` que impedía dibujar la escena 3D durante el prólogo y las cinemáticas posteriores; adelantada la llegada del coche y la entrada en escena de Darío Vargas antes de sus primeros diálogos; Polvo aparece ahora sin casco integral con rostro expresivo y sincronización labial; ajustada la voz de Doramas previa al impacto y ampliada la ventana de colisión del sabotaje.
- **Historia, GPS, retratos y progreso corregidos** (`js/principal.js`, `js/banda.js`, `js/conquista.js`, `js/mapa-isla.js`, `js/escuela.js`, `js/vida.js`): los retratos 3D del GPS se tejen en vivo mientras el mapa está abierto; las rondas decisivas contra Vargas (`camp.9` y `camp.10`) solo se marcan como superadas al ganarlas; la pantalla de fichaje solo sale en pruebas de fichaje o en la primera victoria contra cada rival callejero; las partidas de versiones anteriores muestran el selector de historia nueva (`historiaV3`); sustituidas las últimas referencias heredadas a Candelaria, Guaci y Héctor por Polvo y Bruno.
- **Interfaz móvil e inglés completos** (`css/juego.css`, `js/idioma.js`, `js/ingles.js`): las tarjetas tutoriales pasan a la parte superior para no tapar nunca botones del GPS, del mostrador ni de los pedales y se ocultan automáticamente al cambiar de pantalla; la pestaña **Iconos** en el panel lateral del GPS usa una columna limpia; separadas las etiquetas `Tú` y `Ve aquí` en el mapa; ajustados los campos del editor en móvil apaisado; corregida la traducción al inglés de etiquetas compuestas (`·`, `:`, `,`), rangos y contadores de líderes/rondas.

### 0.66: nueva historia en mundo abierto, Tu Banda con fichajes tras ganar, 48 secundarias útiles, Campeonato de 10 carreras y tutoriales de iconos

- **Nueva historia y reparto con carácter** (`js/noche.js`, `js/capitulos.js`, `js/llaves.js`, `js/historia.js`, `js/radio.js`, `js/personas.js`, `js/jefes.js`, `js/piloto.js`): prólogo en Ciudad Circuito peleando el campeonato cuando el nuevo campeón **Darío Vargas** te embiste a propósito contra el muro y fuerza tu retirada. Cinco años después vuelves desde cero con **Polvo** como mentor y aliado clave. Nuevo reparto de 6 líderes (5 hombres y 1 mujer: **Mateo "Navaja"**, **Doramas**, **Ubay**, **Tino**, **Nira** y **Bruno "Crono"**) con estilo de pilotaje y diálogos intensos de rivalidad pura.
- **Mundo abierto desde el minuto 1: Respeto, 23 principales y 48 secundarias útiles** (`js/banda.js`, `js/conquista.js`, `js/primeros.js`, `js/lugares.js`, `js/objetivo.js`): toda la isla abierta sin distritos bloqueados; 6 rangos de **Respeto** desbloquean tu propia banda y a los 6 líderes en el orden que elijas (12 carreras de previa + duelo). Las **48 pruebas secundarias** (8 por distrito) dan recompensas tangibles: **18 de fichaje** (recluta al piloto vencido), **12 contratos de taller** (`+35 %` pago y `−3 %` descuento permanente hasta `−36 %`), **12 piques de respeto** (doble Respeto) y **6 retos de velocidad** (vales de mejora gratis para tu banda).
- **Tu propia banda con fichajes directos al ganar** (`js/banda.js`, `js/principal.js`, `js/mapa-isla.js`, `js/opciones.js`): funda tu banda con nombre, color (que visten tus pilotos) y emblema; tras ganar contra rivales callejeros puedes **ficharlos en la pantalla final** (hasta 4 plazas con sustitución), elegir compañero activo, subirlos hasta `Nv. 5` con vales o dinero, y sumar puntos de equipo en la Copa de Bandas.
- **Campeonato de Calima: 10 carreras distintas en Ciudad Circuito** (`js/banda.js`, `js/conquista.js`, `js/mapa-isla.js`): al derrotar a los 6 líderes se abre Ciudad Circuito con 10 pruebas únicas y tabla de clasificación por puntos hasta la Gran Final contra Darío Vargas.
- **Tutoriales contextuales y enciclopedia visual de todos los iconos** (`js/tutoriales.js`, `js/pausa.js`, `js/mapa-isla.js`, `js/ayuda-juego.js`, `index.html`, `css/juego.css`): avisos automáticos al descubrir cada función (repetibles desde Pausa) y pestaña **Iconos** (en Mapa y Pausa) con todos los SVG y explicación de cada modo, servicio, secundaria y rol de banda.

### 0.65: piel sin manchas oscuras en 3D, retrovisor siempre activo, HUD remodelado y botones nuevos

- **Corrección de manchas oscuras en modelos 3D** (`scripts/recursos/sombra-gente.mjs`, `recursos/gente/sombra.bin`, `js/personas.js`, `js/retrato.js`, `js/gente.js`): las piezas compartidas de piel (`piel:brazo`, `piel:antebrazo`, `piel:cuello`, `piel:escote`, `piel:manos`, `piel:oreja`) heredaban la oclusión ambiental horneada bajo prendas cerradas como el mono o mangas de camiseta, causando manchas oscuras en brazos, antebrazos y cuello al llevar chaleco o ropa abierta. Ahora la piel hornea su oclusión solo contra geometría de piel (sin tela), se suavizó la multiplicación triple de oclusión en `personas.js` y `retrato.js`, y se recogió el flequillo frontal bajo gorras para que no sobresalga sobre los ojos.
- **Retrovisor siempre activo de serie** (`js/principal.js`, `js/retrovisor.js`): el retrovisor 3D superior viene en modo `Siempre` por defecto (también al actualizar desde 0.64) y aparece desde la parrilla de salida.
- **Velocímetro separado del freno, HUD remodelado y nuevos controles táctiles** (`css/juego.css`, `index.html`): el velocímetro táctil pasa al centro inferior con amplio margen respecto a los pedales y a la dirección (tanto en horizontal como en vertical); barra superior de telemetría, botón de pausa, minimapa, retrovisor y cuentavueltas unificados en estética oscura de cristal y telemetría; botones táctiles rediseñados (levas biseladas, acelerador y freno diferenciados, turbo/equipo con aro luminoso y joystick de precisión).

### 0.64: música nueva, flechas fijas, retrovisor, pausa ordenada y HUD más limpio

- **Música de carreras** (`scripts/recursos/musica.py`, `js/temas.js`, `js/musica.js`): sustituidos los timples, chácaras y armonías alegres por instrumentos modernos (bombo sub 808, caja electrónica/rock, bajo Reese, guitarras saturadas, arpegios synthwave y leads oscuros) y once temas nuevos en menor (synthwave nocturno, rock industrial, dark phonk y drum & bass en los duelos y finales).
- **Dirección con flechas fijas** (`js/entrada.js`, `index.html`, `css/juego.css`): nueva opción en ajustes (`Dirección`: `Joystick` o `Flechas fijas`) con dos botones fijos a la izquierda que no se desplazan y usan rampa progresiva de volante.
- **Marcha atrás, retrovisor 3D y sensor trasero** (`js/camara.js`, `js/retrovisor.js`, `js/marcador.js`): la cámara deja de ladearse al recular (`der` solo actúa hacia delante); nuevo retrovisor superior real en 3D (256×80 a ~20 Hz, volteado como espejo y con coste cero oculto) y sensor trasero de tres zonas (izquierda, centro, derecha) con distancia y pitido suave para coches y obstáculos, configurable (`Al dar marcha atrás`, `Siempre`, `Solo sensor` o `No`).
- **HUD más despejado y vista más amplia** (`css/juego.css`, `js/camara.js`, `js/marcador.js`): mandos táctiles y velocímetro más compactos y semitransparentes en reposo, icono de daños oculto mientras el coche está sano, cámara cercana algo más abierta para ver mejor las curvas y nuevo ajuste `Marcador` (`Normal` o `Mínimo`).
- **Menú de pausa claro y cuenta atrás al volver** (`js/pausa.js`, `js/principal.js`): sustituido el carrusel de 14 apartados en pausa por un panel limpio de cuatro pestañas (`Carrera`/`Pausa`, `Controles`, `Pantalla y sonido`, `Partida y ayuda`) con acciones directas y ajustes en botones, más una cuenta atrás `3-2-1` antes de soltar la física al reanudar en marcha.

### 0.63: se juntan los personajes nuevos y la dificultad por trazada

- **Personajes** (rama `rebufo-personajes`, detalle en [`PERSONAJES.md`](./PERSONAJES.md)): rostros, pelo, barba, ropa con costuras, gestos al hablar y cámara de diálogo a la altura de los ojos. Al mezclar, el material de los actores usaba `uDia`, que aquí ya no existe: ahora es `uNoche`. Las pruebas no lo veían y una nueva lo vigila.
- **Dificultad por trazada** (rama `dificultad-trazada`, detalle en [`DIFICULTAD-TRAZADA.md`](./DIFICULTAD-TRAZADA.md)): los rivales llevan tu misma física y su coche es el de la ficha, sin ayudas. Cuanto mejores son, mejor trazan, frenan más tarde y guardan mejor el turbo. Cada banda es más difícil que la anterior.
- **De la 0.62 se conserva** en `js/piloto.js` la cuenta de si un atajo compensa (`rinde`), no pasarse en los saltos y levantar donde ya se han dado (`escarmienta`).
- **Lo que cambia frente a la rama original**: `mano` más alta en Risco y Bajamar y algo más baja en Alisios y Kilómetro Cero; en los atajos se corre más (`DENTRO`); las contrarreloj se calculan con más margen, porque el experto que las marca ya va por la trazada ideal (`scripts/marcas.mjs`); `HOLGURA` a 1,18 y `BLANDA` a 0,046. `BLANDA` es muy sensible: con 0,035 se pierde la primera carrera alguna vez y con 0,15 sobran 380 m.
- **Medido** con el conductor simulado: gana 94 de 402, frente a 92 en la 0.62. La primera carrera, 24 de 24. Conduciendo, la gráfica gasta lo mismo; con un personaje en primer plano, un 12 % más en Media.

### 0.62: choques de verdad y más cosas con cuerpo

- **Vuelcos** (`js/vuelco.js`): mientras `c.volteo` existe, el coche es un cuerpo rígido con catorce puntos de apoyo y no lo conduce nadie. Entra con un golpe lateral fuerte, un frontal a más de 19 m/s, una explosión o de lado contra un bordillo. Sale al caer sobre las ruedas, o se endereza solo al poco de quedar tirado. `c.rumbo` sigue siendo hacia donde mira la cámara. Con «solo chapa» no hay vuelcos.
- **Trompos** (`c.trompo`): tras un golpe en una esquina las gomas solo resbalan un momento. A quien juega le dura menos, y no se le multiplica el toque en la cola: con ello la primera carrera se perdía 4 de 24 veces.
- **Piezas que se sueltan** (`js/desguace.js`): capó, paragolpes, puertas y portón salen de la malla del propio coche, sin recursos nuevos. `D.piezas`: 0 en su sitio, 1 colgando, 2 perdida. En el hueco, el sombreador hunde la chapa y la pinta de oscuro. Las zonas están escritas dos veces, en JavaScript y en GLSL, y una prueba vigila que coincidan. Se preparan al cargar (unos 5 ms y 0,4 MB por modelo) para que el primer choque no dé un tirón.
- **Abolladuras** más hondas, techo que se hunde al rodar, ruedas que se doblan y coches aparcados que se abollan (`aAbo`) y vuelcan.
- **Edificios**: `destrozar` en `js/kit.js` se lleva el escaparate y el toldo donde se da el golpe, y `marcar` en `js/efectos.js` dibuja la luna rota (-2) o el ladrillo a la vista (-1). Los edificios no se caen ni cambian de forma.
- **Flores** (`js/pisadas.js`): el campo se pisa, se queda pisado, frena y suelta pétalos. Antes eran bloques macizos de 40 cm que se atravesaban.
- **Lo que se atravesaba**: rocas grandes lejos de la carretera, norays del muelle, escalones de los monumentos, cúpulas del observatorio y remates de los atajos, que estaban hasta 1,6 m fuera de su sitio. Las piedras pequeñas dan un bote.
- **Medido**: la gráfica gasta lo mismo que en la 0.61 (de -0,6 a +0,2 % en Media, tres sitios) y JavaScript también. El conductor simulado gana 92 de 402, frente a 82: dentro de lo que baila la medida. Los vuelcos son raros en carrera (unos 6 en 24).

### 0.61: veinte coches, todo se puede tirar y rivales más duros

- **Veinte coches nuevos** (`scripts/recursos/modelos2.mjs`): del Lapa 5 (4.000) al Tajogaite (130.000), en medio de los diecisiete de antes. Hay utilitario, camioneta, descapotable, clásico, músculo, berlina, dos de tramo, uno de carreras y un prototipo. Todos son diseño propio, con nombres de aquí. Suman unos 18 MB. Los rivales los llevan y cada vez que se abre el juego circula una tanda distinta (`TANDAS` en `js/paseo.js`).
- **Memoria**: antes un modelo cargado no se soltaba nunca. Con 37 no cabía: quedan catorce a mano (`aliviarModelos`). Tras 24 carreras seguidas con coches distintos, el número de mallas se queda quieto.
- **Física para lo añadido** (`js/enseres.js`): bancos, macetones, veladores, armarios, cubos, setos, jardineras, matas y piedras se rompen, frenan al coche según su peso y suenan. También hay choque con las casas y los postes de los pueblos y con las viñas.
- **Estallar** (`VUELO` y `estrellarse` en `js/danos.js`): más de 0,9 s o de 1,2 m en el aire y un golpe de frente a 40 km/h o más. Bola de fuego, trozos y chapa quemada. Vale igual para los rivales. Con «solo chapa» no pasa.
- **Dificultad**, con el mismo conductor simulado en las dos versiones, 67 pruebas, tres manos y dos coches: antes ganaba 128 de 402 y ahora 82, o sea, 1,56 veces los intentos por victoria. Conducen algo mejor (`MANO`), quieren sacarte más (`QUIERE`), fallan y se relajan menos (`DUREZA`), y tenientes y jefes vienen dos puntos por encima de tu coche. La primera carrera sigue siendo fácil. Oro, plata y puertas van más justos.
- **Los rivales se estrellaban en los atajos**: entraban pasados, no contaban con que en el aire no se frena y a veces iban por uno más lento que la calle. Ahora hacen la cuenta (`rinde`, `pasaje`) y escarmientan donde se han dado. De perder 5,3 s por carrera al tomarlos a ganar 2,2.
- Hallazgo: subir `empuja` sin más hace que los rivales se peguen contra las esquinas y el juego sale **más fácil**. En curvas cerradas se aplica solo un tercio.

### 0.60: la historia nueva, el suelo de las entradas y menos basura

- **Historia** escrita a partir de los guiones de la rama `apuntes/historia-rebufo` (`apuntes/historia/`). Todas las escenas son nuevas salvo las de los territorios y las que explican cómo se juega. Capítulos en `js/capitulos.js`, bandas en `js/llaves.js`, tenientes en `js/tenientes.js`, recuerdos en `js/recuerdos.js`. Lo que se ve sin que hable nadie lleva `'acto'` en vez de quien habla, y la cuarta parte de una línea dice en qué partida toca (`lineasDe`).
- **La libreta de Guaci** (`js/libreta.js`). Con los tres de abajo de un territorio vencidos, alguien del barrio cuenta algo del camino. Con esas notas se puede **reconocer** el circuito antes del cara a cara, del duelo y de las pruebas finales: una vuelta a solas, sin premio.
- **El primer barco** (`js/barco.js`). Inés y Elio, del ferri, preparan una carrera contigo y con Guaci. Se elige formato en el bar y se corre desde el ferri al ganar la Vuelta. No paga ni cuenta entre las 91 pruebas.
- Lo largo (más de siete líneas) se cuenta con el coche parado, al volver de una prueba. Lo corto, rodando.
- **Entradas de las ciudades**: la tierra se dibujaba hasta un metro por debajo de lo que pisa el coche y parecía una plataforma invisible. `js/cruces.js` da un solo contorno a cada cruce para la física y el dibujo. También se van los trozos de carretera encima de otra, las cuñas sin asfalto y las tapias que invadían la calzada.
- **Fluidez**: conduciendo por Los Riscos en Media se crea un tercio menos de basura por imagen (408 a 269 KB) y las imágenes más lentas de JavaScript pasan de 8,5 a 7,8 ms. `js/hipo.js` sustituye a `Math.hypot`. Medido con gráfica simulada, no en un móvil.
- Sin hacer: los precios de `apuntes/economia` son otra propuesta y no están en el juego.

### 0.59: Media de suelo y 60 imágenes de serie

- El usuario prefirió lo más fluido, pero sin bajar de Media, que en Baja se ve mal. `SIGUIENTE` (`js/ritmo.js`) solo deja pasar de Máxima a Alta y a Media. Si no llega, cede la definición, luego los efectos y al final las imágenes (`topeLento`): 40 a 120 Hz, 45 a 90 y 30 a 60.
- La app pide 120 Hz para las 60: una imagen tardía espera la mitad. Sin 120, pide 60, y si va justa, 90, donde caben 45.
- 60 a 90 Hz es refresco y medio y saltaba entre 90 y 45: `refrescos` decide ahora los empates.

### 0.58: Media y 40 imágenes de serie

- Lo pidió el usuario para todas las partidas, también en ordenador. `calidadDeSerie` (`js/ritmo.js`) se lo pone una vez a las de antes y respeta la calidad elegida a mano (`fijada`) y una fluidez distinta de la que venía de serie. Si el equipo no llega, el juego sigue bajando de calidad por su cuenta.
- **40 a 60 Hz** caía justo entre 30 y 60 y podía saltar de una a otra según bailara la medida. `topeCuarenta` lo deja en 60. A 90 Hz son 45; a 120, 40; a 144, 36.
- **Si ni a 40 llega**, baja a 30 también en pantallas de 120 Hz: antes se quedaba en 40.
- **La app pide 120 Hz** cuando el juego está a 40 (`pedirPantalla` en `Principal.java`). Antes solo buscaba 90 o 144 y, sin ellos, ponía 60. Pregunta la fluidez con `calimaFluidez` cada ocho segundos, así que un cambio en los ajustes tarda eso en llegar a la pantalla.

### 0.57: la isla remodelada, con la luz y los materiales de los grandes

En la rama `claude/determined-knuth-o045th`, sobre la 0.56. El modelo a seguir es un vídeo de Forza Horizon 6 que mandó el usuario: sol bajo entre nubes, campos de flores, postes con cables, montes de pinar y el coche cerca. Cambian el dibujo, los edificios, el campo, la cámara y el cuentavueltas. No cambian la física, la dificultad ni el guardado.

- **Edificios con relieve** (`js/kit.js`, `js/vestido.js`). Marcos, balcones, cornisas, toldos, portales, zócalos, escaleras de incendios, azoteas y mobiliario de calle son 68 piezas en tres dimensiones que se repiten. Solo existen las que rodean a la cámara: se calculan al acercarse y se olvidan al alejarse. A su distancia límite se hunden en la pared, así que ni aparecen ni desaparecen de golpe. `js/vestido.js` decide qué lleva cada edificio según su estilo.
- **Pueblos** (`js/pueblo.js`). Vuelta a la Isla, Mar de Lava y Laurisilva dejan las casas viejas y usan la misma obra que la ciudad (`crearSolar`, `anotador` y `alinear` en `js/ciudad.js`). Sobran `recursos/tex/fachadas_*` y su horno.
- **Calle**: aceras de granito con bordillo, cenefa de adoquín y rigola, alcorques con rejilla, plazas, tejados de teja y casas en cuesta con zócalo y escalera. En `js/callejero.js`, tres aceras del borde de la ciudad tapaban una carretera y ochenta manzanas dejaban una aguja en el cruce: se arregla al final del plano, cuando las casas ya están puestas, y una prueba lo vigila.
- **Campo**: barrancos y crestas dibujados con lluvia simulada (`scripts/recursos/isla.mjs`, `recursos/tex/isla_n.jpg`), matorral y piedras (`js/matorral.js`), muros de piedra seca y quitamiedos (`js/vallas.js`), campos de flores de hasta 92 m de fondo (35 hectáreas en total) y tendido eléctrico (`js/campos.js`, `js/campos-malla.js`), almendros en flor, malpaís en el Volcán y pinar continuo en los montes. Tierra adentro la roca solo asoma en lo más empinado (`info.verde` en `js/monte.js`), y en los taludes se agarran pinos y matas, plantados al final con su propio azar para no mover los demás.
- **Flores en franjas** (`js/campos-malla.js`). La cara de arriba de los bancales estaba del revés y la gráfica la descartaba sin avisar: solo asomaba el canto, en rayas finas. Una prueba vigila ahora que mire al cielo. Cada color ocupa una franja maciza, en hileras abombadas de casi un metro. Los surcos se ven mirando a lo largo y se tapan mirando de través. Entre los colores hay bancales verdes, y de noche el color se apaga donde no llegan los faros.
- **El suelo junto a la carretera** (`js/monte.js`). Entre el arcén y el monte había una zanja de casi un metro a diez metros de la carretera, y las matas y los coches quedaban en el aire. El arcén llega ahora a 15 m y acaba apoyado en la malla del monte. Lo que crece usa `pisoDibujado`, la altura que se dibuja, y no `plano.altura`, la que se pisa. Una prueba lo vigila.
- **Bocas de los túneles** (`js/bocas.js`). Eran losas lisas de 68 por 17 m que sobresalían del campo. Ahora son un frontal de hormigón con dovelas, pilastras, cornisa, barandilla y señales de carril, entre muros de piedra. `altoMuro` y `altoTierra` (`js/terreno.js`) mandan en las dos cosas: el muro y el monte que baja hasta él. Por fuera la carretera entra en trinchera, salvo en la ciudad. La tierra de encima se cose en `js/carretera.js`.
- **Viñas en el malpaís** (`crearVinas` en `js/campos.js`, `hoyo` en `js/campos-malla.js`). Las laderas negras del volcán estaban vacías. Tienen hoyos de picón con su murete en media luna y una cepa dentro, como en La Geria: 40 viñas y unos tres mil hoyos en una sola forma repetida. No son macizas, como el resto del matorral. `campos.ocupa` cuenta flores y viñas; `campos.florece`, solo flores.
- **Pistas de tierra** (`js/monte.js`). Cortadas de través, acababan en mitad del carril. Ahora llegan al centro del cruce y se borran donde empieza el asfalto (`aBorde` es la distancia a su borde). En la lava son de picón.
- **Volcán** (`js/monte.js`). Las lenguas de lava nacen más abajo: pegadas al cráter sobresalían en el aire, porque de lejos se dibuja un filo más bajo que el de verdad. Los peñascos (`js/rocas.js`) eran casi negros sobre suelo claro.
- **Aparcamientos** (`js/fachadas.js`, tipo `garaje`): forjado con vigas, tubos de luz, pilares y una banda de color. Eran franjas blancas lisas.
- **Árboles lejanos** recortados a su contorno (`js/siluetas.js`, que se hace con `scripts/recursos/siluetas.py`): la gráfica ya no calcula el aire que los rodea. `scripts/recursos/orillar.py` limpia el borde de sus láminas.
- **Luz** (`js/rebote.js`). El sol y el cielo tienen en cuenta todos los edificios de la isla: sombra lejana, cielo que se ve desde cada punto y luz que devuelven el suelo y las fachadas. Va en una textura que se lee por vértice. El ambiente nuevo `claros` (nubes rotas y sol bajo) es el del campo y el del paseo de día. Agarra como de noche para no tocar la dificultad.
- **El cielo y el color de `claros`**, medidos sobre el vídeo. Nubes rotas con cuerpo, blancas y lilas, y claros azules. La foto del cielo se retoca al generarla y no cuesta nada al jugar: `cielo.py <hdr> cielo_claros.jpg 4096 volumen=2.4,1.5,.40,.05 limpia=.35,1.5,-.6,.40`. `cine` (en `js/ambientes.js`, dentro de la tabla de color) apaga los verdes, deja los demás colores en un 80 % y tira la sombra a azul. `espejo` dice cuánto de esa luz, por colores, llega a los reflejos: el cielo se ve más claro de lo que alumbra, como en una foto expuesta para las nubes, y sin eso el asfalto salía azul.
- **Manta de copas** (`js/copas.js`). De lejos, un monte cerrado es una masa de puntas y no árboles sueltos sobre la tierra. Es una malla de conos a la altura de las copas, sin fotos, que tapa el suelo antes de que se pinte. Entre los 240 y los 85 m se hunde en la tierra, donde ya están los árboles de verdad. Antes se deshacía por pisos, y de canto contra el cielo dejaba rayas negras flotando. `loma` y `copa` deciden dónde la hay. Los árboles que quedan dentro (`dentro`) no se dibujan de lejos. No le preguntes a `plano.cerca` por todo el monte: hace las cajas de los troncos según se pasa.
- **El monte de lejos** iba de 53 en 53 metros y se comía hasta 26 m de las crestas: los árboles quedaban en el aire. Ahora cada loseta usa 53, 32 o 20 según lo que haga falta (`grueso` en `js/monte.js`). Los árboles lejanos se acercan al suelo un cuarto de su altura, porque su tronco es más fino que un punto y no se ve.
- **Bordes en el móvil** (`GLSL_PLIEGUE` en `js/materiales.js`). Cada punto junta cuatro muestras, y juntando luz de verdad la más clara se comía a las demás: cables que desaparecían contra el cielo, alerones y copas en escalones. Ahora la escena se guarda plegada, `c / (1 + máximo)`, y `js/posproceso.js` la estira al leerla. Lo que suma luz usa `suma` con la mezcla `SUMA`. El color entra recortado a cero: en el canto de un triángulo puede salir negativo, y plegado así dejaba un punto blanco de cuando en cuando. De noche se pliega un 30 % para que las luces lejanas no pierdan brillo. En ordenador `uPliega` es 0 y no cambia nada. Una prueba vigila que nadie se lo salte.
- **Reflejos del suelo mojado** (`reflejoPantalla` en `js/materiales.js`). El rayo partía el último tramo tres veces y se quedaba a uno o dos metros del choque: una pared se reflejaba en terrazas. Ahora parte dos veces e interpola con lo que faltaba y lo que sobraba. Sale liso y con una lectura menos.
- **Copas** (`js/vegetacion.js`). El ruido que recortaba las hojas lo dejaba todo en blanco o negro. Sin él, la lámina conserva sus medios tonos y la copa sale llena y suave.
- **Exposición** (`clave` y `abre` en `js/ambientes.js`, `uClave` en `js/posproceso.js`). De día, donde llega menos luz que en un sitio abierto, la pupila se queda algo más abierta: `clave` es la luz de un sitio abierto y `abre`, cuánto se corrige. Una calle honda ya no sale casi negra. En el campo no cambia nada, y de noche tampoco.
- **El sol, a lo largo de las avenidas** (`az` en `js/ambientes.js`). En `claros` y `ocaso` caía a treinta grados de la cuadrícula y en Las Torres no entraba en ninguna calle: todo salía gris. Alineado, da de lleno en media ciudad y el campo no cambia. Si mueves `az`, mira el centro.
- **Flores y hierba a contraluz** (`GLSL_CONTRALUZ` en `js/materiales.js`). Un pétalo y una hoja dejan pasar la luz: mirando hacia el sol se encienden con su propio color. Se calcula por vértice en `js/campos-malla.js` y `js/pradera.js`.
- **Mar** (`materialAgua` en `js/entorno.js`). De lejos era un espejo del horizonte y a contraluz parecía arena. Las olas que ya no se dibujan siguen contando: refleja cielo más alto y menos parte de él, a bandas de viento, y el sol deja su estela.
- **Peñascos** (`partir` en `js/rocas.js`). Las formas escaneadas, con tan pocos triángulos, parecían patatas. Se cortan por planos y se devuelven a su tamaño: tres rocas distintas de cada una, sin un triángulo más.
- **Color** (`js/posproceso.js`). El tono, el contraste y el tinte van juntos en una tabla de 3D que se rehace al cambiar de ambiente. Sale más barato que calcularlos.
- **Coches**. `envMapIntensity` no hacía nada con el mapa de reflejos puesto en la escena y la laca se veía mate: ahora cada material lleva su `uEspejo`. Los 17 modelos están regenerados con zaga, paragolpes, escapes, alerón y difusor nuevos. El cristal de los retrovisores es convexo y va en su propia clase (`luneta` en `scripts/recursos/carrocero.mjs`): al simplificarlo con lo demás salía roto o desaparecía. Las faldillas del Drago son láminas de goma y no cajas, y los vinilos de astillas, brochazo, pintadera y óxido ya no tienen el borde a escalones (`js/vinilos.js`).
- **Un modelo para cada cámara**. En el móvil el coche propio se dibujaba con la malla reducida: escapes de seis lados, sin rótulo y sin recibir la sombra de la calle. Ahora cada `.bin` lleva dos niveles más, el 3 (coche propio) y el 4 (rivales), con solo los triángulos que se ven desde la cámara de juego (`desdeAtras` en `scripts/recursos/oclusion.mjs`). El 3 tiene menos triángulos que el 1 y un error de 3 mm en vez de centímetros. `detalle` en `js/coche-malla.js` los usa cuando la cámara está detrás y, si no, vuelve al entero.
- **Coches aparcados** (`js/aparcados.js`). Se dibujaban siempre con la malla de lejos, con el morro mellado y las ruedas de cartón. Los que quedan a menos de veinte metros usan ahora el nivel 5 de su `.bin`: chapa con menos de 4 cm de error, faros, parrilla y la llanta de su modelo.
- **Caras del revés**. La gráfica descarta sin avisar las caras que miran al otro lado, y donde falta una se ve lo de detrás. Recorriendo dieciocho circuitos con esas caras pintadas de magenta salieron unas cuantas que llevaban ahí desde el principio: el casco de los cargueros, el pretil del viaducto y el de las zanjas, los costados de los hangares, los estribos de las pasarelas, el dorso de las barreras, las ruedas de las motos y los aleros por debajo. Al hacer una pieza nueva, mírala por los dos lados; `cara` va en sentido contrario al reloj vista desde fuera.
- **Movimiento**. Desenfoque a media resolución también en el móvil, con el coche propio nítido. Del giro de la cámara solo cuenta algo más de un tercio (`vpMov` en `js/posproceso.js`): entero, en las curvas no se veía por dónde se salía. Cámara a 4,4 m y cuentavueltas redondo entre el coche y los pedales.
- **Volver de otra app**. Si se pierde la gráfica, al recuperarla se rehacen los reflejos y la tabla de color. Antes la pantalla quedaba negra.

Lo que lo paga:

- **Lecturas de textura**. `textureGrad` cuesta el doble que una lectura normal: sin acumulación temporal ya no se usa. El terreno en Baja y Media solo lee cada textura donde pesa.
- **three.js a medida** (`scripts/three.mjs`). `js/three.min.js` se genera con seis ahorros de procesador, explicados al principio del archivo. No lo regeneres con esbuild a secas: una prueba lo vigila.
- **Lo que no se ve no se recorre** (`vistas` en `js/tapados.js`), y las mallas del mapa que nunca cambian se suben una vez (`quieta` y `fija` en `js/quieto.js`). Si tocas los puntos de una de ellas, pon antes su `quieta` a 1 o a 0.
- **El suelo de los coches en una orden** (`js/bajocoche.js`): sombra, neón y charco de los faros de todos los coches salen juntos. Cambiar de material es lo que más procesador gasta.
- **El orden de dibujo**. Las piezas de los edificios van antes que la pared (`js/kit.js`) y los árboles lejanos, después del monte (`js/vegetacion.js`): lo que queda tapado ya no se calcula. Las piedras solo llevan la malla entera si se ven grandes desde la carretera (`js/rocas.js`).
- **Lo lejano, más sencillo**. La flor de lejos es un solo triángulo de cara a la cámara (`js/pradera.js`), y los muros y barreras dejan de dibujarse a los 620 m, y antes en las calidades bajas (`lindes` en `js/urbe.js`). La sombra de los árboles descarta en el vértice los que caen fuera de su zona (`js/vegetacion.js`).
- **Copias vacías**. Un `InstancedMesh` con `count = 0` sigue costando un cambio de material: además hay que ponerle `visible = false`.
- **Sombra del móvil** (`js/materiales.js`). Sus cinco lecturas están siempre en los mismos sitios y se calculaban con diez senos y cosenos por punto. Ahora van escritas.
- **Lo medido**, con gráfica simulada y las mismas tomas, frente a la 0.56. Media (18 tomas): un 8 % menos de gasto, y las más caras son las que más bajan (Las Torres con lluvia, un 30 %). Solo suben la llegada a los pueblos de Vuelta a la Isla, un 5 %, y un tramo de costa, un 1 %. Baja (6 tomas): un 8 % menos, con esas dos mismas tomas un 6 o 7 % por encima, que son de las ligeras. Alta y Máxima: entre un 28 y un 47 % menos. Procesador en Media (5 tomas): las pesadas bajan entre un 4 y un 11 % y las ligeras suben entre un 5 y un 7 %, unas 0,15 ms. Las mallas de la isla abierta bajan de 276 a 194 MB. Sin probar en un móvil real.

### 0.56: la imagen del móvil, a por los grandes y al mismo coste

En la rama `claude/determined-knuth-o045th`, que sale de `main` con la 0.54 y lleva dentro la 0.55 (`arranque`). Solo cambia el dibujo: ni física, ni guardado, ni textos.

- **Reflejos del suelo mojado** (`GLSL_REFLEJO`). En el móvil salían a cuadros. La distancia se lee interpolada, el color se alarga en vertical y el reflejo se apaga donde antes se cortaba. Los pasos del rayo crecen menos (`uPrevI.w` .8), para no saltarse barreras y luces cercanas. A cambio el primer paso se alarga con la distancia a la cámara: sin eso se perdían los neones del fondo de la calle.
- **Pintura** (`js/coche-malla.js`): la laca refleja más y la luz de relleno menos, así que el volumen lo dibujan las luces de la calle. El reflejo tiene un tope de 7: uno más fuerte se ve igual y deja el borde del coche dentado.
- **Asfalto** (`js/carretera.js`): Baja y Media ya leían el relieve y no lo usaban. Ahora se nota hasta los treinta metros.
- **Color** (`js/posproceso.js`, `js/ambientes.js`): algo más de luz y contraste, sombras frías y luces cálidas.
- **Ciudad**: interiores de bar y tienda de discos con más género y mejor luz (`js/tiendas.js`), ladrillo menos chillón, remates de obra, rótulos que no se queman a blanco y que no se repiten seguidos (`otro` en `js/ciudad.js`), y corros de hierba en los prados.
- **Sombras sin trama**: el giro al azar de las muestras solo sirve si alguien lo promedia. En el móvil (`uFase` = 0) queda fijo y se abre algo más. Las sombras de los árboles dejan de verse como una tela.
- **Ocaso dorado**: lo bajo del cielo toma la luz del horizonte (`cieloFoto`), oro hacia el sol y azul a la espalda. Antes todo tiraba a malva.
- **Pintura, segunda vuelta**: el cielo flojo ya no lava el color. El relleno de noche baja a la mitad y el capó gana volumen.
- **Campo** (`js/pradera.js`, `js/vegetacion.js`): briznas más finas y numerosas, matas con hojas pequeñas y centro oscuro, copas sin láminas cuadradas (se les quitan las esquinas) y manchas de monte bajo a lo lejos.
- **Calle**: aceras con filtrado mínimo de 4 (`minimo` en `js/filtro.js`, salvo en Baja), tiendas encendidas también de día, bajos oscuros que conservan su dibujo, bombillas redondas de color con su halo y escúteres de chapa curva (`bulto` y `lamina` en `js/destrozos-malla.js`).
- **Coches aparcados** (`js/aparcados.js`): se inclinan con la cuesta. Antes el morro se hundía en la acera.
- **Mar**: las olas que caben en menos de un píxel se apagan; el horizonte ya no sale a cuadritos.
- **Sol de cara**: halo y raya horizontal. Cuánto asoma se mira una vez por imagen, en el vértice de la pasada final.
- **Coche en sombra de día**: algo más de luz de cielo (`RELLENO` en `js/coche-malla.js`); se quedaba en silueta.
- **Lo que lo paga**: en pantallas táctiles la escena baja de 1,2 a 1,13 megapíxeles en Baja, de 1,7 a 1,55 en Media, de 2,2 a 2,1 en Alta y de 3 a 2,85 en Máxima, y la sombra de contacto llega a 36 m en vez de a 48.
- **Lo medido**, con gráfica simulada y las mismas tomas, frente a la 0.54: Media, entre un 4 % menos (de día) y lo mismo (de noche, mojado y ocaso). Baja, de un 2 % menos a lo mismo. Alta y Máxima, a menos de un 1 %. Sin probar en un móvil real.

### 0.55: los primeros minutos, el juego en inglés, copia de la partida y opinión

En la rama `arranque`, que sale de `main` con la 0.54. Los gráficos, la física, el giro y la dificultad del resto no cambian.

- **Primera carrera ganable** (`PRIMERA_PRUEBA`, `BLANDA` y `estreno` en `js/conquista.js`). Tras la carrera imposible, la primera de verdad (`flores.1`) enfrentaba un coche de nivel 4 con otros de 18: medida con conductores simulados, no la ganaba nadie. Ahora los seis llevan el mismo Cernícalo sin mejoras y los rivales conducen un poco más flojo. Un conductor medio la gana 12 de 12 veces, por entre 14 y 58 m. Solo cuenta mientras no hayas ganado nada; desde `flores.2` todo sigue igual.
- **Perder es el principio** (`js/noche.js`, `js/historia.js`, `js/principal.js`). El prólogo habla 70 s antes de dejarte conducir, no 86. Los rótulos dicen que esa noche se pierde, una tarjeta cuenta cuántos metros aguantas con Polvo y al caer sale «Perder era el principio».
- **Fiesta** (`js/fiesta.js`): rótulo grande, papelillos y fanfarria en la primera victoria, al ganar un territorio y cuando se rinde un jefe. Se quita con un toque.
- **En inglés** (`js/idioma.js`, `js/ingles.js`). El juego se sigue escribiendo en español. Si toca inglés, un observador traduce los textos cuando llegan a la pantalla, así que no hay que envolver nada al escribir código. Las plantillas llevan huecos `{0}`, `{1}` en el orden del código. En español no se descarga el diccionario ni se vigila la pantalla. El idioma sale del móvil (español también para catalán, gallego y euskera) y se cambia en la pausa. Los rótulos pintados en la isla se quedan en español.
- **Al cambiar o añadir una frase**, hay que ponerla en `js/ingles.js`: `node scripts/textos.mjs` dice cuáles faltan y `tests/idioma.test.mjs` falla si falta alguna. En el navegador, `calimaFalta` junta lo que no se ha sabido traducir. Los textos que escribe el CSS (Acepta, Sale, Cambia) tienen su versión con `:lang(en)`.
- **No compares `textContent` con lo último que escribiste**: en inglés ya no es igual y se reescribiría en cada imagen. Guarda el valor aparte.
- **Copia y opinión**, en la pausa (`js/copia.js`, `js/opinion.js`, `js/fuera.js`). La copia es un archivo con una suma de control; al traerla enseña lo que lleva y guarda aparte la partida de antes. La opinión abre el menú de compartir del móvil con tres huecos y los datos del aparato y la partida, sin el nombre del jugador. No se envía nada solo: la app sigue sin permiso de internet.
- **Android** (`Principal.java`): puente `calimaApp`, solo para el origen de la app, con guardar, abrir y compartir mediante las pantallas del sistema.

### 0.54: menos calor y menos trabajo por imagen

En la rama `fresco-2`, que sale de `main` con la 0.53. La imagen, la física, el giro y la dificultad no cambian.

- **La gráfica ya no se llena porque sí** (`js/ritmo.js`). Antes la definición subía hasta ocupar el 82 % del tiempo de cada imagen, y sin cronómetro hasta empezar a fallar. Ahora solo sube si sobra más de un tercio, se queda en el 74 % y en el móvil tiene techo: 92 % de lado, u 84 % donde no se puede medir la gráfica (`ciego`). Por debajo todo sigue igual: se recorta cuando va justa.
- **Memoria de la imagen** (`js/posproceso.js`). La escena se guardaba siempre al tamaño máximo, con cuatro muestras por punto, aunque se dibujara al 70 %. Ahora va al tamaño justo, que son la mitad de puntos en Media, y la profundidad solo se conserva si algún paso la lee. La foto sale igual. Cambiar de definición rehace esa imagen, así que conviene que pase poco.
- **Asfalto del móvil** (`js/carretera.js`): donde manda una de las dos fotografías, la otra no se lee.
- **Piezas que se rompen** (`js/destrozos-malla.js`). Con una sola pieza rodando se repasaban las ocho mil de la isla y se volvía a subir todo a la gráfica en cada imagen. Ahora cada una conserva su hueco, solo se sube lo que cambia y solo se repasa el contorno. De unas 55 subidas por imagen a menos de 15.
- **Lo que tapan los edificios** (`js/tapados.js`): ángulos por polinomio y la mitad de columnas, con margen hacia el lado seguro. Un cuarto menos de tiempo.
- **Sonido** (`js/sonido.js`). Lo que está en silencio se desenchufa, y no se repiten órdenes que no cambian nada. El eco por convolución costaba más que los 25 bucles juntos y se oía solo en los túneles: ahora solo se enchufa ahí, y entre edificios hay un rebote sencillo.
- **Aparcado**: en la isla, cuatro segundos sin tocar nada bajan a 30 imágenes; al primer toque vuelven todas (`ocioso`).
- **Tirones al aparecer materiales** (`js/escena.js`): three.js preguntaba si cada programa había compilado bien y se quedaba esperando. En el juego ya no se pregunta. Para verlo en las pruebas, pon `globalThis.calimaRevisar = 1` antes de cargar.
- **Android**: el modo de rendimiento sostenido entra en el nivel 2 de calor, no en el 3.
- **Lo medido**, con gráfica simulada: a la misma definición, la gráfica solo gana entre un 2 y un 4 %, porque el sombreado ya estaba apurado. El procesador tarda cerca de una cuarta parte menos en preparar cada imagen del mundo abierto. El calor hay que medirlo en un móvil.

### 0.53: nítido en marcha y sin tirones en el móvil

En la rama `nitido-fluido`, que sale de `main` con la 0.52.

- **Por qué se veía borroso.** Para reconstruir la imagen se mezclaba con las anteriores. Parado quedaba bien, pero a 100 km/h lavaba ladrillos, ventanas y rótulos. Además, al no llegar la gráfica, el ajuste automático bajaba la definición.
- **Imagen limpia en pantallas táctiles** (`js/escena.js`): cada fotograma sale entero, sin mezclar. Los bordes los suaviza la gráfica con cuatro muestras. El lienzo de Media es de 2,3 millones de puntos y la escena empieza al 70 % de lado de 1,7 millones, y sube si sobra gráfica. En el ordenador sigue la acumulación.
- **Lo que tapaba la mezcla y hubo que arreglar:** el puntillado de los reflejos del suelo mojado (ahora se apagan al final de su alcance y donde el rayo pasa por detrás de algo), el grano de la sombra de contacto, y los bordes de la pintura del suelo, de las palmeras y de las hojas.
- **Tirones** (`js/ritmo.js`): donde el navegador deja medir la gráfica (`crearCrono` en `js/posproceso.js`), la definición se ajusta antes de perder imágenes y solo sube si hay sitio. Antes había que fallar para enterarse, y volvía a probar cada poco. Ahora se quitan efectos (reflejos, parte del resplandor) antes de emborronar, y si quien frena es el procesador la definición no se toca.
- **Contador de FPS**: enseña también lo que tardan la gráfica y el procesador, los hercios de la pantalla y si está en ahorro.
- **Lo que cuesta**: con la gráfica simulada, cada imagen de Media sale cerca de un 20 % más barata que en la 0.52 en la noche mojada de Cuesta de las Flores.
### 0.52: rivales que usan todo su coche, imagen nítida en el móvil y guía de serie

En la rama `mas-dificil`, que sale de `guia-mapa` y lleva unida `rebufo-mejoras`.

- **Dificultad.** Con el mismo coche, los rivales del principio daban la vuelta un 14 % más lentos de lo que el coche permite. Ahora llegan al mismo límite de agarre y de frenada que el jugador (`aprender` en `js/piloto.js`), casi no levantan el pie cuando van por delante (`DUREZA`) y los jefes toman el atajo si pierden. Ninguno corre más de lo que pone en su ficha.
- **Nivel de los rivales** (`js/conquista.js`): tenientes y jefes van a la altura de tu coche; la tropa se queda unos puntos por detrás. Las tres primeras carreras siguen siendo más suaves.
- **Marcas de tiempo** más justas, calculadas con un jugador simulado experto (`experto` en `scripts/persona.mjs`).
- **De `rebufo-mejoras` se cambian dos cosas**: su regla del nivel de los rivales, que los aflojaba, y la curva extra del joystick a mucha velocidad, que hacía girar menos.
- **Nitidez.** En Media la escena se dibujaba a 856 × 396 y se estiraba hasta la pantalla. Ahora son 1256 × 580, juntados en el tiempo sobre 1,9 millones de píxeles, y la última pasada va al tamaño de la pantalla. Las texturas se piden para el tamaño final y no para el que se dibuja (`afinarTexturas` en `js/materiales.js`). En pantallas táctiles no hay desenfoque de movimiento.
- **45-50 imágenes en el móvil** (fluidez «Nítida», la de serie hasta la 0.57): `topeParejo` busca las menos imágenes que se reparten por igual sin bajar de 45. Son 45 a 90 Hz, 48 a 144 Hz y 60 a 60 o 120 Hz. La app pide a la pantalla 90 o 144 Hz. Si el móvil no llega o se calienta, cede primero la definición; a 30 solo se baja cuando ya no queda nada más que quitar.
- **Lo que cuesta**: con la gráfica simulada, cada imagen de Media sale por algo más del doble que en la 0.51. Falta medir el calor en un móvil real.
- **Guía del suelo puesta para todos**, también para quien ya jugaba (`puesta52`). Quien la quita la deja quitada. Se ha ensanchado: con dos metros, el propio coche la tapaba justo al ir bien.
### 0.51: cambiar de coche y un mapa que dice adónde ir

En la rama `guia-mapa`, que sale de `main` con la 0.50 ya unida.

- **Cambiar de coche** (paso 8 de la guía, `estrena` en `js/primeros.js`): nada más rendirse Yaiza, el final de la carrera ofrece estrenar su coche, la flecha lleva al taller y allí sale ya elegido en «Mis coches». Candelaria explica los mandos y que las mejoras se quedan en cada coche. Se da una sola vez (`historia.coche`), y no a quien ya lo lleva o ya ha ganado a otra banda.
- **«Mis coches»** está en los cuatro talleres. Antes solo se cambiaba de coche en La Explanada, que ahora es para comprar.
- **Mapa por apartados** (`js/mapa-isla.js`): «Qué hacer» se abre primero, con lo que toca, quién espera, a cuánto está y un botón para ir. «Tiendas» dice qué ofrece cada una y a cuánto está la más cercana. «Territorios» guarda el reparto y los atajos.
- **Menos cosas a la vez**: de lejos hay un rótulo por banda y al acercarse salen los territorios. Las tiendas solo se ven en su apartado o muy de cerca. Durante la guía, lo cerrado sale apagado.
- **El camino** se pinta por las calles, el mismo que marca el minimapa, y no en línea recta. Botones «Isla» y «Tú» para no perderse.
- **En la calle**, al acabar la guía queda una tarjeta pequeña con flecha que dice adónde vas (`rotuloDe` en `js/principal.js`). Al tocarla se abre el mapa.
- **`js/objetivo.js`** reúne esas frases y se prueba sin pantalla.
### 0.51 (rama `rebufo-mejoras`): rodaje limpio, Siroco RS y Nácar R

- La tienda pasa a 17 deportivos. El Siroco RS cuesta 38.500 y lleva tracción integral. El Nácar R cuesta 87.000 y lleva propulsión trasera. Ambos tienen tres niveles de detalle de malla, vinilo, ajustes de motor y ficha física.
- En el paseo se premian 500, 1.000 y 2.000 metros sin golpes a partir de 50 km/h. Bajar de velocidad pausa el contador. Cada coche puede ganar 150, 300 y 600 una sola vez. Las partidas anteriores empiezan sin hitos cobrados.
- La dirección responde antes al invertir el giro con teclado y permite ajustes más finos a alta velocidad. El tráfico reacciona al freno del de delante y guarda más distancia con lluvia. Los rivales mantienen su nivel mínimo y compensan menos las mejoras del jugador.
- Faros orientables, discos incandescentes y regueros en la pintura. Nuevo cuadro de velocidad, marcha, revoluciones y progreso del rodaje. Las nuevas transiciones respetan la preferencia del dispositivo de reducir el movimiento.
- Se liberan las texturas adicionales al bajar de calidad. Baja puede limitar los FPS si persiste la sobrecarga. Al perder el contexto WebGL se interrumpe la simulación y se pausa la carrera.
- Verificación gráfica con Chromium y WebGL 2 por software en Vuelta a la isla. Se revisó el marcador en 844 × 390, 375 × 740 y 1280 × 720. Queda medir memoria, temperatura y fluidez sostenida en Android físico y probar el retorno a la partida tras perder el contexto.
- Las 264 pruebas previas dieron 263 aciertos al ejecutarse junto a Chromium. La medición de roturas dio 16,44 ms con la CPU compartida. Al repetir solo `tests/roturas.test.mjs`, pasaron las 11 pruebas con 531 piezas y 1,43 ms por paso frente al límite de 4 ms. También pasaron las siete nuevas de `tests/rodaje.test.mjs`, la revisión de sintaxis y la repetición de ayuda y tráfico. El HTML de 97,6 MB se sirvió en local bloqueando peticiones adicionales para comprobar la carga de las mallas y simular ambos deportivos en el paseo.

### 0.50: carreras justas, quince coches y el marcador sigue a tu banda

En la rama `limpio`, que sale de `realista`. Las partidas siguen valiendo: las mejoras de tres niveles se convierten a cinco una sola vez (`escala` en `js/economia.js`).

- **La regla**: un rival lleva un coche de la tienda con mejoras de la tienda. En recta anda lo que pone en su ficha, igual que tú. Fuera `conBrio`, `BREGA` e `igualar`, que daban motor de más a la máquina. Lo único que cambia en su coche es el agarre en curva, para que tenga el mismo margen de giro que el joystick te da a ti (`aprender` en `js/piloto.js`).
- **La dificultad es la mano** (`habil`, `aprender`, `decidir`): cada piloto calcula su propia velocidad en cada curva con su coche. Según la destreza entra más o menos deprisa, frena más o menos tarde y gasta mejor o peor el turbo. Apretar o aflojar (`empeno`) solo cambia el paso por curva.
- **Rivales que no sabían conducir**: en los atajos entraban pasados, se daban contra la esquina y se quedaban a 9 m/s, y casi no usaban el turbo. El motor de más lo tapaba. Ahora tienen su perfil de velocidad también en los atajos (`pasaje`) y frenan antes de girar.
- **Escala** (`js/niveles.js`): de 0 a 100 en cinco clases, D, C, B, A y S. Cada banda tiene un `suelo` y además sus coches crecen con el tuyo. El mapa enseña tu nivel y el del mejor rival antes de correr, y avisa si te sacan mucho. Un mismo coche no sale más de dos veces en una parrilla.
- **Seis coches nuevos**: Pardela, Sabina, Cardón, Hubara, Garoé y Timanfaya, este último solo ganando a Polvo. Fichas y precios nuevos para los quince, y cinco niveles por mejora. La tienda enseña cifras de verdad: de 0 a 100, punta, agarre, giro y frenos.
- **La siguiente carrera** (`bandaEnCurso` y `proxima` en `js/conquista.js`): sale de la banda de tu última carrera (`e.va`), no del orden de la lista. Si pierdes, te propone la misma. Al rendirse esa banda, vuelve a la que tengas más avanzada. Hasta que cae el primer jefe sigue mandando la guía.
- **Contrarreloj**: marcas recalculadas con los coches nuevos.

### 0.49: perder no ablanda a los rivales

En la rama `pbr`. Las partidas siguen valiendo.

- **Dificultad** (`apuro` y `prueba` en `js/conquista.js`): tras perder, los rivales corren exactamente igual que antes, por muchas derrotas seguidas que lleves. Ganar seguido sigue apretando un poco. Lo demás de la 0.48 no cambia.

### 0.48: materiales PBR, personas con más detalle y menos dificultad

En la rama `pbr`, que sale de `fresco`. Las partidas siguen valiendo.

- **Biblioteca de materiales** (`js/pbr.js`, `scripts/recursos/pbr.py`): quince superficies escaneadas (hormigón, pintura, óxido, madera, ladrillo, piedra, azulejo, chapa, revoco, piedra volcánica, losa, persiana, dos cortezas y cuero) con color, relieve, rugosidad, metal y oclusión, en dos texturas por capas. El color viene con claridad media .35: cada objeto lo tiñe con el suyo. Con ASTC se suben comprimidas; sin él, se abren las tiras.
- **Quién la usa**: fachadas (cada edificio elige material según su clase; las casas llevan zócalo volcánico), todo lo que se dibuja con `gen` (la capa sale del color y del metal del vértice), destrozos, sitios, laderas, troncos y personas. El relieve de las paredes solo se lee a menos de 24 m, o 42 en Alta y Máxima (`pbNcerca`).
- **Personas** (`js/personas.js`): el relieve se calculaba con derivadas de pantalla, por bloques de 2x2 puntos, y salía borroso. Ahora se lee de la lámina un punto más allá en cada sentido. Poros en la piel, sarga en la tela, cuero en las botas. En las tarjetas, bordes suaves (cuatro muestras y `alphaToCoverage`) y cejas pelo a pelo; en la calle, transparencia por tramado.
- **Postura** (`postura` en `scripts/recursos/gente.py`): de pie con los pies bajo la cadera y una rodilla algo suelta. Antes todos tenían las piernas abiertas.
- **Dificultad**: `BREGA.ritmo` baja de 1,085 a 1,062; `igualar` y `endurecer` aprietan menos según avanzas; se afloja desde la segunda derrota seguida y más que antes, y ganar seguido aprieta menos. Los jefes suman .03 de temple para que sigan pidiendo un coche mejorado. La primera noche no cambia.
- **Media** dibuja la escena al 66 % (antes 69 %) para compensar parte de lo que cuestan los materiales.

### 0.47: menos calor y más giro

En la rama `fresco`, que sale de `carrocerias`. Las partidas siguen valiendo.

- **Calor** (`CALOR`, `topeDeCalor` en `js/ritmo.js`; `tomarTemperatura` en `Principal.java`): la 0.44 aguantaba a 60 imágenes hasta que el móvil estaba muy caliente. Ahora hay cinco niveles, se empieza a aflojar mucho antes (con el 70 % del margen térmico, no el 80 %) y se encoge la imagen entera (`encoger` en `js/escena.js`), no solo la escena: el suavizado y el acabado eran un 37 % del gasto y no bajaban nunca. En el nivel 3 la app pide la pantalla a 120 Hz y dibuja a 40, que va parejo; a 30 solo se llega en el 4.
- **Media** dibuja a 1,4 píxeles por punto (antes 1,5) y la escena al 69 %.
- **Menús**: en pausa se dibujan 8 imágenes por segundo, y 30 en tiendas, charlas y resultados. Antes, 60 siempre.
- **Contador de FPS**: dice también el nivel de calor.
- **Giro** (`VIVO`, `VIVO_DEPRISA` en `js/fisica.js`): el jugador gira un 9 % más y hasta un 16 % más a mucha velocidad; el coche contesta antes y girar frena algo menos. El joystick pide más a medio recorrido (`ejeAnalogico`) y la cámara acompaña antes. Los rivales no giran más: para que no fuera más fácil ganar, `BREGA.ritmo` pasa de 1,065 a 1,085 (una persona simulada gana 7 de 16 pruebas, las mismas que en la 0.45).
- **Muros en la calzada** (`alcanza` en `js/altos.js`): donde la calle cruza un paso elevado en diagonal, el muro que lo sostiene se metía hasta 1,8 m en la calzada y el coche se quedaba clavado. Pasaba en Cuesta de las Flores y en los Tejados, en los dos sentidos.

### 0.46: nueve carrocerías nuevas

En la rama `carrocerias`, que sale de `afinar`. Las partidas siguen valiendo y la conducción no cambia.

- **Siluetas** (`scripts/recursos/modelos.mjs`): los nueve coches están dibujados de nuevo, cada uno de una familia distinta. Guirre: cuña de motor central. Malpaís: músculo de capó largo. Alisio: prototipo de resistencia con aleta dorsal. Jameo: descapotable de los cincuenta. Cernícalo: cupé cuadrado de los ochenta. Tabaiba: GT de circuito. Perenquén: compacto de rally. Mencey: gran turismo de capó largo. Drago: deportivo alto para saltar, con defensa y focos. Todos son diseños propios.
- **Piezas** (`scripts/recursos/piezas.mjs`, nuevo): ópticas con cazoleta, focos, guía de luz y tapa transparente; tomas con marco y panal; alerones con perfil de ala y cuello de cisne; difusores, hojas con tirantes, jaula y butacas.
- **Carrocero**: `valle` hunde el capó entre dos aletas altas, `cadera` ensancha las ruedas, `canto` puede variar a lo largo del coche. El paso de rueda corta también el canto, así que ya no tapa la goma. Las normales salen siempre de longitud uno.
- **Tapas de los faros**: van dentro de `cristal0` con oclusión 0. El sombreador de lunas las dibuja casi transparentes, y `medirChapa` y el icono las saltan.
- **Pintura** (`js/materiales.js`): desde la 0.44, el material con barniz se quedaba sin el reflejo de la ciudad, la calzada y las farolas (`tipo === 'std'` dejaba fuera a `'fis'`), y la chapa cercana parecía mate. Ahora la laca vuelve a reflejarlo todo; la capa de color solo lee el mapa, que cuesta menos. De noche, dos hileras de luz recorren la chapa (`ESPEJO` en `js/coche-malla.js`).
- **Garaje** (`js/piezas-coche.js`): a las tomas de capó y de techo no se les veía la chapa de encima (caras del revés y sin su sombra propia). Las quillas y el filo se apoyan en la chapa y no en el alerón, y las tomas no caen en las salidas de aire de serie.

### 0.45: rivales que crecen, sin tirones

En la rama `afinar`, que sale de `main`. Las partidas siguen valiendo.

- **Rivales** (`igualar` y `endurecer` en `js/carrera.js`, `avance` en `js/conquista.js`): según conquistas la isla, su coche se acerca al que llevas y acaba pasándolo, fallan menos, se despegan menos y no aflojan al final. El primer territorio no cambia. Puertas, hilos y caras a cara también aprietan más. Tras tres derrotas seguidas ceden un poco.
- **Tirones**: el cuerpo de quien iba a hablar se construía de golpe en mitad de la calle. Ahora `tejerGente` (`js/gente.js`) lo hace a ratos, unos 2-4 ms por imagen, y la conversación avisa antes de quién va a hablar. Los sombreadores de las tarjetas, del turbo y de los dos niveles de ahorro se compilan al cargar.
- **Suelo del campo** (`js/monte.js`): en los cruces, una de cada siete caras del arcén miraba hacia abajo y se veía lo que hay debajo del mapa. `mete` las orienta todas hacia arriba. Las pistas de tierra también llevan arcén.
- **Cámara** (`js/camara.js`): cuesta arriba el muelle de la altura llegaba tarde. Se le suma lo que se retrasa y sube un poco más.
- **Puntos blancos** (`afilado` en `js/posproceso.js`): con la resolución por debajo del 70 %, que es lo que hace el juego cuando el móvil va apurado, el filtro que junta los píxeles dividía por cero y la imagen se blanqueaba. Venía de versiones anteriores.
- **Pausa**: «Guardar partida» y «Cómo se juega» (`js/ayuda-juego.js`, con los textos de la escuela).
- **Fuera la Ronda y la fama**, de momento. Están en el historial, en la rama `isla-viva`.

### 0.44: más imágenes por segundo

- **Topes por calor** (`CALOR` y `crearFreno` en `js/ritmo.js`): un móvil templado pasaba a 30 imágenes en una pantalla de 60 Hz. Ahora baja la resolución y sigue a 60; a 30 solo se llega muy caliente. El nivel sube al momento y baja tras tres avisos seguidos, porque cambiarlo rehace la imagen.
- **Mala racha:** ir a la mitad de imágenes duraba hasta cerrar el juego. Ahora se vuelve a probar a los 40 segundos, y más tarde si no sale bien. Un tirón suelto ya no baja la resolución.
- **Android:** el ritmo contenido del sistema (`setSustainedPerformanceMode`) recorta la potencia. Solo se pide cuando el móvil empieza a calentarse.
- **Pantallas de 144 Hz:** un tope de 60 da 72 imágenes iguales; antes 48.
- **Mundo quieto:** la escena tenía `matrixAutoUpdate` activo y obligaba a recalcular en cada imagen las casi 2.500 piezas fijas, así que `js/quieto.js` no servía de nada desde la 0.27.
- **Luz de ambiente** (`REFLEJOS` y `uAmb` en `js/materiales.js`): lo mate mezcla seis colores calculados al montar el escenario, en vez de leer dos veces el mapa de reflejos.
- **Suavizado temporal** (`js/posproceso.js`): los coches se descartan por distancia antes de mirar su caja. En Baja y Media, los pesos no usan exponenciales y a más de 48 metros no se cuenta el movimiento propio de los coches ni la oclusión.
- **Media** dibuja la escena al 70 % (antes 74 %) y mira tres farolas por punto del asfalto, no cinco.
- **Probado y descartado:** quitar anisotropía (emborrona el asfalto) y acortar los pasos del reflejo (apenas ahorra).

### 0.43: sigues donde lo dejaste

En la rama `seguir-donde`, que sale de `main`. Las partidas siguen valiendo.

- **Al volver a abrir el juego** (`js/regreso.js`) el coche sale donde estaba, no en el taller. Se apunta cada 4 s, al entrar en un sitio y al esconder o cerrar la página (`op.sitio`). No se apuntan callejones, atajos ni campo abierto: vale el último sitio bueno.
- **Si se cerró en plena carrera**, sales en su puerta y se te ofrece correrla otra vez. Si ya había acabado, sales en su puerta sin más.
- **Partidas de antes**, sin sitio apuntado: la puerta de la última prueba ganada; si no hay ninguna, el taller.

### 0.42: la isla viva

En la rama `isla-viva`, que sale de `main`. Las partidas siguen valiendo.

- **Reclutar**: un teniente perdonado puede correr contigo. Se elige en el Bar El Rebufo. Hay dos habilidades nuevas: abrepuertas (aparta a quien llevas delante) y manitas (arregla la chapa y rellena algo de turbo).
- **Gente suelta por la calle** (`js/vida.js`): quien cobraste sale a embestirte; quien perdonaste te rellena el turbo, distrae a la Ronda, te chiva un atajo o te avisa. Otros te retan hasta un sitio, y se acepta con el botón del turbo. Durante la guía del primer territorio no pasa nada de esto.
- **Fama y la Ronda** (`js/fama.js`): romper cosas y ganar da fama, hasta tres estrellas, y cada una sube los premios un 15 %. Con fama salen patrullas (una, o dos a partir de la segunda estrella). Se escapa perdiéndolas de vista; si te paran, multa. Repintar el coche baja la fama. Se apagan en la pausa.
- **Apuestas** (`js/apuestas.js`): antes de un teniente puedes jugarte dinero, una mejora o el coche. El de Candelaria no se apuesta, y un coche perdido se recupera ganando en ese territorio.
- **Rivales que aprenden** (`js/manias.js`): si repites atajo, turbo en la salida o embestidas, esa banda se prepara; si cambias, lo olvida. Guaci lo avisa por radio.
- **Otra Calima**: al ganar la Vuelta se puede empezar otra, hasta cinco, con las bandas mezcladas, otros tenientes y rivales más duros. Conservas coches, dinero y atajos.
- **Coches que siguen por la calle** (`js/perseguir.js`): van por el mismo camino que la guía del mapa. Al ponerlos a prueba salió un fallo antiguo: la guía mandaba por pasajes tapiados por el muro de una rampa (`c.tapias` en `js/callejero.js`).
- **Coste**: patrullas y retadores ocupan el sitio de coches del tráfico, que salen mientras dura.

### 0.41: la Escalera

En la rama `jerarquia`, que sale de `main`. Las partidas siguen valiendo: un territorio ya ganado se conserva, y si solo habías ganado la prueba del teniente, esa victoria pasa a uno de los suyos.

- **La Ley de la Escalera** (`js/escalera.js`, `js/conquista.js`): se acabó sumar tres pruebas de cuatro. En cada territorio manda un teniente y tiene a tres por debajo. Hay que vencer a dos para que salga, y ganarle a él para quedarse el territorio. Con los tres tenientes de una banda en el suelo sale el jefe. Son 72 personajes nuevos, cada uno con nombre, apodo, coche, cara y frases.
- **A quién dejas en pie importa**: quien le prepara el motor hace que el teniente corra más; quien vigila le da 26 m en la salida; quien le guarda las espaldas corre a tu lado y te embiste (`FIRMAS.maton` en `js/piloto.js`).
- **Perdonar o cobrar**: al ganar a un teniente eliges. Perdonado, nadie vuelve a por ese territorio, su jefe pierde ventaja y él te cuenta por radio por dónde flojea. Cobrado, da dinero, pero hay más pulsos y el jefe sale más fuerte. Con nueve o más perdonados o cobrados cambia la escena de antes de la última carrera (`cena` o `deudas`).
- **Historia** (`js/tenientes.js`): una escena por teniente antes de jugarse su territorio, cada uno con su versión de la noche de la última Vuelta. Quien te espera te suelta lo suyo por la radio al acercarte, y en carrera habla según su oficio.
- **Mapa**: la ficha del territorio enseña la Escalera con las caras. En la calle, los tenientes van en rombo.
- **Rivales clavados**: tras un golpe contra un muro tardaban 2 s en volver a la pista; ahora, 1,2 s.
- **Memoria**: las 72 caras no se guardan todas. `js/personas.js` las hace cuando hacen falta y conserva las cinco últimas.

### 0.40: hierba de verdad y atajos escondidos

En la rama `vegetacion`, que sale de `fisicas-calle`. Las partidas siguen valiendo.

- **Pradera** (`js/pradera.js`): el campo tenía láminas cruzadas solo en los primeros 15 m junto a la carretera; más allá, nada. Ahora hay cuatro clases de planta con briznas y hojas propias (hierba corta, hierba alta con espigas o flores, matorral y helecho) en cualquier sitio con tierra. El terreno se reparte en losetas alrededor de la cámara que se rellenan al avanzar, y a la gráfica solo suben las que se ven, con una forma más simple a lo lejos. La hierba toma el color del suelo donde nace, la mueve el viento y se tumba bajo los coches. Dónde crece lo decide `sitioDeHierba` (`js/monte.js`), con la misma mezcla de suelos que se pinta.
- **Atajos escondidos** (`js/tapias.js`): 13 de los 43 tienen las dos bocas tapadas con tablas, planchas de obra, un contenedor, cajas, bultos, bloques, piedra volcánica, barriles o troncos. Se abren embistiendo, por fuera o por dentro, y casi no frenan. No llevan farolillo ni flechas: los delatan las rodadas y la luz por las rendijas. En la calle vuelven a estar enteros a 230 m; en cada carrera empiezan enteros. Los rivales también los atraviesan.
- **Piezas sueltas**: caen sobre el tablero o el fondo del atajo, no a la altura de la calle; las que quedan entre la cámara y el coche no se dibujan; y las que se hacen astillas en el primer golpe ya no se quedan pintadas en su sitio (`E.partidas`).

### 0.39: un atajo como mucho, y todo lo que se ve se puede golpear

En la rama `fisicas-calle`, que sale de `realista`. Las partidas siguen valiendo.

- **Atajos** (`js/rutas.js`, `js/circuitos.js`): cada carrera tiene uno como mucho, y 13 de los 44 recorridos de las ciudades y la isla, ninguno. Ciudad Circuito sigue sin atajos. Los 43 siguen en la calle, y el Drago se gana igual. Las marcas de las contrarreloj están calculadas de nuevo.
- **Física de lo que hay junto a la calle** (`js/obras.js`): 107 arcos de luz, el pórtico de salida, los arcos de radares y puertas, los farolillos de los atajos, 2.229 hitos y todo lo de las pruebas de la calle (barreras, semáforos, radares, conos, bidones, rótulos) se rompen. Al caer un poste, cae con él lo que sujeta. Son macizos los postes y mostradores de las tiendas, los pilares de las bocas de los atajos, las patas de las grúas, las avionetas aparcadas y las rocas grandes que quedan junto a la carretera.
- **Cómo se dibuja** (`js/sueltas.js`): cada pieza es un tramo de una malla grande. Solo cuando se suelta se borra de ahí y pasa a una malla propia. Quieta no cuesta nada.
- **En la calle** (`js/paseo.js`): lo derribado vuelve a su sitio cuando estás a más de 230 m.
- **Postes que se atravesaban** (`js/destruccion.js`): los altos se comprobaban en cinco puntos, y el coche cabía entre dos. Afectaba también a los objetos que ya se rompían.
- **Cruces** (`js/afueras.js`): dos carreteras salían casi en paralelo a La Circunvalación y obligaban a girar unos 150 grados. Ahora se abren algo más, y los rivales ya no se paran ahí. Ojo al mover puntos de carretera: si uno entra en la caja de una ciudad, toma su altura y sale una cuesta imposible.

### 0.38: Ciudad Circuito y atajos sin temblor

En la rama `ciudad-circuito`, que sale de `realista`. Las partidas siguen valiendo.

- **Atajos** (`js/altos.js`, `js/altos-sitios.js`): los 25 de ciudad cruzan sitios distintos: estación de metro nueva, estación vieja abandonada, metro elevado, terminal, aserradero, bodega, campanario… Unos suben, otros se hunden bajo la calle. El temblor venía de las juntas entre tramos rectos del tablero: ahora la altura es una curva continua.
- **Ciudad Circuito** (`js/autodromo.js`, `js/rutas.js`): islote al este con seis circuitos sin atajos (dos comparten parte de la pista), gradas con público, boxes, torre de control y verja. La verja solo se abre con las seis bandas rendidas (`terminada` en `js/conquista.js`); hasta entonces corta el paso y enciende una luz por llave.
- **Historia:** la primera noche se corre allí, se pierde, y la verja se cierra con seis llaves, una por jefe. Las seis finales y la Vuelta contra Polvo también son allí. Sustituye a La Caldera.
- **Puertas** (`js/formatos.js`): los segundos se calculaban como si el coche cogiera la punta al instante, y con los mejores coches salían imposibles. Ahora cuentan lo que cuesta acelerar.
- **Caza** (`js/carrera.js`): la ventaja del rival depende de lo que dure la prueba (65 a 125 m; antes siempre 150), y si no hay desde dónde salir se corre a vueltas. En La Plataforma duraba 23 segundos y no se podía ganar.

### 0.37: solo el aspecto realista

En la rama `solo-realista`. El aspecto de tebeo se ha quitado entero, a petición del jugador, y `main` pasa a ser esta versión. La última de tebeo es la 0.27 (commit `586e6f6`).

- **Fuera:** el interruptor `DIBUJO` (`js/estilo.js`) y todo lo que dependía de él: suelos, cielos y palmas pintados (`js/dibujo.js`), árboles pintados (`js/arbolado.js`), contorno de tinta, brillo en dos tonos y estallidos. `scripts/recursos/mapa.mjs` solo hace el mapa visto desde el aire.
- **Recuerdos de la historia:** ya no son viñetas (`js/vinetas.js`). Se cuentan con texto (`recuerdos` en `js/historia.js`) y, en las cinemáticas, la escena se queda en tono de foto antigua.
- **La imagen no cambia:** los sombreadores que compila el juego son los mismos que en la 0.36, salvo el bloque de tinta, que ya no se usaba.
- **Android:** conserva el identificador `juego.calima.realista`, para que las partidas sigan. Se llama «Rebufo», igual que la aplicación de tebeo (`juego.calima.app`), que se puede desinstalar.

### 0.36 realista: seis ciudades y atajos que suben

En la rama `ciudades`, que sale de `arreglos`. Las partidas anteriores empiezan de cero: han cambiado los territorios y los nombres de las pruebas.

- **Mapa** (`js/ciudades.js`, `js/callejero.js`, `js/afueras.js`): seis ciudades más pequeñas unidas por autopista y monte, una por jefe. Las Torres (Nira), rascacielos en cuadrícula ancha; La Dársena (Doramas), naves y muelles; Los Riscos (Yaiza), casas de colores en cuesta; El Picón (Tino), anillos de piedra negra alrededor de un cráter; El Brezal (Ubay), pueblo de tejados inclinados en lo alto; Los Hangares (Arminda), calles anchas junto al aeródromo. Cada banda tiene dos territorios de ciudad y uno de campo.
- **Qué distingue a cada una:** trazado, tamaño y forma de los edificios (`TALLA`, `ESTILOS`), monumento en la plaza (`js/emblemas.js`) y color de las farolas (`LUZ` en `js/urbe.js`).
- **Atajos** (`js/altos.js`, `js/altos-malla.js`): 25 tableros que suben entre 5 y 8 m por andamios, contenedores, azoteas, grúas o acueductos, y 18 pistas de tierra en el campo. El coche sabe por cuál va con `c.tabla`; por debajo se circula igual. En carrera hay dos o tres por circuito.
- **Descubrirlos** (`js/atajos.js`): al pasar por la mitad de uno queda en el mapa y en el minimapa con puntos amarillos. El mapa cuenta cuántos faltan en cada ciudad. Con los 43 llega el Drago, que no se vende.
- **Circuitos** (`js/rutas.js`): los 24 de ciudad los elige `scripts/busca-circuitos.mjs` para que se repitan lo mínimo. En una ciudad pequeña dos comparten entre el 19 y el 57 % de los tramos; entre ciudades, nada.
- **Cambiar algo del trazado** obliga a rehacer `scripts/marcas.mjs` y `scripts/recursos/mapa.mjs`.

### 0.35 realista: coches que se ven de noche y repaso de fallos

En la rama `arreglos`, que sale de `escenario`. No hay recursos nuevos.

**Coches de noche** (`js/coche-malla.js`): `RELLENO` es una luz suave, más fuerte en lo que mira a la cámara y en el canto, multiplicada por `uNoche` y por la oclusión; de día vale cero. `REFLEJO` añade el resplandor de la calzada y de la ciudad.

**Fallos corregidos:**
- El final de la historia: Bentor hablaba sin estar en escena. Ahora llega con el casco y se lo quita.
- Los rivales metidos en un atajo buscaban ya el siguiente y se clavaban en la pared (`elegirAtajo`).
- Las pruebas con lluvia, fuera del centro, ni llovían ni mojaban: `mezclar` lo cambiaba por el tiempo de la sierra.
- Una tienda elegida en el mapa no se abría si ya estabas en su puerta. Al salir de una tienda, el destino pasa a la siguiente prueba.
- En tiendas, resultados y diálogos ya no tapan el coche o a quien habla los postes, otros coches, los aparcados ni otros personajes.
- Las luces blancas y heladas salían como una caja blanca.
- Pantallas: lista de resultados cortada, avisos debajo de los paneles, botón del mapa encima de las fichas y panel encima de los pedales en tabletas.

### 0.34 realista: árboles de hojas y fachadas con fondo

En la rama `escenario`, que sale de `realista`. No hay recursos nuevos: todo va en los materiales y la descarga no cambia.

- **Fachadas de la costa** (`fac` en `js/entorno.js`): el cristal va 17 cm metido, así que de lado se ve el canto del muro; postigos, repisas y balcones dan su sombra en la pared según el sol. Menos chorretones, pintura menos saturada, imposta sobre el bajo y penumbra bajo la cornisa (`cima` en `js/malla.js`).
- **Fachadas de la ciudad** (`js/fachadas.js`): canto del hueco y repisa con su sombra en viviendas, casas y bandas, también de noche.
- **Árboles de cerca** (`js/vegetacion.js`): `HOJAS` repite el recuadro de ramas casi dos veces para que la hoja tenga su tamaño, `CANTO` deshace las láminas vistas de perfil, que salían como brochazos, y `HUECOS` da contraste entre hojas.
- **Árboles de lejos**: ruido fino que muerde el borde de la lámina, solo en lo verde y hasta 150 m.
- **Matas**: la base se funde con el color del suelo. Antes eran tiras negras sobre la tierra clara.
- Para leer texturas dentro de una rama, `textureLod` con el nivel calculado. Con `textureGrad` el mismo dibujo costaba entre un 13 y un 22 % más sin tarjeta gráfica.

### 0.33 realista: luz con peso

En la rama `coches`. No se usa Unreal, que es otro motor: se aplican aquí técnicas de imagen parecidas a las suyas.

- **Sombra propia de los coches** (`scripts/recursos/oclusion.mjs`): 72 rayos por vértice calculan cuánta luz llega a cada punto de la carrocería, con las ruedas y el suelo puestos. Va en el atributo `o` de cada malla, así que al dibujar no cuesta nada. Tarda unos 25 s por coche.
- **Oclusión y sombra de contacto en Media** (`mAO` en `js/posproceso.js`): antes solo en Alta y Máxima. En Media va a un tercio de tamaño, con 4 muestras y 5 pasos, y no pasa de 60 m. El ruido se repite cada 2×2 píxeles y el suavizado lee las cuatro esquinas a medio píxel, que lo cancela entero. Si se quita una esquina o se cambia `RADIO`, vuelven las rayas bajo el coche, y solo se ven en movimiento.
- **Curva de cine**: mezcla de la curva anterior con ACES, un 90 % de día y la mitad de noche. Entera de noche se come la chapa oscura.
- **Reflejos de la calle en la chapa** también en Media.
- **Faros** con ledes en su cazoleta en lugar de rayas.
- **Reflejo del suelo mojado**: la copia de la imagen se lee con un temblor de un píxel y desaparecen los escalones en las siluetas.

### 0.32 realista: coches que no parecen de plástico

En la rama `coches`, que sale de `realista`. Los ocho coches se han vuelto a generar; las medidas que usa la física no cambian.

- **Parachoques hasta las ruedas** (`arco` y las esquinas en `scripts/recursos/carrocero.mjs`): el morro era más estrecho que las ruedas y asomaban enteras de frente, como en un juguete. Ahora las tapa y el arco devuelve la curva vista desde arriba.
- **Aristas de chapa** (`nervios`, `quilla`): dos nervios por el costado y dos por el capó. Cada uno cae siempre en la misma fila de la malla, así la arista sale viva sin gastar más triángulos.
- **Pasos de rueda con labio**, retrovisores en gota y juntas de 9,5 mm en puertas, capó y parachoques: con 5 o 6 no llegaban a un píxel.
- **Pintura** (`chapa` y `REFLEJO` en `js/coche-malla.js`): el color se oscurece de refilón y la perla solo asoma en las escamas, el reflejo tiene un horizonte nítido con la calzada oscura debajo, y de día la laca ve las nubes de la foto. Donde se refleja el suelo no se calcula ni cielo ni ciudad, y con eso se paga lo demás.
- **Llantas** con menos luz propia: de noche parecían blancas.

### 0.31 realista: calles mojadas y nada que dibujar detrás de los edificios

En la rama `fluidez`, que sale de `realista`.

- **Lo tapado no se dibuja** (`js/tapados.js`): en cada imagen se levanta el perfil de los edificios visto desde la cámara y se salta toda malla que quede entera por debajo. Son cuentas del lado seguro: ante la duda, se dibuja. Esconde poniendo a cero `layers.mask`, sin tocar `visible`. De día, lo que echa sombra a menos de 180 m se queda.
- **Reflejos en Media:** el rayo solo llegaba a unos 9 m y los rótulos no salían nunca en el suelo. Con los mismos ocho pasos, más largos, llega a unos 90 m.
- **Calzada y acera mojadas:** la película de agua es continua entre charcos, la acera se oscurece, tiene sus charquitos y refleja igual que la calzada. De día y en seco no cambia nada.
- **Probado y descartado:** no calcular la habitación de las ventanas apagadas o lejanas. No ahorraba nada medible.

### 0.30 realista: cuatro ruedas, rivales que esquivan y choques con peso

En la rama `fisicas`, que sale de `realista`.

- **Suspensión** (`js/ruedas.js`): cada rueda tiene muelle, amortiguador y su trozo de suelo. De ahí salen el movimiento de la carrocería y el peso que carga cada neumático. En manos del jugador ese reparto nunca quita giro: la respuesta y los grados por segundo son los de la 0.29. A los rivales sí les afecta.
- **Rivales** (`js/piloto.js`): calculan cuándo van a tocar a otro coche y se apartan o frenan, dejan un atajo si no llegan bien a su boca, se rehacen tras un golpe y levantan el pie en las eses cerradas.
- **Tráfico** (`apartar`, en `js/paseo.js`): se arrima, frena o da un volantazo si le vas encima.
- **Choques** (`js/danos.js`, `js/coche-malla.js`): un poste se clava estrecho y hondo, un muro aplasta a lo ancho y el capó se levanta en pliegues. La carrocería se sacude (`sacudir`) y, cuanto más fuerte es el golpe, menos rebota.
- **Texturas y efectos**, sin archivos nuevos: la foto del asfalto traía una raja que se repetía cada pocos metros y ahora se rellena; cada losa de la acera tiene su tono; los escaparates enseñan su género de día; el humo se deshilacha; las huellas dependen del peso de cada rueda y los bajos sueltan chispas.
- **Probado y descartado:** Jolt para conducir (tarda de 125 a 725 ms en responder según el ajuste, a veces no se endereza y añade 0,9 MB) y Recast para el tráfico (mueve peatones, no coches con volante). Ninguno está en el proyecto. Material Maker sigue fuera: su licencia no aclara lo que exporta.

### 0.29 realista: salidas sin marcha atrás, luz nueva y modelos más definidos

Sigue en la rama `realista`; `main` no cambia.

- **Salidas:** quien llegaba a una prueba con el freno pisado salía marcha atrás en las 91. Ahora el freno mantenido solo frena: para ir hacia atrás hay que soltarlo y volver a pisarlo (`js/fisica.js`). El botón dice «Freno» o «Atrás» según lo que vaya a hacer.
- **Luz** (`js/ambientes.js`, `js/posproceso.js`): sol y farolas con más dirección, relleno azul del cielo, noches más hondas y una curva de película propia en lugar de ACES. Los faros alumbran la calle de verdad y los de los rivales dejan su mancha en el suelo.
- **Coches** (`js/coche-malla.js`, `scripts/recursos/carrocero.mjs`): juntas de paneles, tapón, limpiaparabrisas y alguien al volante; faros con módulos y lentes, pilotos con costillas y rejillas de panal, todo con profundidad en el sombreador. La pintura refleja más y se empolva menos.
- **Personas** (`js/gente.js`, `js/personas.js`): casco integral y capucha nuevos, gorros que se amoldan a la cabeza y son de punto, pelo que brilla por mechones, dientes sin huecos negros, cejas visibles, bigote con su textura, faldones con pliegues e insignias cosidas a la tela. En huecos altos y estrechos el cuerpo desaparecía por quedar más allá del alcance de la cámara.

### 0.28 realista: prueba en la rama `realista`

Todo el juego vuelve al aspecto realista para compararlo con el de tebeo, que sigue en `main`. `js/estilo.js` tiene el interruptor (`DIBUJO`), pero las texturas y las personas de esta rama solo están preparadas para el realista. La aplicación lleva otro identificador, así que se instala al lado de la otra y guarda su propia partida.

- **Imagen:** vuelven los materiales físicos, los cielos fotografiados, los reflejos y la vegetación escaneada de la 0.15, con las mejoras de rendimiento posteriores.
- **Personas** (`js/gente.js`, `scripts/recursos/gente.py` y `gente.mjs`): cuerpos humanos con piel, pelo, ropa y gestos, a partir de recursos libres de MakeHuman. Cada pieza guarda a qué puntos del cuerpo va cogida, así que se ajusta a cualquier figura del editor. Cada persona junta sus texturas en una sola lámina.
- **Atajos sin mapa:** no salen en el minimapa ni en el mapa grande. Se reconocen por flechas gastadas en el suelo, rodadas que se meten en el callejón y un farolillo en la esquina (`js/senas.js`). Al coger uno por primera vez se avisa de cuántos llevas en ese circuito. Las bocas siguen tapadas con tableros que se rompen.
- **Barrios con su propio trazado** (`js/callejero.js`): Las Torres recta y ancha, Los Riscos retorcido y estrecho, El Picón en remolino. Diecinueve callejones nuevos.
- **Dieciséis circuitos de la ciudad rehechos** (`js/rutas.js`): antes dos podían compartir hasta el 77 % de sus calles; ahora ninguno llega al 25 %, y hay una prueba que lo vigila. La vuelta entera a la ciudad no cuenta.
- **Mapa y portada:** la isla se ve como desde el aire y la portada es una imagen del propio juego.

### 0.27: cielo nuevo y menos trabajo por imagen

- **Envíos a la gráfica:** de 140 a 4 KB por imagen al conducir. Los objetos rompibles se recolocaban y se subían enteros siempre; ahora solo si algo se mueve o la cámara cambia (`js/destrozos-malla.js`). Chispas y estallidos no se suben si no hay ninguno, y los halos suben solo los que se ven.
- **Mundo quieto** (`js/quieto.js`): casi dos mil mallas fijas se colocan una vez. Las que se mueven (focos, molinos) deben tener `matrixAutoUpdate` activo, o se quedarían paradas.
- **Materiales gemelos** (`gemelo`): un material compartido entre mallas sueltas y copias obligaba a three.js a preparar el programa varias veces por imagen.
- **Marcador:** las cifras se escriben unas quince veces por segundo, no en cada imagen.
- **Imagen final:** el suavizado de Baja y Media mira dos esquinas y solo sigue donde hay borde. Donde no lo hay, da nitidez con lo ya leído. La tinta se lee una vez, no cuatro.
- **Sombra doble:** cada coche tenía dos manchas bajo él, una de ellas calculada en todos los materiales. Queda la buena.
- **Cielo de noche** (`js/dibujo.js`): más hondo arriba y rosado en el horizonte, nubes con el filo iluminado por la luna y halos de borde limpio.
- **Contorno:** la línea se afina con la distancia, y cables, hojas y matas conservan su color.
- **Probado y descartado:** ordenar lo opaco por distancia antes que por material. No ahorraba tiempo y subía los cambios de programa de 42 a 55.

### 0.26: mapa con iconos, personajes rehechos y una historia con motivo

- **Iconos** (`js/iconos.js`): uno distinto para cada tienda, tipo de prueba y banda, en el mapa, el minimapa y las pestañas. Cuadrado para las tiendas, redondo para las pruebas y rombo para los jefes. Las tiendas que no caben se juntan con un «+n»; el taller se ve siempre.
- **Mapa que se quedaba azul al alejarlo:** no se pudo repetir aquí. La causa más probable es que la isla era una capa de 5360 × 3440 ampliada, demasiado grande para la gráfica de un móvil. Ahora es un lienzo del tamaño del hueco que pinta solo lo que se ve (`js/mapa-isla.js`).
- **Personajes** (`js/persona-malla.js`): mandíbula de verdad, ojos y bocas mayores, hombros que caen, piernas con rodilla y gemelo, índice en dos partes, solapas, botones, parches, hombreras y bolsillos. En el editor hay adornos y corte de pantalón.
- **Tinta de los retratos** (`js/personas.js`): cada vértice lleva qué pieza es (`aQ`), y la línea sale donde se tocan dos piezas o salta la distancia. Los rayos a trozos eran de medir solo la distancia.
- **Retratos fuera de su hueco:** el lienzo no mide lo mismo que la página en pantallas densas, y se colocaban en píxeles de la página. Ahora se pasan a los del lienzo (`escala`). Mientras alguien habla se esconden las tarjetas que quedarían detrás del hueco.
- **Historia:** quien juega ya paró una vez a ayudar a un coche en una cuneta, y perdió la carrera. Era Bentor, que cada año busca así a quien escribir. Las pistas van en orden: `hilos3`, `visita`, `arena`, `caldera`, `calima` y `vuelta:gana`. Hay una charla a solas con cada jefe y tres más entre bandas: 110 escenas y unas 430 frases, antes 100 y 307.
- **Radio:** quien ya te ha dado su trozo te anima una vez por carrera cuando corres contra otra banda (`AMIGOS`).

### 0.25: una sola dificultad, guía del primer territorio y coches a tu gusto
- **Misiones de la calle:** quien te esperaba daba marcha atrás y se iba, porque el freno a fondo con el coche parado mete la marcha atrás. Por eso «Párate a su lado» no se cumplía nunca. Ahora aguanta con el freno de mano y, si lo empujas, vuelve a su sitio.
- **Dificultad única:** ya no hay Normal, Difícil y Leyenda. Los rivales se miden contigo cada décima (`apretar`): si te quedas cerca, corren pegados; si te escapas, aprietan en curva y en recta. A partir de la tercera derrota seguida aflojan un poco (`rendija`).
- **Contra un jefe a solas** corre pegado a ti y guarda los atajos para cuando va perdiendo, así que se decide al final. Polvo no hace ninguna concesión.
- **Marcas de las contrarrelojes** sacadas de una persona simulada (`scripts/persona.mjs`): antes sobraban de 14 a 43 segundos.
- **Guía del primer territorio** (`js/primeros.js`): siete pasos, con tarjeta, flecha y ruta: primera carrera, taller, tres territorios de Risco Vivo, cara a cara e hilo. Mientras dura solo se ven los sitios de esa banda y las tiendas, y nadie te quita territorios. Al rendirse Yaiza se acaba para siempre.
- **Personalizar:** en el taller de Candelaria se puede hacer todo. Hay 8 colores, 2 acabados, 8 vinilos y 6 llantas más, capós, alerones y bajos nuevos, y tres apartados que no existían: techo, escape y faros. El primer coche admite ruedas, luces y piezas aunque siga oxidado, y quitarle el óxido cuesta 500.

### 0.24: la primera noche no se puede ganar

- **Tres capas** (`js/noche.js`): Polvo quiere sacarte cada vez más metros y tiene coche para hacerlo; no se le rompe, no se le empuja y, si se queda clavado o muy atrás, vuelve a salir por detrás de ti; y si a 430 metros de la meta vas por delante, te echa de la carretera (`EMBISTE`). `resultado` solo puede ser `pierde` o `embiste`: ganar ya no está entre los finales.
- **Los seis jefes** también se escapan (`SACA`): sus metros de ventaja crecen hasta la meta.
- **Escena nueva** `prologo:embiste`, en lugar de `prologo:milagro`: te quedas a unos doscientos metros, igual que Candelaria. Ya no hay premio de 2.000 monedas.
- La dificultad elegida en Ajustes no cambia esta carrera.

### 0.23: tu personaje, mapa de la isla y otra historia

- **Editor de personaje** (`js/editor.js`, `js/aspecto.js`): antes de la primera noche se rellena una hoja con nombre, apellidos, cuerpo, cara, pelo, ropa y accesorios, con el personaje girando al lado. Se vuelve a abrir desde la pausa. Quien ya tenía partida la ve una vez al entrar. El nombre solo se guarda en el dispositivo (`op.yo`) y entra en los diálogos con `{n}` y `{a}`.
- **Personajes rehechos** (`js/persona-malla.js`): cara de una sola superficie esculpida, 13 peinados, manos, ropa por capas. Unos 35.000 triángulos, y 17.000 cuando hay más de tres en escena y no hablan. La tinta sale de la profundidad y no de una segunda malla, que dejaba rayas negras cruzando las caras.
- **Mapa** (`js/mapa-isla.js`): se abre con el minimapa, que ahora lleva rótulo, desde la pausa o con la M (el sonido pasa a la O). Empieza con la isla entera: tu posición, el destino, las tiendas y cuántos territorios tiene cada banda. Los rótulos buscan sitio alrededor antes de encogerse a un punto.
- **Historia**: una carta sin firma, «Se busca a alguien que corra y que sepa parar», une la primera noche con el final. La escribe Bentor cada año. Quien juega ya habla en las escenas (`'tu'`), con frases sin género.
- **Dificultad**, con la misma persona simulada en las 74 pruebas con rivales: gana 52 en Normal (antes 69), 30 en Difícil (antes 36) y 18 en Leyenda (antes 24). Ganar varias seguidas aprieta casi el doble (`apuro`). Los radares siguen siendo lo más duro: 2 de 12 en Difícil.
- **Polvo, la primera noche:** aprieta más cuanto más atrás se queda. 0 de 20 personas simuladas le ganan.
- **Fallos corregidos:** el coche podía quedar encajado entre dos casas sin salida ni marcha atrás (`desencajar` en `js/paseo.js`); en Leyenda los rivales iban tan pasados que en la ciudad tardaban más que en Difícil; con el móvil tumbado, el botón Firmar quedaba fuera de la pantalla.

### 0.22: una carrera para perder, personajes en 3D y rivales más duros

- **Apertura nueva** (`prologo`, `caida` y `acabarNoche` en `js/principal.js`, `js/noche.js`): cinemática con los seis jefes de pie en la carretera, llega Polvo, se hace la apuesta y se corre contra él con el Alisio. No está hecha para ganarse: 0 de 20 personas simuladas. Al perder, cada jefe te quita algo (`SE_QUEDA` en `js/conquista.js`) y empiezas de cero con el Cernícalo de Candelaria. Si alguien gana, Polvo no lo acepta y acaba igual, con 2.000 monedas de Guaci (`prologo:milagro`).
- **Toda la historia cuelga de esa noche:** al rendirse, cada jefe devuelve lo suyo (`devolver`): ruedas, dinero, motor, turbo, el Alisio y dirección.
- **Personajes en 3D** (`js/personas.js`): once, hechos por código, cada uno una sola malla con sus huesos, de 7.000 a 12.000 triángulos. Siete gestos y varias posturas. `js/careo.js` los pone de pie delante de los coches y mueve la cámara de cara en cara. En las tarjetas salen en vivo: se pintan en el lienzo, bajo un hueco transparente de la tarjeta. Los retratos planos se han retirado.
- **Tono:** diálogos y voces de radio más agresivos.
- **Dificultad:** se midió con una persona simulada que usa el turbo, en las 74 pruebas con rivales. Gana 36 en Difícil (antes 55), 69 en Normal y 24 en Leyenda. Cada banda tiene su nivel puesto a mano (`mano`), ganar varias seguidas aprieta y perder afloja (`apuro`). Los jefes y los más lanzados de cada banda cierran la puerta y meten el codo.
- **Partidas empezadas:** al abrir, se elige entre empezar de cero o seguir. La anterior queda en `calima-anterior` del almacenamiento local.
- **Fallos corregidos:** el botón atrás cerraba la app en una cinemática; la tarjeta final decía un puesto y la tabla otro, y con el móvil tumbado se cortaba; la voz del taller tapaba el dinero; la racha guardada no coincidía con la de la partida; en una curva entre muros los rivales apuraban más de lo que agarraban.

### 0.21: sin menús, la primera noche y jefes con carácter

- **No hay menús.** Tras la portada se conduce siempre. Cada opción es un sitio de la calle (`js/lugares.js`) y se entra con una maniobra: ponerse en la parrilla, arrancar en un semáforo, pasar deprisa por un radar, cruzar el coche, quemar rueda, subir la rampa del ferri… Dentro se elige con el volante (`js/mostrador.js`): girar cambia, mantener el gas acepta, el freno sale. Ajustes está en Radio Rebufo y en la pausa.
- **La historia se cuenta desde los coches** (`js/charla.js`): quien habla está en la calle con el suyo, te espera en su sitio o rueda a tu lado.
- **Primera noche** (`prologo` y `caida` en `js/principal.js`): carrera con un Alisio al máximo contra los seis jefes, con cinco lecciones sobre la marcha; una escena en la que Polvo te saca de la carretera; y vuelta a empezar con el Cernícalo de Candelaria. Nira tiene el Alisio y lo devuelve al rendirse. Las partidas empezadas no la ven, y se puede repetir.
- **Jefes** (`FIRMAS` en `js/piloto.js`, `js/jefes.js`): Yaiza vuela cuesta arriba, Doramas pesa y cierra la puerta, Tino frena tarde y empuja, Nira no falla y vive del rebufo, Ubay coge los atajos, Arminda manda en las rectas y Polvo levanta calima. Cada uno lleva su coche decorado y avisa por radio de lo que hace; Guaci cuenta por dónde ganarles.
- **Rivales:** buscan el rebufo, defienden, aprietan si te escapas (`garra` en `DUREZAS`) y gastan el turbo donde les sirve. `temple` y `brio` en `js/conquista.js` afinan a los jefes. Las cinco primeras pruebas ganadas perdonan más (`verde`), porque el coche inicial no da para otra cosa.
- **De noche:** la ciudad y casi todos los circuitos. En el ferri se puede elegir la hora. Neones en las fachadas, arcos de luz y focos en el cielo.
- **Calor:** se piden 60 Hz a la pantalla, aunque sea de 120 o 144; Android avisa de la temperatura (`calimaCalor`) y el juego baja la resolución y luego a 40 o 30 imágenes. En Baja y Media el suavizado de bordes es más barato. En Media, un 8–18 % menos por imagen que la 0.20 y un 14–32 % menos de triángulos, medido sin tarjeta gráfica.
- **Carga** (móvil simulado, 4G): portada en 1,4 s; se puede conducir a los 9 s, porque ya no hay menú que entretenga. CLS 0.

### 0.20: girar mucho más, y más con cada mejora

- **`giro` en cada coche** (`COCHES` en `js/fisica.js`): cuánto más que el agarre puede girar en manos del jugador, de 1,50 a 1,68. Pasado el agarre se pierde algo de velocidad (`ROCE_GIRO`), para que frenar siga saliendo a cuenta. Frenando se gira casi lo mismo.
- **Mejora nueva: Dirección** (`js/economia.js`), tres niveles de +5,5 %. Los neumáticos suman un 2 % por nivel. El garaje enseña la barra Giro.
- **Grados por segundo a 200 km/h:** Cernícalo de inicio, de 17 a 26; mejorado al máximo, 34; Alisio al máximo, 41 (antes 20).
- **Rivales** (`BREGA` en `js/carrera.js`): no usan `giro`, pero llevan más goma, más freno y un 6,5 % más de ritmo; por vuelta tardan un 4–9 % menos y no chocan más. Con piloto automático en el puesto del jugador, como en las pruebas, no se les aplica.
- **Medallas y puertas** un 5 % más exigentes (`scripts/marcas.mjs`, `HOLGURA`).
- **Medido con la persona simulada**, sin usar turbo, en Difícil: en «flores.1» con el Cernícalo de serie pasa de sexto (+19 s) a tercero (+6 s); en «mirador.2», de sexto (+22 s) a cuarto (+4,5 s). Contra Polvo, igual de reñido que antes.

### 0.19: conducción más directa

- **Respuesta:** del dedo a girar al 90 %, de 150–375 ms a 75–125 ms; en enderezarse al soltar, de 260–375 a unos 100. Había tres filtros seguidos (volante, exponente a gran velocidad y guiñada) y cada uno sumaba (`avanzarCoche` en `js/fisica.js`).
- **Joystick casi lineal** (`ejeAnalogico`): con medio recorrido giraba un 23–29 %, ahora un 37–40 %; con un cuarto, de un 4–7 a un 12–15 %.
- **Derrape que no terminaba:** con el volante suelto se seguía pidiendo un ángulo de .2 rad y solo se salía por debajo de .09, así que el coche se quedaba cruzado y girando solo. Ahora el ángulo lo da entero el volante.
- **Dedos** (`js/entrada.js`): el quinto de arriba de la pantalla no servía de joystick; un segundo pulgar en espera no lo heredaba; al volver de una pausa se perdían los dedos apoyados; al pasarse del círculo había un 20 % de holgura para deshacer el giro.
- **Cámara:** llega 133 ms después del coche, antes 167–183, sin más temblor.
- **Medido con una persona simulada** (180 ms de reflejos, pulso tembloroso, 30 fps), dos vueltas en isla, cristal, flores y niebla: de 144 toques con los muros a 11, y entre 3 y 13 s menos por vuelta. Alargar el tiempo de freno que pide el derrape (.35 a .5 s) empeoraba: 31 toques.
- Los rivales (`firme`) conducen igual que antes.

### 0.18: menú inmediato, fuego, polvo y árboles que caen
- **Árboles de orilla** (`js/orilla.js`) en los seis circuitos sueltos: van a 1,5–2 m del borde y un golpe de más de 5,5 m/s contra el talud a su altura los tumba hacia la pista. La lista es pura (sin gráficos) y la comparten la partida y el dibujo; el dibujo solo marca `fuera` los que coinciden con una casa. Las bombonas también los tumban.
- **Las piezas caídas ya no quedan metidas unas en otras** (`apartar` en `js/destruccion.js`, cajas orientadas y ejes separadores). Tras caer tres andamios: de 168 parejas solapadas a 0; tres pilas de troncos, de 96 a 4.
- **Jolt Physics: probado y descartado.** Está en la rama `prueba-jolt`, con las medidas en `PRUEBA-JOLT.md`: apila bien, pero suma 0,9 MB, casi siempre cuesta entre 4 y 40 veces más por paso y da tirones de hasta 27 ms.
- **Asfalto, hierba y roca con más dibujo** (`js/dibujo.js`): chinitas, grietas selladas, matojos y vetas, con el mismo color medio y sin descargar nada.
- **Material Maker: descartado sin poder probarlo.** Desde el entorno de trabajo no se pudo bajar, su web no dice bajo qué licencia queda lo que exporta y sus PNG sumarían peso; aquí las texturas se pintan al arrancar.
- **Fuego de tebeo** (`llama` en `js/efectos.js`): lenguas en la misma tanda de dibujo que las bolitas. Arde un rato donde revienta una bombona y en el motor de un coche roto.
- **Polvo:** corona a ras de suelo en las explosiones, polvo y hojas donde cae un árbol y terrones al derrapar en tierra. El humo de las ruedas no ha cambiado.

- **El menú sale en cuanto está el mapa** y la isla se levanta por detrás (`levantar` en `js/principal.js`), a trocitos de 12 ms (`js/ceder.js`). Lo que necesita el mundo entero espera en `esperarMundo` con la barra de carga. La carrera rápida enseña el coche, así que sigue esperando.
- **No se dibuja el 3D mientras el mapa o la historia lo tapan** (`tapado`).
- **Cálculo más corto, mismo resultado:** los 42 circuitos salen idénticos bit a bit. `localizar` se salta los puntos que no pueden ganar, `bosquejo` ya no levanta enteros los circuitos sueltos y `Luces.hornear` solo mira las lámparas que alcanzan cada casilla.
- **Medido** en un móvil simulado con 4G, desde cero hasta el menú: de 16,6 a 2,8 s; con el procesador cuatro veces más lento, de 47 a 5,5 s. LCP 2,8 s (ahora es el mapa; antes salía pasados los 16 s) y CLS 0,013.

### 0.17.1: coches comprimidos
- **Los ocho coches pasan de 12,5 a 4,9 MB** con meshoptimizer, sin pérdida: los mismos triángulos, con la misma posición, normal y oclusión. También van en mejor orden para la gráfica.
- **Descompresor:** WebAssembly y, si la página lo bloquea, JavaScript puro. Se descarga con el primer coche, no antes del título.
- La matrícula (`placa0`) no se reordena: sus coordenadas de textura dependen del orden de sus vértices.
- Es la fase 1 de cinco. Siguen: acortar la espera hasta el menú; mejor fuego y polvo, y árboles que caen en los seis circuitos sueltos; probar Jolt en una rama solo para los objetos que se rompen; probar Material Maker con dos o tres texturas. Descartados: Terrain3D, Voxel Tools, The Forge, ozz-animation y FastNoise2 (no son para web) y, por ahora, Effekseer y Recast.

### 0.17: más físicas y objetos que se rompen
- **Se parten de verdad** (`js/roturas.js`): cajas, tablones, bancos, maceteros, sandías, lunas y vallas se deshacen en astillas, cascotes, cristales, papeles y hojas. Los restos salen de una reserva fija que se reutiliza, así que la cuenta no crece.
- **Reacción en cadena:** lo que sale despedido tira lo que encuentra: motos en fila, bolardos, cubos o la farola que derriba un coche aparcado.
- **Bombonas:** revientan una décima después del golpe, prenden a las vecinas y apartan piezas y coches. Si estallan varias juntas, solo la primera lanza al coche.
- **Árboles de la ciudad y de las afueras:** caen a partir de unos 32 km/h y vuelven a su sitio en la carrera siguiente. En los seis circuitos sueltos siguen siendo decorado.
- **Objetos nuevos:** motos, cubos, bancos, bocas de riego (el chorro dura 15 s), bolardos, carteles, sandías, bombonas, marquesinas, kioscos, vallas publicitarias y torres de bidones. Se reparten con su propia serie de azar para no mover los de antes.
- **Paredes:** un golpe fuerte deja una grieta y suelta cascotes o cristales. **Coche:** pierde chapa y tapacubos.
- **Racha:** cada cuatro cosas seguidas dan un poco de turbo.

### 0.16: un solo aspecto, menús de tebeo y viñetas
- **Solo el aspecto dibujado.** El realista se ha quitado entero, a petición del jugador: fuera `js/estilo.js`, las fotografías, las capas de detalle, las copias ASTC y los árboles escaneados. `recursos/` baja de unos 100 MB a 24.
- **Dibujo:** tinta más limpia y más gruesa cerca, reflejos de tebeo en la chapa, asfalto menos sucio, árboles nuevos, estelas de los pilotos con el turbo y humo del volcán por bolas.
- **Humo:** solo sale al derrapar, con el freno de mano y un instante al arrancar. Rodando recto no sale nada. Son bolas opacas de dos tonos que encogen (`js/efectos.js`).
- **Menús:** papel, tinta y trama de puntos. La carrera rápida va en tres pasos: circuito, coche y modo. El coche ya no queda detrás del panel.
- **Historia** (`js/vinetas.js`): trece viñetas, nueve capítulos con portada, la página «Qué pasó aquella noche», que se completa con cada trozo de hilo, y ocho charlas nuevas en el taller.

### 0.15: música, voces, La Caldera y el rival final
- **Música** (`js/musica.js`, `js/temas.js`): once temas propios escritos nota a nota y tocados en directo por un secuenciador, con 51 instrumentos sintetizados (`scripts/recursos/musica.py`, 3,8 MB), entre ellos timple, chácaras y tambor. Hay uno para el taller, otro para pasear, uno por banda, el del hilo, el de La Caldera y el de Polvo. Suben de intensidad en tres escalones: al ir primero, en el tramo final o con el hilo casi decidido. En pausa suena apagada y en los diálogos solo queda el fondo.
- **Pruebas** (`js/conquista.js`, `js/carrera.js`): entran el tropel (ocho coches) y la caza (alcanza al que huye). Sale la bajada de derrape, a petición del jugador. Derrapar sigue recargando el turbo.
- **Jefes:** con los tres territorios de una banda, su jefe te recibe en dos partes: cara a cara y, si ganas, el hilo.
- **La Caldera:** la zona final, cerrada hasta que se rinden las seis bandas. Los seis jefes vuelven, cada uno con un formato distinto. Después espera Polvo en la Vuelta de Calima: dos vueltas a solas, con calima y sin que afloje al sacar ventaja.
- **Historia** (`js/escenas.js`, `js/radio.js`): unas cincuenta escenas más, una por territorio y varias por jefe, y voces durante la carrera: hablan los jefes y Guaci, y en la final se sigue un guion. Se quitan en Ajustes.
- **Sin ayudas de serie:** freno, dirección y flechas del suelo empiezan apagados. A las partidas anteriores se les quitan una vez (`sinAyudas`) y cada cual las enciende en Ajustes.
- **Calima:** tiempo nuevo, con polvo en el aire (`js/ambientes.js`, `js/lluvia.js`).

### 0.14: un solo mapa, setenta y dos pruebas y formatos nuevos
- **Mapa** (`js/mapa-isla.js`, `js/territorios.js`, `recursos/mapa.webp`): ciudad y campo van en una sola lámina ilustrada que se acerca, se aleja y se arrastra. Los 18 territorios cubren la isla entera y los de la ciudad llegan hasta el campo. Lámina y contornos salen de `node scripts/recursos/mapa.mjs`, a partir del mismo callejero que se conduce.
- **Territorios** (`js/conquista.js`): cada uno tiene cuatro pruebas de al menos tres modos, y cae al ganar tres. Sustituye a la influencia de 0 a 100. Las partidas antiguas se convierten solas: lo que era tuyo sigue siéndolo.
- **Formatos** (`js/formatos.js`): travesía (de un punto a otro), radares (suma la velocidad al pasar) y puertas (contra el reloj). Se añaden a carrera, bajada, último fuera, contrarreloj e hilo. `js/arcos.js` dibuja los arcos.
- **Circuitos** (`js/rutas.js`): trece rutas nuevas, nueve de ellas mezclan ciudad y campo. Todas las rutas se corren también al revés, con `_r` detrás del nombre.
- **Dibujo:** hora distinta según la prueba, árboles pintados (`js/arbolado.js`), humo y estallidos de tebeo, y líneas de velocidad. El asfalto ya no se tiñe de azul.
- **Isla abierta:** cada prueba está donde se sale, y la calle conserva la hora de la última carrera.

### 0.13: aspecto dibujado, farolas que caen, historia y escuela
- **Farolas y más cosas que se mueven** (`js/postes.js`, `js/destruccion.js`): las farolas caen al golpearlas y su luz se apaga, también la que dejan en el suelo. Los coches aparcados se empujan y les salta la alarma. En la ciudad abierta hay papeleras, señales, buzones y maceteros.
- **Aspecto dibujado** (`js/estilo.js`, `js/dibujo.js`): colores planos, luz en dos escalones, contorno de tinta y cielos pintados. Es el de serie. En Ajustes, «Aspecto» permite volver al realista, que no ha cambiado; al elegirlo el juego se recarga con la partida guardada.
- **Historia** (`js/historia.js`, `js/relato.js`, `js/retratos.js`): hace veinticinco años la Vuelta de Calima se cortó en una noche de polvo y su hilo de meta quedó en seis trozos, uno por banda. Cada jefe entrega el suyo al perder el duelo, con un recuerdo de aquella noche. Las bandas se ganan en cualquier orden. Con los seis se corre la Vuelta, que es el final. Hay ocho personajes y cada escena se puede saltar y volver a ver en la pestaña Historia.
- **La escuela de Candelaria** (`js/escuela.js`): nueve lecciones que se superan conduciendo: acelerar, girar, frenar, derrapar, turbo, compañero, rebufo, atajos y romper cosas. Paga 400 la primera vez. Aparte, la primera vez que sale cada modo, Guaci lo explica en una frase.

### 0.12: la isla entera, turbo que se agota y coches que se rompen
- **Turbo** (`js/turbo.js`): el depósito dura unos 3,3 s a fondo y tarda cerca de un minuto en llenarse solo. Vacío del todo, hay que soltar el botón y esperar a que tenga un 30 %. Derrapar, coger rebufo y romper cosas lo adelantan.
- **Golpes** (`js/danos.js`): la chapa se hunde donde toca, hasta en ocho sitios, y el marcador enseña las cuatro partes del coche. Muchos golpes lo rompen: humea, se para unos 3 s y vuelve a la pista. Un solo golpe nunca rompe un coche sano. En Ajustes se puede dejar en «Solo se abolla».
- **Isla** (`js/afueras.js`, `js/monte.js`): la tierra por la que se conduce pasa de 1,5 a 13 km², y a los 30 km de calles se suman 26 km de carretera y 5 de pistas. Hay autopista con viaducto, La Cumbre y sus horquillas, el Pinar, la Costa del Viento, los acantilados, Las Coladas con el volcán, el aeródromo y Playa Larga. Por el campo se puede conducir, más despacio.
- **Diez circuitos nuevos** fuera de la ciudad, con dos o tres atajos cada uno, y dos bandas más: Brezo, en la montaña, y Kilómetro Cero, en la autopista. La conquista pasa a 18 zonas, y el mapa tiene vista de ciudad y de isla.
- **Memoria y fluidez:** las mallas sueltan sus listas al terminar, y la tierra se pinta después de lo que la tapa.

### 0.11: Rebufo. Conducción más viva, sonido nuevo y más fluidez
- **Nombre e icono:** el juego pasa a llamarse Rebufo, la estela que se coge a otro coche y que aquí ya empujaba. Calima queda como nombre de la isla. El icono es el Guirre GT. No cambian el identificador de la aplicación ni la clave de guardado, para conservar las partidas.
- **Conducción:** el volante responde antes sin perder el filtro del temblor. A 230 km/h llega al 90 % del giro en 0,22 s en vez de 0,35. Un coche clavado de morro contra un muro da marcha atrás y sale solo. La cámara sigue con un muelle amortiguado y se asoma a la curva.
- **Ayudas nuevas** (`js/ayudas.js`, `js/guia.js`): ayuda para frenar No, Suave o Completa, y flechas en el suelo que pasan de verde a rojo. En táctil vienen puestas Suave y las flechas.
- **Fluidez:** todo se dibuja una vez al cargar, así que no se crean programas ni texturas en plena carrera (`calentar` en `js/escena.js`). El paso de tiempo se ajusta al refresco de la pantalla (`crearCompas` en `js/ritmo.js`). El filtrado anisótropo depende de la calidad (`js/filtro.js`).
- **Sonido** (`js/sonido.js`, `scripts/recursos/sonidos.py`): cada coche tiene ocho bucles de motor, cuatro regímenes con y sin gas. Hay turbo, descarga, petardeos, cambio de marcha, tres clases de choque según la fuerza, roturas por material, goma, grava y roce contra el muro.
- **Ciudad:** escaparates con ocho clases de tienda, toldos, aparatos de aire y jardineras. Los neones ya no tiñen las fachadas de colores planos.

### 0.10: circuitos cerrados, conducción suave y menos trabajo para el móvil
- **Circuito cerrado en carrera** (`js/cierre.js`): barreras bajas con una línea de luz tapan los huecos entre casas por los que se podía cortar en línea recta. Solo se ponen al empezar una prueba; al pasear, la ciudad sigue abierta. Si un coche acaba fuera de la ruta, vuelve a la pista.
- **Atajos entre edificios:** dos o tres en cada ruta de la ciudad, 38 en total, con un arco ámbar en la entrada. Trece llevan rampa y salto, y tienen las flechas rojas. Los rivales también los toman.
- **Conducción** (`js/fisica.js`): la dirección tarda más en girar cuanto más rápido se va y el joystick es progresivo cerca del centro. Frenar en curva ya no cruza el coche: el derrape se pide con el volante a fondo y el freno mantenido. Los roces con el muro enderezan sin latigazo y la cámara vibra menos.
- **Fluidez:** texturas ASTC para móvil, asfalto y suelo con menos lecturas por píxel, mallas sencillas antes, reflejos y resplandor a menor resolución en Media y Baja.
- **Imagen:** vuelve el cielo de la ciudad, laderas con luces al fondo, losas y humedad en las aceras y más nitidez en movimiento.

### 0.9: ciudad abierta, economía e imagen nueva
- **Ciudad abierta:** un callejero de calles, cruces y manzanas (`js/callejero.js`) que se levanta una vez (`js/urbe.js`) y sirve para trece rutas nuevas (`js/rutas.js`) y para conducir libremente entre carreras (`js/paseo.js`), con tráfico, guiado en el minimapa y un punto de luz en cada prueba. La conquista se corre ahora en estas calles.
- **Economía** (`js/economia.js`): se empieza con 600 monedas y un Cernícalo 16 viejo y oxidado. Las carreras pagan, y con eso se compran coches, mejoras de motor, turbo, frenos y neumáticos, y piezas. Las partidas de antes conservan sus coches y lo que llevaban puesto, y reciben dinero por cada zona.
- **Todo deportivos:** Cernícalo 16 y Tabaiba (ahora Tabaiba GT4) tienen carrocería nueva. Los ocho van ordenados de peor a mejor.
- **Más difícil:** rivales más rápidos, distintos en cada banda, y ajuste Normal, Difícil o Leyenda.
- **Más curvas y sin vallas:** los seis circuitos primeros ganan eses en las rectas; quitamiedos y cercas pasan a bordillos y taludes bajos. El puente conserva su pretil.
- **Imagen** (`js/posproceso.js`, `js/materiales.js`):
  - Acumulación temporal: la escena se dibuja al 77 % (Alta) u 80 % (Media) de lado, con un temblor de menos de un píxel, y se reconstruye a tamaño completo sumando fotogramas. Sustituye al suavizado por muestras.
  - Velocidad por píxel: los coches llevan su propia caja con su movimiento, así el desenfoque y la acumulación los siguen a ellos y no al suelo.
  - Sombra de contacto hacia la luz que manda: el sol de día y la farola más cercana de noche.
  - Perspectiva aérea (el azul se dispersa antes que el rojo), exposición que se adapta, resplandor sin umbral que no añade energía y brillos que se ensanchan cuando el relieve es más fino que un píxel.
  - Ya estaban y se mantienen: cielos HDRI que iluminan y se reflejan, materiales físicos con relieve y rugosidad, reflejos en pantalla, rayos de sol y curva ACES.

### 0.8: fusión con la rama `work`
La rama `work` (`5e65fdc`), hecha con ChatGPT, partía de la 0.6 y no tenía el garaje ni la mejora de fluidez. Esta versión junta las dos sin quitar nada.
- **De `work`:** física con masas, agarre por eje, suspensión y choques según el tamaño; charcos que restan agarre (`js/firme.js`); cuatro capas de detalle a 2K; grietas, rejillas, ondas de lluvia, gotas en la chapa, neumáticos con relieve, discos perforados, faros de dos haces, palmeras y puente de salida con semáforo.
- **De la 0.7:** garaje, puesta a punto, mallas unidas y resolución que se adapta.
- **Al unirlas:** los materiales nuevos se pasan a la malla unida, el acabado elegido decide cuánto se notan las escamas, y volver a la pista conserva la puesta a punto.
- **Rendimiento:** el detalle fino solo se calcula donde se aprecia. Sin ese ajuste, la mezcla tardaba un 60 % más que la 0.7 en la ciudad.

### 0.7: garaje y fluidez (`6b3f730`)
- **Garaje:** 24 colores, 6 acabados, 12 vinilos, 9 llantas, luz bajo el chasis, lunas, capó, alerón, bajos, altura, caída de las ruedas, matrícula y puesta a punto. Cada coche guarda su estilo en el dispositivo.
- **Puesta a punto:** cambio, tacto y turbo. Lo que se gana por un lado se pierde por el otro, y una prueba vigila que ningún extremo cambie el tiempo de carrera más de un 6 %.
- **Fluidez:** la resolución baja lo justo para llegar a las imágenes por segundo elegidas y se recupera cuando sobra. El nivel de calidad solo cambia si el jugador no lo ha elegido a mano.
- **Ajustes nuevos:** 30, 60 o sin tope, y contador de FPS.

### 0.6: conquista de la isla (`a91b515`)
- **Conquista:** cuatro bandas (Los Alisios, Bajamar, Risco Vivo y Picón) y doce zonas. Con 100 de influencia la zona es tuya, las bandas intentan recuperarla y, con las tres de una banda, su jefe acepta el duelo.
- **Compañero** que ayuda en carrera, y modos nuevos: último fuera, contrarreloj e hilo.
- **Barrios de noche:** Las Torres, Los Riscos y La Dársena, que rehace el antiguo Puerto de noche.
- **Imagen:** reflejos en suelo mojado, sombra de contacto, rayos de sol y calidad Máxima.
- **Minimapa redondo** que gira con el coche.

### 0.5: atajos y destrozos (`86f56ed`)
- Las ocho carrocerías pasan a ser de diseño propio, con vinilos, llantas y luz bajo el chasis.
- Diez atajos, que también toman los rivales. Con los barrios de la 0.6 son dieciséis.
- Objetos que saltan al golpearlos y estructuras que caen a la pista.

### 0.4: salida ordenada (`bbc9e9b`)
- Los rivales esperan rectos y arrancan por su carril.
- Cuatro carrocerías nuevas y menú con los ocho coches a la vista.

### 0.3: más circuitos y coches (`b968972`)
- Cuatro circuitos y ocho coches. Árboles y rocas a partir de modelos escaneados.
- Joystick y botones corregidos; ajustes de dirección y de ayuda en las curvas.

### 0.2: aplicación móvil (`b0a7967`)
- Mandos táctiles, luz de día, materiales fotográficos y aplicación de Android.

### 0.1: base del juego (`1a234d0` a `e383bc6`)
- Física con derrape, primer circuito, rivales, reglas de carrera, sonido y marcador.

## Contenido actual

| Circuito | Ambiente | Longitud | Vueltas | Atajos | Estructuras que caen |
| --- | --- | --- | --- | --- | --- |
| Vuelta a la isla | Tarde | 5,5 km | 2 | 3 | 3 |
| Mar de lava | Ocaso | 4,9 km | 2 | 2 | 2 |
| Laurisilva | Bruma | 4,2 km | 2 | 2 | 2 |
| La Dársena | Noche | 4,3 km | 3 | 3 | 3 |
| Las Torres | Lluvia | 3,0 km | 3 | 3 | 3 |
| Los Riscos | Noche | 3,2 km | 2 | 3 | 3 |

Fuera de la ciudad y por carretera abierta:

| Circuito | Zona | Longitud | Vueltas | Atajos |
| --- | --- | --- | --- | --- |
| Nudo Norte | Autopista y ciudad | 3,2 km | 2 | 2 |
| La Circunvalación | Autopista | 6,7 km | 1 | 2 |
| Playa Larga | Sur | 2,9 km | 2 | 2 |
| Subida a La Cumbre | Montaña | 5,3 km | 1 | 2 |
| El Pinar | Montaña | 5,3 km | 1 | 3 |
| Acantilados del Norte | Costa norte | 6,3 km | 1 | 3 |
| Costa del Viento | Costa oeste | 5,2 km | 1 | 2 |
| Las Coladas | Volcán | 5,1 km | 1 | 3 |
| El Aeródromo | Aeródromo | 4,1 km | 1 | 2 |
| Vuelta a Calima | Toda la isla | 13,3 km | 1 | 3 |

Además, trece rutas por la ciudad abierta: Paseo de Cristal, Plaza Obsidiana, Línea Alta, Muelle Viejo, Las Naves, La Bocana, Cuesta de las Flores, Mirador Alto, Las Escaleras, Colada Negra, Cono Norte, El Jable y La Ciudad Entera. Y desde la 0.14, otras trece: Los Tejados, El Faro, Los Rascacielos y La Fragua, en la ciudad, y nueve que la unen con el resto de la isla. En la conquista, todas se corren en los dos sentidos.

- **Coches:** Guirre GT, Perenquén RS, Malpaís V8, Cernícalo 16, Tabaiba GT4, Alisio LM, Jameo Spyder y Mencey GT.
- **Modos:** carrera, travesía, tropel, caza, radares, puertas, último fuera, contrarreloj, hilo y libre.

## Decisiones

- **Un solo aspecto, el realista.** No se añaden dibujos de tebeo ni contornos de tinta.
- **Al empezar solo viene puesta la guía del suelo**, y quien no la quiera la quita. Las demás ayudas nacen apagadas y se encienden en Ajustes.
- **La música se escribe, no se graba.** Así pesa poco, cambia con la carrera y no necesita recursos ajenos.
- **Sin proceso de build.** El navegador carga los módulos tal cual y la aplicación de Android lleva dentro los mismos archivos.
- **Lógica separada del dibujo.** Física, carrera, conquista, garaje y ritmo se prueban con Node, sin gráficos.
- **Los rivales conducen con las reglas del jugador:** mismos mandos y misma física.
- **Lo guardado se revisa siempre al leerlo.** Un dato roto vuelve a su valor de serie.
- **Las piezas del garaje se adaptan a cada coche** midiendo su chapa, así una sola pieza sirve para los ocho.

## Fallos resueltos que conviene recordar

| Qué se veía | Causa | Versión |
| --- | --- | --- |
| El coche giraba solo al apoyar el pulgar | El centro del joystick no era el punto de apoyo | 0.3 |
| Los rivales aparecían en otro sitio al salir | El juego los daba por atascados y los recolocaba | 0.4 |
| Minimapa deformado | La regla general de `canvas` en el CSS: todo lienzo nuevo debe fijar su posición y su tamaño | 0.6 |
| Rayas oscuras en el asfalto | La sombra de contacto leía la profundidad en la frontera entre dos píxeles | 0.7 |
| Moteado en los reflejos de la chapa | Ventanas reflejadas más pequeñas que un píxel; ahora se funden en su brillo medio | 0.7 |
| Asfalto sin dibujar al rizar los circuitos | Una marca con decimales llegaba al material como `904.7.`: los números que se escriben en un sombreador, siempre con `toFixed` | 0.9 |
| Coche que se cruza solo al frenar en curva | El derrape saltaba con cualquier frenada y medio giro. Se vio con un piloto que imita un pulgar: retraso de 0,15 s y temblor | 0.10 |
| Se podía salir del circuito cerrado | Rendijas en las esquinas de los atajos. Una búsqueda que lanza el coche contra cada borde encontró unas ochenta; un ejemplo quedó como prueba | 0.10 |
| Tirones la primera vez que aparecía algo | Los programas y texturas se creaban al verse por primera vez: 118 veces en una carrera de la ciudad | 0.11 |
| Ventanas punteadas | La semilla de cada fachada se redondeaba distinto en cada píxel. Ahora se lee como un entero | 0.11 |
| La frenada automática cruzaba el coche | Frenar girando a fondo es la orden de derrape. Las ayudas avisan con `asistido` | 0.11 |
| Más de 700 MB de memoria | Cada `Malla` conservaba sus listas de JavaScript después de crear la geometría. `geometria()` las suelta, así que solo se puede llamar una vez | 0.12 |
| El campo iba más lento que la ciudad | La tierra se pintaba bajo la carretera y los coches. Ahora va con `renderOrder` 2, después de lo que la tapa | 0.12 |
| Tirón al entrar en la ciudad | Los coches aparcados estrenaban color por copia en plena carrera, y eso cambia el programa. El color existe desde la carga | 0.12 |
| Se caía uno del viaducto a gran velocidad | La barandilla era más fina que lo que avanza el coche en un paso. Es maciza hacia fuera | 0.12 |
| Atajos que hacían perder tiempo | En una recta rápida, cortar no compensa el giro. Los atajos van donde el circuito obliga a frenar | 0.12 |
| Cielo negro en la ciudad | Faltaba añadir el cielo a la escena de la ciudad abierta | 0.10 |
| Coches aparcados sin ruedas | Los triángulos de la rueda sencilla estaban al revés y solo se veían desde dentro | 0.9 |
| Las farolas no se podían romper | La altura se comparaba con el centro de la pieza, que en una farola queda por encima del coche. Ahora se mira su base | 0.13 |
| Un mueble nuevo cambiaba las carreras de siempre | El reparto de objetos comparte la serie de números al azar. Los muebles nuevos solo salen en la ciudad abierta | 0.13 |
| En la caza la presa se escapaba siempre por unos metros | Aceleraba justo al tenerla cerca. Ahora solo espera un poco si se aleja mucho | 0.15 |
| Humo por todas partes al salir y al correr | Cada rueda soltaba humo según el deslizamiento, que nunca es cero. Ahora hay un umbral de derrape de verdad | 0.16 |
| El paso de los destrozos tardaba el doble y los aparcados se trataban como objetos sueltos | Un comentario `//` en mitad de una línea larga se comió la comprobación de distancia que iba detrás. En líneas largas, `/* */` | 0.17 |

## Rendimiento

La 0.48 frente a la 0.47, en Media y con gráfica simulada: 382 a 391 ms por imagen en Cuesta de las Flores y 431 a 463 en Las Torres. Lo que cuesta es leer las texturas por capas; quitándolas, la diferencia es del 1 %.
La 0.47 frente a la 0.45, en Media, a la resolución de un móvil y con gráfica simulada: 422 a 366 ms por imagen en parrilla; con calor 1, 2, 3 y 4, 309, 231, 215 y 180 ms.
La 0.46 frente a la 0.45, en Media, sin tarjeta gráfica y con imágenes alternas: igual en cinco sitios de la isla (±1 %) y en parrilla con seis coches (190 y 192 ms en Paseo de Cristal, 210 y 208 en la costa).
La 0.45 frente a la 0.44: el tirón más largo al recorrer la misma calle pasa de 133 a 23 ms de cálculo, y no se compila ningún sombreador en marcha. Cada imagen cuesta lo mismo en ciudad y un 4-7 % más cuesta arriba en el campo, porque se ve más carretera.
La 0.44 frente a la 0.43, en Media y con gráfica simulada: 436 a 374 ms por imagen en la calle, un 9 % menos en carrera de noche y un 8 % menos de día. Preparar las órdenes de dibujo pasa de 2,96 a 2,67 ms.
La 0.42 frente a la 0.41, en Media, por la calle: el mismo tiempo de dibujo dentro del ruido (163 y 172 ms sin gráfica) y 0,05 ms más de reglas; con una patrulla detrás, 161 ms y 0,16 ms más.

La 0.41 frente a la 0.40, en Media, en la ciudad (muelle): el mismo dibujo (297 229 triángulos) y −4 % de tiempo, dentro del ruido.

La 0.40 frente a la 0.39, en Media, sin tarjeta gráfica y con imágenes alternas: igual en la ciudad (muelle, 0,0 %), entre +4 y +4,5 % en el pinar y entre +7 y +8 % en la costa. La pradera gasta de media 0,16 ms de procesador por imagen a 30 m/s o más y sube unos 9 KB.

La 0.39 frente a la 0.38, en Media, sin tarjeta gráfica y con imágenes alternas: −0,1 % en Paseo de Cristal.

La 0.38 frente a la 0.37, en Media, sin tarjeta gráfica y con imágenes alternas: +0,2 % en Paseo de Cristal y +4,3 % en Cuesta de las Flores.

La 0.36 realista frente a la 0.35, en Media, sin tarjeta gráfica y con imágenes alternas: un 3 % menos por imagen en Paseo de Cristal y un 4 % menos en Ronda del Faro. Son circuitos distintos con el mismo nombre, así que es orientativo.

La 0.35 realista frente a la 0.34, en Media, sin tarjeta gráfica y con 32 imágenes alternas: sin diferencia medible (+0,4 % en Paseo de Cristal y −0,4 % en Cuesta de las Flores).

La 0.34 realista frente a la 0.33, en Media, sin tarjeta gráfica y con 32 imágenes alternas: un 1,9 % más en Pinar, un 2,2 % en la avenida de la isla, un 3,2 % en su monte y un 1,6 % en Paseo de Cristal.

La 0.33 realista frente a la 0.32, en Media, sin tarjeta gráfica, en Paseo de Cristal con seis coches y 44 imágenes alternas: un 6 % más por imagen, casi todo de la oclusión y la sombra de contacto. Los ocho coches pesan 5,4 MB, 0,3 más.

La 0.32 realista frente a la 0.31, en Media, sin tarjeta gráfica, en Paseo de Cristal con seis coches a la vista y 60 imágenes alternas: entre un 2 y un 3 % menos por imagen, casi en el ruido. Los triángulos son los mismos y los ocho coches pesan 4,9 MB, 39 KB más.

La 0.31 realista frente a la 0.30, en Media, sin tarjeta gráfica y con imágenes alternas: entre un 9 y un 15 % menos por imagen en carrera por la ciudad (Paseo de Cristal, Cuesta de las Flores y Muelle Viejo), un 3 % menos en la calle abierta y lo mismo en el monte. En Paseo de Cristal, las llamadas de dibujo de lo opaco pasan de 341 a 133 y los triángulos de 392.000 a 226.000. Calcular qué está tapado cuesta de 0,4 a 0,7 ms de procesador cada vez que se mira, y ahorra algo más en llamadas.

La 0.30 realista frente a la 0.29, en Media y sin tarjeta gráfica, dos tandas en dos puntos: entre un 1 % menos y un 6 % más, sin repetirse; dentro del ruido. El paso de física cuesta lo mismo de media (0,33 ms por 0,32) y el peor medido fue de 0,7 ms.

La 0.29 realista frente a la 0.28, sin tarjeta gráfica y con imágenes alternas en dos puntos, en Media y en Baja: entre un 5 y un 16 % menos en esa tanda. Lo prudente es decir que no cuesta más.

La 0.28 realista frente a la 0.27, sin tarjeta gráfica y con imágenes alternas: dibujar cuesta entre un 30 y un 75 % más en Media y entre un 20 y un 50 % más en Baja, según el sitio y la tanda. Los recursos pasan de 17 a unos 110 MB.

La 0.27 frente a la 0.26, en Media, con imágenes alternas en cuatro puntos y dos tandas: dibujar cuesta de media un 7 % menos, pero cada medida va de −21 % a +5 %, así que es orientativo. Lo firme es lo que se cuenta: 140 → 4 KB subidos por imagen y 142 → 120 KB de memoria desechada.

Un fotograma en calidad Alta, medido en el mismo punto con la 0.6 y la 0.7. Las cifras salen de un ordenador sin tarjeta gráfica: sirven para comparar versiones, no para saber los FPS de un móvil.

| Punto | Órdenes de dibujo | Triángulos | Tiempo |
| --- | --- | --- | --- |
| Las Torres | 275 → 136 | 814 000 → 324 000 | −28 % |
| Vuelta a la isla, pinar | 164 → 117 | 475 000 → 378 000 | −10 % |

La 0.8 tarda más por fotograma que la 0.7 a cambio del detalle nuevo: un 26 % en Las Torres y un 17 % en el pinar, con los coches colocados en el mismo sitio y también en Alta. La resolución automática lo compensa si el equipo no llega.

La 0.9 dibuja menos píxeles y reconstruye el resto: con la misma medida, un fotograma cuesta un 39 % menos que en la 0.8 en el pinar y un 42 % menos en Las Torres, y la ciudad abierta queda por debajo de las dos.

La 0.10 frente a la 0.9, en los mismos puntos:

| Punto | Calidad | Tiempo |
| --- | --- | --- |
| Paseo de Cristal | Media | −20 % |
| Vuelta a la isla, pinar | Media | −7 % |
| Paseo de Cristal | Alta | −10 % |

En Media se dibuja algo más de una cuarta parte menos de triángulos. Las texturas de la ciudad ocupan 35 MB de memoria gráfica en vez de 289 si el equipo admite ASTC, como casi todos los móviles actuales. Lo que eso gana en un móvil no se puede leer en la tabla, medida sin tarjeta gráfica.

La 0.11 frente a la 0.10, en Media y en los mismos puntos: −15 % en Paseo de Cristal, aun con más detalle, y −23 % en el pinar. Casi todo viene del filtrado: el asfalto leía sus fotografías con anisotropía 8 y en Media basta con 2.

El aspecto dibujado frente al realista, por imagen y sin tarjeta gráfica: en Media, 165 ms frente a 327 en Paseo de Cristal y 192 frente a 331 en Subida a La Cumbre. En Alta, 207 frente a 323 en Paseo de Cristal.

La 0.12 frente a la 0.11, en Media: −3 % en Paseo de Cristal y −7 % en Vuelta a la isla, con el mundo mucho mayor. Los puntos medidos en las zonas nuevas cuestan entre un 25 % menos y un 2 % más que Paseo de Cristal. La memoria de JavaScript al llegar al menú baja de 597 a 286 MB.

La 0.14 frente a la 0.13, en Media y con el aspecto dibujado: −6 % en Paseo de Cristal y −18 % en Vuelta a la isla.

La 0.15 frente a la 0.14, en Media: igual, dentro del error de medida (−2 % en Las Torres y −1 % en Vuelta a la isla). La música ocupa entre un 2 y un 5 % de un núcleo en el hilo de audio y menos del 0,5 % en el principal.

La 0.16 frente a la 0.15, por imagen: igual en Media en Paseo de Cristal y −11 % en Vuelta a la isla; en Alta, entre un 6 y un 10 % más en Paseo de Cristal y −5 % en Vuelta a la isla.

La 0.17 frente a la 0.16, por imagen: en Media, 337 → 348 ms en Paseo de Cristal y 241 → 224 ms en Vuelta a la isla; en Alta, 400 → 403 ms en Paseo de Cristal. Son diferencias del tamaño del ruido de la medida. Con 439 piezas en marcha, un paso de destrozos cuesta unos 0,4 ms.

## Qué está comprobado y qué no

- **Comprobado en la 0.30 realista:** 187 pruebas automáticas, ocho de ellas nuevas. En 48 carreras simuladas los rivales tocan el muro 1,6 veces por carrera (antes 4,0) y los contactos fuertes sin culpa del jugador bajan de 2,46 a 1,71 por minuto juntos. El tráfico evita los 120 choques forzados; antes acababan en golpe 68. La persona simulada gana 7 de 36 pruebas, por 6 en la 0.29. Sin probar en un móvil real.
- **Comprobado en la 0.29 realista:** 179 pruebas automáticas, dos de ellas nuevas para el freno, y 184 recorridos con conductores erráticos. En un móvil simulado: una salida con el freno apretado desde la cuenta atrás (el coche no se mueve), frenar hasta pararse y pedir la marcha atrás; el editor, la primera escena y la versión en un solo archivo. Los ocho coches y todos los personajes, vistos en imágenes. Sin probar en un móvil real.
- **Comprobado en la 0.28 realista:** 177 pruebas automáticas y 184 recorridos con conductores erráticos sin atascos. Una persona simulada queda primera en 6 de las 36 pruebas con rivales de la ciudad; en la 0.27, en 4. En un móvil simulado: portada, editor, primera noche, tiendas, mapa, marcas y aviso de los atajos, y una bombona que revienta.
- **Comprobado en la 0.27:** 174 pruebas automáticas, con `tests/quieto.test.mjs` nuevo. En un móvil simulado: calle abierta, farola y conos derribados, una carrera en la ciudad y otra en el monte, la vuelta a la calle, los molinos girando, partida nueva hasta la primera escena y la versión en un solo archivo. Sin probar en un móvil real.
- **Comprobado en la 0.26:** 172 pruebas automáticas, con `tests/iconos.test.mjs` nuevo y dos más de historia. En un móvil simulado: el mapa de lejos, de cerca y con pellizcos, el minimapa, el editor, el principio de la primera noche y varias escenas con su retrato. No se ha jugado la historia entera seguida ni se ha probado en un móvil real, así que falta confirmar lo del mapa azul.
- **Comprobado en la 0.25:** 172 pruebas automáticas, con dos archivos nuevos: `tests/primeros.test.mjs` y `tests/reto.test.mjs`. La maniobra de entrada, con su rival esperando, en todos los sitios de la isla. En un móvil simulado: la tarjeta de la guía, el taller, las piezas y vinilos nuevos, y entrar en la travesía de la Cuesta de las Flores. La historia entera seguida no se ha jugado a mano, ni se ha probado en un móvil real.
- **Comprobado en la 0.24:** 159 pruebas automáticas. 20 carreras simuladas de la primera noche, tres de ellas con un coche entre 1,3 y 2,2 veces mejor: nadie va por delante de Polvo en ninguna de las diez medidas de cada una. La embestida se ha visto en un móvil simulado, forzándola.
- **Comprobado en la 0.23:** 157 pruebas automáticas y 184 recorridos con conductores erráticos sin atascos. En un móvil simulado: hoja de inscripción en cuatro tamaños de pantalla, primera noche, mapa y conversación en la calle. Llegar al menú tarda lo mismo que en la 0.22 (1,6 s y 1,5 s) y dibujar la primera noche cuesta un 4 % más (287 ms y 277, sin tarjeta gráfica). Falta un móvil real.
- **Comprobado en la 0.22:** 152 pruebas automáticas. Sin gráficos: 184 recorridos con conductores erráticos en todas las pruebas y por la calle, buscando atascos, saltos y salidas del mapa. En un móvil simulado, tumbado y de pie: la apertura entera, perdiendo y ganando (adelantando la carrera), escenas de antes y después de una prueba y de rendir a Yaiza, tiendas, GPS y pausa. Cada imagen cuesta un 1 % más con un retrato en vivo. Sin probar en un móvil real.
- **Comprobado en la 0.21:** 148 pruebas automáticas (nueve nuevas, en `tests/calle.test.mjs`). En un móvil simulado: la primera noche de principio a fin (adelantando la carrera), entrar en una prueba con la maniobra, su final y la vuelta a la calle, casi todas las tiendas, la pausa, el mapa de rumbo y el botón atrás. La dificultad, con una persona simulada y casi sin fallos: en Difícil, los jefes quedan entre 37 m por delante y 60 m por detrás.
- **Comprobado en la 0.17:** 129 pruebas automáticas (diez nuevas, en `tests/roturas.test.mjs`). En un móvil simulado: una prueba entera de cada modo de carrera rápida y el golpe a cada objeto nuevo, sin errores. Los tiempos de los rivales, con el mismo piloto, cambian menos de un segundo donde acabaron la carrera.
- **Comprobado en la 0.16:** 119 pruebas automáticas. En el navegador, en un móvil simulado: una prueba entera de cada modo, un cara a cara, las seis de La Caldera, la final, la escuela, aceptar una carrera desde el paseo, comprar en el garaje y cambiar de calidad, sin errores.
- **Comprobado en la 0.15:** 118 pruebas automáticas, entre ellas la conquista entera hasta el epílogo resolviendo cada prueba sin correrla. En el navegador, en un móvil simulado: La Caldera cerrada y abierta, cara a cara, caza, tropel y la final completa contra Polvo, con sus escenas, y la calima en los dos aspectos. Los temas se grabaron sin altavoz para medir nivel, saturación y afinación; nadie los ha escuchado todavía. Con el Alisio mejorado al máximo y rivales en Difícil, a Polvo solo le gana un piloto automático casi perfecto (destreza 1,03).
- **Comprobado en la 0.14:** 114 pruebas automáticas, búsqueda de escapes y carreras completas sin gráficos en las trece rutas nuevas y en las antiguas al revés. En el navegador, en un móvil simulado: el mapa en tres tamaños de pantalla, los tres modos nuevos en marcha, resultados de radares, puertas y contrarreloj, la isla abierta y los dos aspectos.
- **Comprobado en la 0.56:** 294 pruebas automáticas. En el navegador, las cuatro calidades del móvil y Alta del ordenador, en siete ambientes y nueve recorridos, sin errores de sombreador. Coste por imagen medido frente a la 0.54. Sin probar en un móvil real.
- **Comprobado en la 0.55:** 294 pruebas automáticas. En un móvil simulado, la primera noche entera, la primera victoria, guardar y traer una copia, una copia dañada, la partida anterior, la opinión y el puente de Android fingido. En inglés, el editor, la pausa, las ocho clases de tienda, el mapa, una carrera y sus resultados, sin textos en español. Sin probar en un móvil real.
- **Comprobado en la 0.54:** 280 pruebas automáticas. En el navegador, las cuatro calidades del móvil y las de Alta y Máxima del ordenador sin errores de sombreador. Las piezas rompibles, iguales a las de la 0.53 en 520 momentos de una conducción. El sonido, al mismo volumen en ciudad, túnel, derrape y parado. Aparcado baja a 30 imágenes y al acelerar vuelve. Sin probar en un móvil real.
- **Comprobado en la 0.53:** 277 pruebas automáticas. En el navegador, las cuatro calidades del móvil y dos del ordenador sin errores. Un móvil simulado de cinco potencias se queda estable. La física y los rivales no cambian. Sin probar en un móvil real.
- **Comprobado en la 0.52:** 276 pruebas automáticas, las 91 carreras se terminan y la primera noche sigue siendo imposible. En el navegador, las cuatro calidades y la calle sin errores, y la guía en verde y en rojo. Sin probar en un móvil real.
- **Comprobado en la 0.51:** 267 pruebas automáticas. En el navegador, el duelo de Yaiza hasta salir del taller con su coche, y el mapa en móvil apaisado, en vertical y en pantalla grande. Sin probar en un móvil real.
- **Comprobado en la 0.50:** 264 pruebas automáticas, entre ellas que un rival y tú, con el mismo coche, hacéis los mismos metros en recta; las 91 pruebas de la isla se terminan; la primera noche no se gana ni con el doble de motor; el giro del jugador, igual que en la 0.47; los quince coches vistos en la tienda. Una persona simulada con coche parejo gana 10 de 16 carreras al principio y 7 u 8 al final. Sin probar en un móvil real.
- **Comprobado en la 0.49:** las pruebas automáticas, con una nueva que compara la misma carrera tras una, tres y nueve derrotas: es idéntica. Sin probar en un móvil real.
- **Comprobado en la 0.48:** 259 pruebas automáticas; las pruebas del juego terminan; la primera noche sigue sin poder ganarse (20 intentos simulados); una persona simulada gana 10 de 16 carreras (antes 7), 10 con la isla muy avanzada y 11 tras tres derrotas; ningún error de sombreadores; fotos de día y de noche frente a la 0.47 y de los personajes de cerca y de cuerpo entero. Sin probar en un móvil real.
- **Comprobado en la 0.47:** las pruebas automáticas; las 91 pruebas del juego terminan; la primera noche sigue sin poder ganarse (20 intentos simulados); y una persona simulada que mueve poco el pulgar y con una décima de retraso roza los muros 26 veces en 24 vueltas (en la 0.45, 54). Los niveles de calor se han probado mandando el aviso a mano en un móvil simulado. Sin probar en un móvil real.
- **Comprobado en la 0.46:** 255 pruebas automáticas; la dirección, idéntica a la 0.45 en tres coches; y en un móvil simulado, los nueve coches de noche, de día, golpeados y con piezas del garaje. Sin probar en un móvil real.
- **Comprobado en la 0.45:** 122 carreteras del campo en los dos sentidos (3.744 sitios) buscando huecos en el suelo: queda uno, de 41 píxeles; cuánta carretera tapa el coche al subir; las 91 pruebas acaban, con la isla vacía y casi conquistada; una persona simulada que conduce muy bien, por las seis bandas; las mallas de los personajes, idénticas a las de antes; la dirección, idéntica en dos coches. Sin probar en un móvil real.
- **Comprobado en la 0.44:** las posiciones de todos los objetos frente a las recalculadas (288.000 comparaciones, ninguna distinta) con el piloto automático en la calle, en carreras y en la primera noche; fotos de noche y de día frente a la 0.43. Sin probar en un móvil real.
- **Comprobado en la 0.43:** 247 pruebas automáticas y, en un móvil simulado, cerrar y abrir el juego conduciendo, en plena carrera y con la carrera acabada. Sin probar en un móvil real.
- **Comprobado en la 0.42:** 242 pruebas automáticas; las 91 pruebas del juego de principio a fin, con el mismo puesto medio que en la 0.41 (3,8); la dirección, idéntica en dos coches; en las vueltas siguientes a la isla, el mejor rival le saca al mismo piloto automático 288, 390, 412 y 445 m (vueltas 1, 2, 3 y 5); y en un móvil simulado, persecución, multa, reto, revancha, visita, apuesta ganada y empezar otra Calima. Sin probar en un móvil real.
- **Comprobado en la 0.41:** 226 pruebas automáticas; las 91 pruebas del juego corridas de principio a fin, con el mismo puesto medio que en la 0.40 (3,8) para el mismo piloto automático; la dirección, idéntica en dos coches; y en un móvil simulado, el mapa con las 72 caras, un teniente vencido, perdonar, cobrar y su frase al volver a la calle.
- **Comprobado en la 0.40:** 218 pruebas automáticas; las pruebas del juego corridas de principio a fin; la dirección, idéntica a la 0.39 en dos coches; y en un móvil simulado, el campo en las tres calidades y las tapias enteras y rotas.
- **Comprobado en la 0.39:** 213 pruebas automáticas; las 97 pruebas del juego corridas de principio a fin; la dirección, idéntica a la 0.38 en dos coches; y en un móvil simulado, choques contra cada clase de arco, poste y sitio, y todas las tiendas.
- **Comprobado en la 0.38:** 206 pruebas automáticas; la dirección, idéntica a la 0.37 en dos coches; todas las pruebas de Puertas y Caza, ganables con el coche que toca; y en un móvil simulado, el arranque de la historia, la verja con dos y con seis llaves, las seis finales y la Vuelta.
- **Comprobado en la 0.37:** 200 pruebas automáticas; sombreadores iguales a los de la 0.36 en Media de noche y en Alta de tarde; paseo, carrera y recuerdos en un móvil simulado.
- **Comprobado en la 0.36 realista:** 200 pruebas automáticas; los 25 tableros cruzados en los dos sentidos y por debajo; las pruebas del juego simuladas enteras, con cinco parones de unos dos segundos tras un choque; la dirección, idéntica a la 0.35 en dos coches; y en un móvil simulado, el arranque de la historia, las tiendas, tres carreras y el premio de los atajos.
- **Comprobado en la 0.35 realista:** 195 pruebas automáticas, cuatro de ellas nuevas de estos fallos; las 91 pruebas del juego simuladas enteras, con un solo parón de 2,1 s (Ancor en `volcan.4`, se recupera solo); primera noche, tiendas, final de la historia y varias pruebas en un móvil simulado.
- **Comprobado en la 0.34 realista:** 191 pruebas automáticas; isla, Pinar, Niebla, Lava y Paseo de Cristal en Media; fotogramas seguidos a 50 m/s en el monte; dos carreras en el navegador sin errores.
- **Comprobado en la 0.33 realista:** 191 pruebas automáticas; los ocho coches en Media o Alta, de día, de noche o con lluvia, con piezas del garaje y con la chapa hundida; fotogramas seguidos a 50 m/s; dos carreras en el navegador sin errores.
- **Comprobado en la 0.32 realista:** 191 pruebas automáticas; los ocho coches de cerca, de día y de noche, con piezas del garaje y con la chapa hundida.
- **Comprobado en la 0.31 realista:** 191 pruebas automáticas, cuatro de ellas de lo tapado. En el navegador, 679 vistas al azar de la ciudad con 77.000 mallas escondidas: asomaban 13, con dos píxeles como mucho, en rendijas entre paredes.
- **Comprobado en la 0.13:** 110 pruebas automáticas, entre ellas la historia entera con tres partidas distintas y la escuela aprobada por un piloto automático. En el navegador, en un móvil simulado: primera escena, escuela, saludo y final de un duelo, escena de la isla entera y salida de la Vuelta, además del cambio de aspecto.
- **Comprobado en la 0.12:** 103 pruebas automáticas, carreras completas sin gráficos en los diez circuitos nuevos, búsqueda de escapes en todos ellos, partidas completas en el navegador en Subida a La Cumbre y El Aeródromo, y tirones en tres rutas.
- **Comprobado en la 0.11:** 84 pruebas automáticas, carreras completas sin gráficos en ocho rutas de la ciudad, partidas completas en el navegador en Paseo de Cristal y Vuelta a la isla, búsqueda de escapes en cuatro circuitos y los mandos táctiles en un móvil simulado. El sonido se grabó y se revisó en espectrogramas: no satura ni da chasquidos, pero nadie lo ha escuchado todavía. La aplicación de Android compila y contiene los mismos archivos que el repositorio.
- **Sin comprobar:** FPS, sonido y tacto de los mandos en un móvil real. La dificultad y el ritmo de la economía están ajustados con un piloto automático.

## Al sacar una versión

1. Pasa `npm run lint && npm test`.
2. Sube el número en `package.json` y en `android/app/build.gradle` (`versionCode` y `versionName`), y el nombre de la copia en `trabajador.js`.
3. Si cambian calles, zonas o rutas, repite `node scripts/recursos/mapa.mjs` y `node scripts/marcas.mjs`.
4. Genera la aplicación. La versión de prueba se firma con la clave `debug` del equipo que la compila, que no está en el repositorio. Con otra clave, Android obliga a desinstalar la anterior y se pierde la partida guardada.

## Pendiente

- [ ] Probar en móviles reales y ajustar calidad y dificultad.
- [ ] Escuchar la música en un móvil y ajustar su volumen frente al motor.
- [ ] Clave de firma propia para publicar la aplicación.
