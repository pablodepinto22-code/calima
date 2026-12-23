# CALIMA

Juego original de carreras por una isla volcánica en una tarde de sol, para móvil y navegador. HTML, CSS y ES Modules con Three.js, sin proceso de build. La aplicación de Android lleva dentro los mismos archivos.

```
npm start      # http://localhost:8080
npm run lint && npm test
```

## Estructura

- **Lógica, sin gráficos** (se prueba con Node):
  - `js/trazado.js`: circuito, consultas geométricas y trazada ideal.
  - `js/fisica.js`: conducción, derrape, nitro, muros y choques. Incluye las fichas de los coches.
  - `js/piloto.js`: rivales. Conducen con los mismos mandos y la misma física que el jugador.
  - `js/carrera.js`: modos, salida, vueltas, posiciones y puntuación de derrape.
- **Dibujo** (lee la partida, nunca la modifica):
  - `js/escena.js`: une mundo, coches, sol, sombras y calidades (baja, media, alta).
  - `js/recursos.js`: carga texturas, coches y árboles de `recursos/`.
  - `js/terreno.js`, `js/carretera.js`, `js/entorno.js`, `js/vegetacion.js`: relieve, calzada, pueblo, puerto, túnel, puente, mar, cielo, volcán y pinar. Se generan por código con semilla fija.
  - `js/coche-malla.js`: carrocerías y pinturas (`PINTURAS`).
  - `js/materiales.js`, `js/sol.js`, `js/luces.js`, `js/texturas.js`: cielo, calima, materiales, sombra lejana y lámparas horneadas por vértice, rótulos.
  - `js/posproceso.js`: resplandor, desenfoque de movimiento y tono.
  - `js/efectos.js`, `js/camara.js`: humo, huellas, chispas, polvo y cámaras.
- **Partida**: `js/principal.js` (menú y bucle), `js/entrada.js` (teclado, mando y táctil), `js/sonido.js` (sintetizado), `js/marcador.js`.
- `js/three.min.js`: Three.js 0.187 (licencia MIT en `js/three-LICENSE.txt`) recortado con `scripts/three-entrada.js`.

## Controles

| Acción | Teclado | Mando |
| --- | --- | --- |
| Acelerar, frenar, girar | Flechas o WASD | RT, LT, palanca |
| Derrape | Espacio | A o RB |
| Turbo | Mayús o N | B o X |
| Cámara, mirar atrás | C, B | Y, LB |
| Volver a la pista, pausa, sonido | R, P, M | Select, Start |

En pantalla táctil: joystick analógico a la izquierda y botones de acelerar, freno y turbo a la derecha. El joystick aparece donde se apoya el pulgar. El turbo también acelera, y frenar mientras se gira inicia el derrape. El pulgar puede resbalar de un botón a otro.

## Aplicación móvil

**Android** (`android/`, requiere JDK 17 o superior y el SDK 35):

```
cd android && gradle assembleDebug    # app/build/outputs/apk/debug/app-debug.apk
```

La versión `debug` sirve para probar. Para publicarla hace falta `assembleRelease` con una clave de firma propia, que nunca se guarda en el repositorio.

**iPhone y navegador**: `calima.webmanifest` y `trabajador.js` permiten instalar el juego desde la web y jugar sin conexión, una vez alojado en una dirección `https`.

## Recursos

Lo que hay en `recursos/` ya está preparado; `scripts/recursos/` guarda cómo se hizo a partir de los originales. Autores y licencias en [`CREDITOS.md`](./CREDITOS.md).

## Estado

- [x] Fase 1: conducción, circuito, rivales, gráficos y sonido.
- [x] Luz de día, materiales fotográficos, mandos táctiles y aplicación de Android.
- [ ] Fase 2: interfaz definitiva, garaje y personalización.
- [ ] Fase 3: historia, personajes y música.
