# CALIMA

Juego original de carreras por islas volcánicas, para móvil y navegador: la conquista de una isla barrio a barrio, seis circuitos con atajos y objetos que se rompen, ocho coches y seis modos. Nombres, bandas, barrios, coches, mapa y arte son propios. HTML, CSS y ES Modules con Three.js, sin proceso de build. La aplicación de Android lleva dentro los mismos archivos.

```
npm start      # http://localhost:8080
npm run lint && npm test
```

## Estructura

- **Lógica, sin gráficos** (se prueba con Node):
  - `js/circuitos.js`: ficha de cada circuito (`CIRCUITOS`): puntos, vueltas, ambiente, paisaje, marcas, atajos (`atajos`) y estructuras que se derrumban (`derrumbes`). Se corren con el interior a la izquierda.
  - `js/trazado.js`: calzada a partir de la ficha, consultas geométricas y trazada ideal.
  - `js/destruccion.js`: objetos que se rompen (`PIEZAS`, `CONJUNTOS`) y estructuras grandes (`DERRUMBES`): reparto, golpes y caída.
  - `js/fisica.js`: conducción, derrape, nitro, muros y choques. Incluye las fichas de los coches.
  - `js/piloto.js`: rivales. Conducen con los mismos mandos y la misma física que el jugador.
  - `js/carrera.js`: modos, salida, vueltas, posiciones, puntuación de derrape, eliminación, duelo del hilo y ayuda del compañero.
  - `js/conquista.js`: bandas, zonas, influencia, pulsos, compañeros y premios. Cada prueba mueve la influencia de su zona; con 100 es tuya, y con las tres de una banda su jefe acepta el duelo.
- **Dibujo** (lee la partida, nunca la modifica):
  - `js/escena.js`: monta y desmonta cada circuito (`montar`), coches, sol, sombras y calidades (baja, media, alta y máxima).
  - `js/ambientes.js`: hora y tiempo (`AMBIENTES`): tarde, ocaso, bruma, noche y lluvia.
  - `js/recursos.js`: carga lo común, el paisaje de cada circuito y los coches cuando hacen falta.
  - `js/terreno.js`, `js/carretera.js`, `js/entorno.js`, `js/vegetacion.js`, `js/rocas.js`: relieve, calzada, pueblo, puerto, túnel, puente, mar, cielo, volcán, árboles y peñascos. Se colocan por código con semilla fija.
  - `js/ciudad.js`, `js/fachadas.js`: los tres barrios de noche (`ESTILOS`): fachadas con interiores, letreros, pantallas, puerto y tranvía. Todo se genera por código.
  - `js/aparcados.js`, `js/lluvia.js`: coches junto a la acera y lluvia.
  - `js/coche-malla.js`: carrocerías, pinturas (`PINTURAS`) y luz bajo el chasis (`NEON`).
  - `js/vinilos.js`, `js/llantas.js`: vinilos (`VINILO`) y llantas, dibujados por código.
  - `js/destrozos-malla.js`: aspecto de los objetos, por lotes alrededor de la cámara.
  - `js/materiales.js`, `js/sol.js`, `js/luces.js`, `js/texturas.js`: cielo, calima, materiales, sombra lejana y lámparas horneadas por vértice, rótulos.
  - `js/posproceso.js`: reflejos en el suelo mojado, sombra de contacto, rayos de sol, resplandor, desenfoque de movimiento, nitidez y tono.
  - `js/efectos.js`, `js/camara.js`: humo, huellas, chispas, polvo y cámaras.
- **Partida**: `js/principal.js` (menú y bucle), `js/entrada.js` (teclado, mando y táctil), `js/sonido.js` (sintetizado), `js/marcador.js`, `js/minimapa.js` (redondo, gira con el coche) y `js/mapa-isla.js` (pantalla de la conquista).
- `js/three.min.js`: Three.js 0.187 (licencia MIT en `js/three-LICENSE.txt`) recortado con `scripts/three-entrada.js`.

## Controles

| Acción | Teclado | Mando |
| --- | --- | --- |
| Acelerar, frenar, girar | Flechas o WASD | RT, LT, palanca |
| Derrape | Espacio | A o RB |
| Turbo | Mayús o N | B |
| Llamar al compañero | F o E | X |
| Cámara, mirar atrás | C, B | Y, LB |
| Volver a la pista, pausa, sonido | R, P, M | Select, Start |

En pantalla táctil: joystick analógico a la izquierda y botones de acelerar, freno y turbo a la derecha. El joystick aparece donde se apoya el pulgar. El turbo también acelera, y frenar mientras se gira inicia el derrape. El pulgar puede resbalar de un botón a otro y basta con tocar cerca. En Ajustes se elige la rapidez de la dirección y la ayuda en las curvas.

## Aplicación móvil

**Android** (`android/`, requiere JDK 17 o superior y el SDK 35):

```
cd android && gradle assembleDebug    # app/build/outputs/apk/debug/app-debug.apk
```

La versión `debug` sirve para probar. Para publicarla hace falta `assembleRelease` con una clave de firma propia, que nunca se guarda en el repositorio.

**iPhone y navegador**: `calima.webmanifest` y `trabajador.js` permiten instalar el juego desde la web y jugar sin conexión, una vez alojado en una dirección `https`.

## Recursos

Lo que hay en `recursos/` ya está preparado; `scripts/recursos/` guarda cómo se hizo a partir de los originales. Los coches se dibujan en `modelos.mjs`, se construyen con `carrocero.mjs` y se generan con `node propios.mjs <carpeta>`. Autores y licencias en [`CREDITOS.md`](./CREDITOS.md).

## Estado

- [x] Fase 1: conducción, circuito, rivales, gráficos y sonido.
- [x] Luz de día, materiales fotográficos, mandos táctiles y aplicación de Android.
- [x] Cuatro circuitos, ocho coches, árboles y rocas escaneados, ajustes del joystick.
- [x] Cuatro carrocerías de diseño propio, salida ordenada y menú con todos los coches a la vista.
- [x] Ocho carrocerías propias con vinilos y llantas, atajos y escenario que se rompe.
- [x] Tres barrios de noche, reflejos y luz nuevos, minimapa redondo y conquista de la isla con compañero y duelos.
- [ ] Fase 2: interfaz definitiva, garaje y personalización.
- [ ] Fase 3: historia, personajes y música.
