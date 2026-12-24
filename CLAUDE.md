# Rebufo · Continuidad de la versión 0.13

El juego se llama Rebufo desde la 0.11; Calima es la isla. Se conservan `juego.calima.app`, la clave de guardado `calima` y `globalThis.calima` para no perder partidas. La 0.12 abre la isla entera, agota el turbo y rompe los coches a golpes. La 0.13 añade el aspecto dibujado (el de serie), las farolas que caen, la historia y la escuela. Los apuntes completos están en [APUNTES.md](APUNTES.md). El usuario quiere más realismo visual y físico, carreras difíciles y solo deportivos, y permite que el juego ocupe lo que haga falta. Se mantienen la conducción arcade, los seis circuitos primeros, los ocho coches, la conquista y el garaje.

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

- **Imagen temporal**. `js/posproceso.js` dibuja la escena en una región más pequeña y la reconstruye con la historia. Lo que se mueva por su cuenta necesita su caja en `cajas` (`js/escena.js`) o dejará estela. Tras un salto de cámara llama a `pos.olvidar()`. El grano de los sombreadores debe sumar `uFase` para que se promedie.
- **Ciudad abierta**. `js/callejero.js` es la única fuente de calles, alturas y edificios, y la comparten física y dibujo. Una ruta es una lista de esquinas en `js/rutas.js`.
- **Afueras**. `js/afueras.js` guarda las carreteras y el relieve de la isla, y `js/monte.js` los dibuja. Tras mover una carretera ejecuta `tests/isla.test.mjs`, que vigila cruces, cuestas y escapes. Para mapas y menús usa `bosquejo`, no `crearTrazado`: es mucho más rápido.
- **Mallas**. `Malla.geometria()` suelta sus listas: llámala una sola vez.
- **Circuito cerrado**. `js/cierre.js` calcula barreras, bocas y rampas a partir de la ruta y del callejero. Tras tocar calles, rutas o atajos, ejecuta `tests/cerrado.test.mjs`. En `js/paseo.js` se anulan para que la ciudad quede abierta.
- **Tacto**. El jugador y los rivales comparten física salvo el deslizamiento lateral progresivo (`mandos.firme` lo quita a los rivales). Mide la dirección con retraso y temblor, no con un piloto perfecto.
- **Sonido**. `js/sonido.js` lee `recursos/sonidos.bin`. Los bucles de un mismo motor arrancan a la vez y giran a `rpm / rpm del bucle`: si se desfasan, se anulan entre sí. Al añadir una clase de objeto rompible hace falta su sonido, y una prueba lo vigila.
- **Calentar**. Lo que se añada a la escena después de cargar debe pasar por `calentar` o dará un tirón al verse.
- **Texturas ASTC**. Cada imagen de `recursos/tex`, `plantas` y `detalle` tiene su versión en `recursos/astc`. Una prueba avisa si falta.
- **Dos aspectos**. `DIBUJO` en `js/estilo.js` decide qué texturas se bajan y qué parche usa cada material (`dibujo` en `material()`). Un material nuevo tiene que verse bien en los dos.
- **Historia**. Las escenas están en `ESCENAS` (`js/historia.js`). Las bandas se ganan en cualquier orden: ninguna escena puede dar por contada otra. No supongas el género de quien juega.
- **Dinero**. Precios y premios están en `js/economia.js`. Los coches van de peor a mejor en el orden de su precio, y una prueba lo vigila.

## Comprobaciones y pendientes

En la 0.13 pasan la revisión de sintaxis y 110 pruebas. Las de física están en `tests/fisica.test.mjs`. En la prueba de frenado del Guirre GT desde 126 km/h hasta menos de 3,6 km/h se midieron 42,7 m en seco y 44,0 m con lluvia. Los seis coches terminaron las carreras simuladas en los seis circuitos.

Se revisaron capturas WebGL 2 en Chromium con renderizado por software. El HTML portátil se probó sin peticiones externas mediante una respuesta local porque el navegador del entorno bloqueaba file://. Las pruebas gráficas manuales quedan fuera de npm test.

1. Probar en un Android físico el inicio, el consumo de memoria, los controles y los FPS sostenidos.
2. Comparar Vuelta a la Isla de día y Las Torres bajo la lluvia. Comprobar el cambio entre Máxima y Baja, el reflejo de los faros, la entrada a túneles y la salida de los atajos.
3. Verificar la apertura directa de REBUFO.html desde disco en un navegador de escritorio compatible. Para cambios futuros, el plan general de interfaz e historia está en README.md.
