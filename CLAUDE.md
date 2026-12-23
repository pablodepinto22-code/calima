# CALIMA · Continuidad de la versión 0.7

El punto de partida fue la versión 0.6 (`a91b515`). El usuario quiere más realismo visual y físico y permite superar los 20–30 MB. La versión 0.7 mantiene la conducción arcade, los seis circuitos, los ocho coches y la conquista de la isla. El HTML portátil ocupa unos 70 MB con los recursos integrados.

## Cómo retomar el trabajo

Ejecuta desde la raíz con Node.js reciente. El juego incluye Three.js y los recursos ya preparados.

```sh
npm run lint
npm test
npm start
```

Abre http://localhost:8080 para probar la versión web. Para generar el archivo autónomo ejecuta `npm run portatil`. El resultado `CALIMA.html` se excluye de Git. Si cambias la carga o los imports, comprueba también el HTML generado. Consulta [README.md](README.md) para controles, arquitectura y compilación Android, y [CREDITOS.md](CREDITOS.md) para las licencias.

## Cambios que conviene conocer

- **Física**. La carrera avanza en pasos de 1/120 s. En `js/fisica.js` cada vehículo tiene masa, dimensiones, batalla, centro de gravedad y reparto de par. Frenar y girar comparten el agarre de los neumáticos. La suspensión responde a carga y aterrizaje. Los choques usan cápsulas orientadas. Mantén el mismo cálculo de `limite` al elegir vía y resolver muros para que sigan siendo transitables los atajos.
- **Firme y rivales**. `js/firme.js` contiene la distribución de charcos en JavaScript y GLSL. Si cambias una fórmula, actualiza la otra y revisa `js/carretera.js`. Los rivales de `js/piloto.js` usan la física del jugador y anticipan la frenada en mojado. Repite carreras completas tras ajustar el agarre.
- **Gráficos**. `js/escena.js` controla las cuatro calidades. `js/recursos.js` carga por separado las capas 2K de árido, poro, fisuras y laca. Baja omite su carga inicial. Los equipos que indican hasta 3 GB de memoria las decodifican a 1K. Para regenerarlas usa `node scripts/recursos/detalle.mjs` con ImageMagick instalado. Conserva los JPEG de `recursos/detalle/` en Git.
- **Materiales**. Revisa `js/coche-malla.js`, `js/materiales.js` y `js/posproceso.js` para pintura, neumáticos, luces y reflejos. El entorno, la lluvia y los efectos están en `js/entorno.js`, `js/lluvia.js` y `js/efectos.js`. La caché web es `calima-7` en `trabajador.js`. Android copia los archivos web al compilar.

## Comprobaciones y pendientes

En la entrega 0.7 pasaron la revisión de sintaxis y 46 pruebas. Las siete nuevas están en `tests/fisica.test.mjs`. En la prueba de frenado del Guirre GT desde 126 km/h hasta menos de 3,6 km/h se midieron 42,7 m en seco y 44,0 m con lluvia. Los seis coches terminaron las carreras simuladas en los seis circuitos.

Se revisaron capturas WebGL 2 en Chromium con renderizado por software. El HTML portátil se probó sin peticiones externas mediante una respuesta local porque el navegador del entorno bloqueaba file://. Las pruebas gráficas manuales quedan fuera de npm test.

1. Probar en un Android físico el inicio, el consumo de memoria, los controles y los FPS sostenidos. No se compiló el APK en esta sesión.
2. Comparar Vuelta a la Isla de día y Las Torres bajo la lluvia. Comprobar el cambio entre Máxima y Baja, el reflejo de los faros, la entrada a túneles y la salida de los atajos.
3. Verificar la apertura directa de CALIMA.html desde disco en un navegador de escritorio compatible. Para cambios futuros, el plan general de interfaz, garaje e historia está en README.md.
