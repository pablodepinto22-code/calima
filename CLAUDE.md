# Rebufo · Continuidad de la versión 0.70

La 0.70 (rama `claude/determined-knuth-o045th`) sale de la 0.69 de `mejoras-ux-play` y añade encargos, desafíos, misiones de banda y el caso Vargas, con la historia corregida. De la 0.64 a la 0.69 se quitaron los territorios: ahora hay un Ranking de 100 corredores, seis bandas de 4 rangos, banda propia y una temporada de 10 carreras contra Vargas. **Los modelos de `arte/higgsfield` (rama `rebufo-personajes`) no se suben ni se usan hasta mejorarlos y tener el visto bueno del usuario.** La 0.63 (misma rama) junta los personajes de `rebufo-personajes` (`PERSONAJES.md`) y los rivales por trazada de `dificultad-trazada` (`DIFICULTAD-TRAZADA.md`). La 0.62 (misma rama) trae choques con vuelcos, trompos y piezas que se sueltan, escaparates que se rompen y campos de flores que se pisan. La 0.61 (misma rama) trae veinte coches nuevos, física para lo de pie de calle y el monte, el coche que estalla si vuela y se da de frente, y rivales un 50 % más duros. La 0.60 (misma rama) lleva la historia nueva de `apuntes/historia`, la libreta de Guaci, El primer barco y el arreglo del suelo en las entradas de las ciudades. La 0.59 (misma rama que la 0.57) empieza siempre en Media y a 60 imágenes, y de Media no baja sola, salvo lo que se cambie a mano (`calidadDeSerie` en `js/ritmo.js`). La 0.57 (rama `claude/determined-knuth-o045th`) remodela edificios, pueblos, campo, luz y coches: el detalle está al principio de APUNTES.md. La 0.56, en la misma rama, lleva dentro la 0.55 y mejora la imagen del móvil al mismo coste. La 0.55 (rama `arranque`) arregla los primeros minutos, traduce el juego al inglés y añade copia de la partida y opinión. **Al cambiar un texto del juego, cambia también `js/ingles.js`** (`node scripts/textos.mjs` dice qué falta). La 0.54 (rama `fresco-2`) baja el gasto del móvil sin cambiar la imagen. La 0.53 (rama `nitido-fluido`) cambió cómo se dibuja en el móvil. La 0.52 (rama `mas-dificil`) juntó la 0.51 de `guia-mapa` (lección para cambiar de coche y mapa por apartados) con la 0.51 de `rebufo-mejoras` y subió la dificultad. Calima es la isla. El juego incluye 37 coches, 42 circuitos, 91 pruebas de campaña y seis bandas. Conserva la clave de guardado `calima` y la consola `globalThis.calima`. En Android, el identificador de instalación es `com.Rebufo.myapp` y el espacio de nombres es `juego.calima.app`. La versión 0.70 usa el código 71 y la caché web `calima-73r`. El paquete de Google Play (`com.Rebufo.myapp`) lo firma el proceso de GitHub `android-aab.yml` con la clave guardada como secreto: nunca pongas claves en el repositorio, que es público. Arranca solo al cambiar `android/app/build.gradle` en esta rama. Cada AAB que se haga debe acabar en el Drive del usuario: lo sube ese mismo proceso si está el secreto `DRIVE_SUBIDA_URL` (`scripts/drive/LEEME.md`).

El objetivo sigue siendo una conducción arcade precisa y un aspecto realista. Se pueden ampliar los recursos sin un límite de 30 MB. Hay que vigilar especialmente la memoria de Android. Consulta [APUNTES.md](APUNTES.md) para el historial.

## Novedades de la 0.51 de `rebufo-mejoras`

- El Siroco RS y el Nácar R están en `scripts/recursos/modelos.mjs`. Las mallas ya se incluyen. Para regenerarlas con meshoptimizer 1.0.1 instalado, ejecuta `node scripts/recursos/propios.mjs recursos/coches siroco nacar`. Mantén sincronizadas las dimensiones en `js/fisica.js`.
- El rodaje limpio del paseo se calcula en `js/rodaje.js`. Solo se guarda el número de premios cobrados por modelo en `bolsa.rodaje`. El garaje y el marcador muestran ese progreso. En `js/conquista.js`, `nivelRival` deja a la tropa unos puntos por detrás de un coche mejorado; tenientes y jefes vienen a su altura.
- El contravolante de teclado cruza antes el centro. El joystick conserva el tacto de la 0.47, porque el usuario pide girar más, no menos. En `js/paseo.js` el tráfico anticipa frenadas y aumenta la distancia de seguridad en mojado.
- Los faros siguen la dirección y el cabeceo. Los discos se iluminan al frenar con intensidad y se enfrían en marcha. El calor es visual. La laca mojada muestra regueros con las capas de detalle activas.
- `js/ritmo.js` distingue tirones aislados de caídas sostenidas. `js/escena.js` libera las cuatro texturas extra al desactivar el detalle. `js/principal.js` pausa la conducción si se pierde el contexto WebGL.

## Cómo retomar el trabajo

Ejecuta desde la raíz con Node.js reciente. El juego incluye Three.js y los recursos ya preparados.

```sh
npm run lint
npm test
npm start
```

Abre http://localhost:8080 para probar la versión web. Para generar el archivo autónomo ejecuta `npm run portatil`. El resultado `REBUFO.html` se excluye de Git. Si cambias la carga o los imports, comprueba también el HTML generado. Consulta [README.md](README.md) para controles, arquitectura y compilación Android, y [CREDITOS.md](CREDITOS.md) para las licencias.

## Cambios que conviene conocer

- **Física**. La carrera avanza en pasos de 1/120 s. En `js/fisica.js` cada vehículo tiene masa, dimensiones, batalla, centro de gravedad y reparto de par. Frenar y girar comparten el agarre de los neumáticos. La suspensión responde a carga y aterrizaje. Los choques usan cápsulas orientadas. Mantén el mismo cálculo de `limite` al elegir vía y resolver muros para que sigan siendo transitables los atajos.
- **Firme y rivales**. `js/firme.js` contiene la distribución de charcos en JavaScript y GLSL. Si cambias una fórmula, actualiza la otra y revisa `js/carretera.js`. Los rivales de `js/piloto.js` usan la física del jugador y anticipan la frenada en mojado. Repite carreras completas tras ajustar el agarre.
- **Gráficos**. `js/escena.js` controla las cuatro calidades. `js/recursos.js` carga por separado las capas 2K de árido, poro, fisuras y laca. Baja omite su carga inicial. Los equipos que indican hasta 3 GB de memoria las decodifican a 1K. Para regenerarlas usa `node scripts/recursos/detalle.mjs` con ImageMagick instalado. Conserva los JPEG de `recursos/detalle/` en Git.
- **Materiales**. Revisa `js/coche-malla.js`, `js/materiales.js` y `js/posproceso.js` para pintura, neumáticos, luces y reflejos. El entorno, la lluvia y los efectos están en `js/entorno.js`, `js/lluvia.js` y `js/efectos.js`. Los coches se dibujan con mallas unidas: los materiales de las piezas están en `conjunto()` y la pintura en `chapa()`. La caché web es `calima-13` en `trabajador.js`. Android copia los archivos web al compilar.

- **Piezas de edificio**. Se modelan en `PIEZAS` (`js/kit.js`) y las reparte `js/vestido.js`. Hay una orden de dibujo por clase de pieza a la vista: no añadas clases por capricho.
- **three.js a medida**. `js/three.min.js` se genera con `node scripts/three.mjs <carpeta>`, nunca con esbuild a secas. Las mallas fijas del mapa llevan `quieta` (se suben una vez) y `fija` (`js/quieto.js`). Si cambias sus puntos, pon antes `quieta` a 1; si las mueves, que no estén en el grupo de `aquietar`.
- **Reflejos de un material**. `envMapIntensity` no hace nada con el mapa puesto en la escena: usa `uEspejo`.
- **Imagen en el móvil**. En pantallas táctiles no hay acumulación (`temporal: 0`): bordes con cuatro muestras, grano apagado (`uGrano`), sombra de contacto en la pasada final (`OCLUYE`) y hojas con `alphaToCoverage`. Lo que dibujes con un escalón a secas saldrá dentado: usa `fwidth`. La escena se guarda con la luz plegada (`GLSL_PLIEGUE` en `js/materiales.js`): si escribes `gl_FragColor` a mano, pásalo por `pliega`, o por `suma` con la mezcla `SUMA` si añades luz.
- **Imagen temporal** (ordenador). `js/posproceso.js` dibuja la escena en una región más pequeña y la reconstruye con la historia. Lo que se mueva por su cuenta necesita su caja en `cajas` (`js/escena.js`) o dejará estela. Tras un salto de cámara llama a `pos.olvidar()`. El grano de los sombreadores debe sumar `uFase` para que se promedie.
- **Ciudad abierta**. `js/callejero.js` es la única fuente de calles, alturas y edificios, y la comparten física y dibujo. Una ruta es una lista de esquinas en `js/rutas.js`.
- **Manta de copas**. `js/copas.js` cubre de lejos los montes cerrados y se hunde en la tierra al acercarse. Si cambias `FUERA` o `ENTERA`, mira el paso a los árboles de verdad conduciendo por `pinar` o `cumbre`.
- **Afueras**. `js/afueras.js` guarda las carreteras y el relieve de la isla, y `js/monte.js` los dibuja. Tras mover una carretera ejecuta `tests/isla.test.mjs`, que vigila cruces, cuestas y escapes. Para mapas y menús usa `bosquejo`, no `crearTrazado`: es mucho más rápido.
- **Mallas**. `Malla.geometria()` suelta sus listas: llámala una sola vez.
- **Circuito cerrado**. `js/cierre.js` calcula barreras, bocas y rampas a partir de la ruta y del callejero. Tras tocar calles, rutas o atajos, ejecuta `tests/cerrado.test.mjs`. En `js/paseo.js` se anulan para que la ciudad quede abierta.
- **Tacto**. El jugador y los rivales comparten física salvo el deslizamiento lateral progresivo (`mandos.firme` lo quita a los rivales). Mide la dirección con retraso y temblor, no con un piloto perfecto.
- **Sonido**. `js/sonido.js` lee `recursos/sonidos.bin`. Los bucles de un mismo motor arrancan a la vez y giran a `rpm / rpm del bucle`: si se desfasan, se anulan entre sí. Al añadir una clase de objeto rompible hace falta su sonido, y una prueba lo vigila.
- **Avisos de sombreador**. En el juego están apagados porque obligan a esperar a la gráfica. Al tocar un material, prueba con `globalThis.calimaRevisar = 1` puesto antes de cargar.
- **Sonido en silencio**. En `js/sonido.js` los bucles se abren y se cierran con `sube`, que los desenchufa al callar. Los del motor propio no: perderían el paso.
- **Calentar**. Lo que se añada a la escena después de cargar debe pasar por `calentar` o dará un tirón al verse.
- **Texturas ASTC**. Cada imagen de `recursos/tex`, `plantas` y `detalle` tiene su versión en `recursos/astc`. Una prueba avisa si falta.
- **Calle**. Encargos (`js/encargos.js`), desafíos (`js/desafios.js`), misiones (`js/misiones.js`) y sucesos (`js/vida.js`) comparten `e.calle` (`js/calle.js`). Solo uno puede estar en marcha: mira `ocupado`.
- **Retrovisor**. Vuelve a dibujar la escena, a 60 imágenes. Lo que añadas a la ciudad y no se distinga en 256 × 80 lleva `userData.menuda = true`.
- **Historia**. Las escenas se juntan en `ESCENAS` (`js/historia.js`) y se escriben en `js/capitulos.js` y `js/llaves.js`. `js/escenas.js`, `js/tenientes.js` y `js/libreta.js` son de la historia antigua y no se cargan. Lo que vio cada líder está en `js/caso.js`. Usa `lineasDe`, no `S.lineas`, para lo que se va a contar. Las bandas se ganan en cualquier orden: ninguna escena puede dar por contada otra. No supongas el género de quien juega.
- **Coches nuevos**. Los veinte de la 0.61 se dibujan en `scripts/recursos/modelos2.mjs` y se construyen con `propios.mjs`, un minuto cada uno. Un coche necesita ficha (`js/fisica.js`, con las medidas de su `.bin`), precio, `SERIE`, voz (`js/sonido.js`) e inglés. En memoria quedan catorce modelos como mucho (`aliviarModelos` en `js/escena.js`).
- **Rivales**. No llevan ayudas: `aprender` no toca el coche y `DUREZA.empuja` es 0. Para subir o bajar una banda cambia `mano` en `js/conquista.js`, y después recalcula las contrarreloj con `node scripts/marcas.mjs`.
- **Medir la dificultad**. El piloto de los rivales es también el de `scripts/persona.mjs`: si lo mejoras, mejora quien hace de jugador. Compara dos versiones con el jugador de una sola.
- **Lo de pie de calle**. Bancos, macetones, setos y matas se rompen con `js/enseres.js`. En pie no cuestan nada: cogen cuerpo cuando se acerca un coche.
- **Choques**. Un coche que vuelca lleva `c.volteo` (`js/vuelco.js`) y no pasa por `avanzarCoche` entero: lo que añadas a la conducción no corre mientras rueda. Las piezas que se sueltan salen de su propia malla (`js/desguace.js`): si cambias `parteDe`, cambia también su copia en GLSL. Si tocas umbrales, repite la dificultad y la primera carrera.
- **Dinero**. Precios y premios están en `js/economia.js`. Los coches van de peor a mejor en el orden de su precio, y una prueba lo vigila.

## Comprobaciones y pendientes

Ejecuta `node --test tests/rodaje.test.mjs` para comprobar los dos modelos, la dirección, los premios, la migración del guardado, el nivel rival y el ahorro de recursos. Las capturas WebGL 2 en Chromium por software permiten revisar materiales y mallas. No permiten estimar los FPS de un móvil.

1. Probar en un Android físico el inicio, el consumo de memoria, los controles y los FPS sostenidos.
2. Comparar Vuelta a la Isla de día y Las Torres bajo la lluvia. Comprobar el cambio entre Máxima y Baja, el reflejo de los faros, la entrada a túneles y la salida de los atajos.
3. Verificar la apertura directa de REBUFO.html desde disco en un navegador de escritorio compatible. Para cambios futuros, el plan general de interfaz e historia está en README.md.
