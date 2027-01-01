# Rebufo

**Rebufo** (hasta la 0.10 se llamaba Calima, que sigue siendo el nombre de la isla) es un juego original de carreras por islas volcánicas, para móvil y navegador: una isla abierta, con ciudad, autopista, montaña, costa y volcán, que se conquista zona a zona, cuarenta y dos circuitos con objetos que se rompen, diecisiete deportivos que se compran, se mejoran y se personalizan, y nueve modos competitivos y conducción libre. Nombres, bandas, barrios, coches, mapa y arte son propios. HTML, CSS y ES Modules con Three.js, sin proceso de build. La aplicación de Android lleva dentro los mismos archivos.

```
npm start      # http://localhost:8080
npm run lint && npm test
npm run portatil   # genera REBUFO.html con todo lo necesario para jugar sin red
```

La historia del proyecto, versión a versión, está en [`APUNTES.md`](./APUNTES.md).

## Google Play

La rama `google-play` genera el paquete para la tienda (`com.Rebufo.myapp`, API 36). La clave de subida no está en el repositorio: `REBUFO_CLAVES` apunta a un archivo con `archivo`, `alias` y `clave`.

```
cd android && REBUFO_CLAVES=/ruta/claves.properties gradle clean bundleRelease
```

La política de privacidad está en [`PRIVACIDAD.md`](./PRIVACIDAD.md).

## Idiomas

El juego se escribe en español y se puede jugar también en inglés. El idioma sale del móvil y se cambia en la pausa. Al añadir o cambiar un texto, pon su traducción en `js/ingles.js`; `node scripts/textos.mjs` dice cuáles faltan.

## Gráficos y conducción

El HTML portátil funciona en navegadores modernos con WebGL 2, aceleración gráfica y soporte de mapas de importación. Hay un solo aspecto, el realista: materiales físicos, cielos fotografiados y personas con piel, pelo y ropa de verdad. Las calidades (**Baja**, **Media**, **Alta** y **Máxima**) cambian la resolución, las sombras, la distancia y el resplandor, no el estilo.

La simulación integra el movimiento a 120 Hz. Cada coche tiene su masa, batalla, centro de gravedad y reparto de par. Frenar en plena curva deja menos agarre para girar. Con lluvia, las rodadas acumulan agua y el coche pierde adherencia a alta velocidad. En tierra, la tracción integral ayuda a salir de las curvas. Al saltar se conserva el impulso y el nitro queda suspendido hasta tocar el suelo.

## Estructura

- **Lógica, sin gráficos** (se prueba con Node):
  - `js/circuitos.js`: ficha de cada circuito (`CIRCUITOS`): puntos, vueltas, ambiente, paisaje, marcas, atajos (`atajos`) y estructuras que se derrumban (`derrumbes`). Se corren con el interior a la izquierda.
  - `js/callejero.js`, `js/rutas.js`: calles, cruces, manzanas y edificios de las ciudades, y las rutas de carrera que la recorren.
  - `js/ciudades.js`, `js/altos.js`, `js/altos-sitios.js`: las seis ciudades (una por banda), los atajos que suben o se hunden y los 25 sitios que cruzan.
  - `js/autodromo.js`: Ciudad Circuito, con sus pistas, gradas, boxes y la verja de las seis llaves.
  - `js/atajos.js`: descubrir atajos, marcarlos en el mapa y el coche que se gana con todos.
  - `js/afueras.js`: la isla fuera de las ciudades: carreteras, pistas, relieve, pueblos y árboles.
  - `js/obras.js`, `js/sitios-formas.js`, `js/sueltas.js`: lo que se levanta al borde de la calle (arcos, pórtico, farolillos, hitos, rocas, tiendas): dónde está, en qué piezas se rompe y cómo se ve caer.
  - `js/tapias.js`: los atajos escondidos: con qué está tapada cada boca, en qué piezas se rompe y su dibujo.
  - `js/pradera.js`: hierba, matorral, helechos y flores del campo, solo alrededor de la cámara.
  - `js/zonas.js`: los tipos de zona de un circuito.
  - `js/turbo.js`, `js/danos.js`: depósito del turbo, y abolladuras y averías de los golpes.
  - `js/cierre.js`: barreras que cierran el circuito durante la carrera, bocas de los atajos y rampas.
  - `js/paseo.js`: conducir libremente por la ciudad, con tráfico y guiado hasta la siguiente prueba.
  - `js/economia.js`: dinero, precios, mejoras, premios y paso de las partidas antiguas.
  - `js/trazado.js`: calzada a partir de la ficha, consultas geométricas y trazada ideal.
  - `js/orilla.js`: árboles pegados a la pista que caen en los circuitos sueltos. `js/ceder.js`: trabajo a trocitos para que el menú responda.
  - `js/roturas.js`: en qué se deshace cada cosa, y la reserva de restos.
  - `js/destruccion.js`: objetos que se rompen (`PIEZAS`, `CONJUNTOS`) y estructuras grandes (`DERRUMBES`): reparto, golpes y caída.
  - `js/firme.js` comparte entre física y dibujo la distribución de charcos en coordenadas de la pista.
  - `js/ruedas.js` lleva la suspensión de las cuatro ruedas y el peso que carga cada una.
  - `js/objetivo.js`: qué toca ahora y qué más se puede hacer, en una frase. Lo usan el mapa y la tarjeta de la calle.
  - `js/niveles.js`: la escala de los coches, de D 0 a S 100, y con qué coche y mejoras se presenta cada rival.
  - `js/vuelco.js`, `js/desguace.js`, `js/pisadas.js`: coches que vuelcan, piezas de carrocería que se sueltan y campo que se queda pisado.
  - `js/fisica.js` contiene las fichas de los coches, la adherencia por eje, saltos, derrape, nitro y choques.
  - `js/piloto.js`: rivales. Conducen con los mismos mandos y la misma física que el jugador.
  - `js/carrera.js`: modos, salida, vueltas, posiciones, eliminación, caza, tropel, duelo del hilo y ayuda del compañero.
  - `js/conquista.js`: bandas, territorios, pulsos, compañeros y premios. Cada territorio es de un teniente y tres de los suyos: al vencer a dos sale el teniente, y al ganarle es tuyo. Con los tres tenientes de una banda su jefe acepta el reto, y con las seis rendidas se abre la verja de Ciudad Circuito. `js/marcas.js` guarda los tiempos de las medallas, y lo escribe `scripts/marcas.mjs`.
  - `js/formatos.js`: dónde van los radares, las puertas y las salidas a mitad de ruta. `js/territorios.js`: contornos del mapa.
  - `js/radio.js`: voces durante la carrera. `js/escenas.js`: diálogos de territorios, jefes y zona final.
  - `js/temas.js`: las canciones, nota a nota, y cuál suena en cada carrera.
  - `js/lugares.js`: qué hay en cada esquina y con qué maniobra se entra. `js/mostrador.js`, `js/opciones.js`: elegir con el volante, y lo que ofrece cada tienda. `js/jefes.js`: coche y estilo de cada personaje.
  - `js/regreso.js`: dónde sale el coche al volver a abrir el juego.
  - `js/vida.js`: lo que pasa mientras conduces: revanchas, retos y visitas. `js/perseguir.js`: conducir por las calles hacia alguien. `js/ayuda-juego.js`: cómo se juega, para leerlo en la pausa.
  - `js/apuestas.js`: qué te juegas contra un teniente. `js/manias.js`: lo que cada banda aprende de ti.
  - `js/escalera.js`, `js/caras.js`, `js/tenientes.js`: la Escalera: los 72 personajes que hay por debajo de los jefes (oficio, coche y frases), su aspecto y las escenas de los dieciocho tenientes.
  - `js/camino.js`: el orden de la historia: capítulos, pasos, secundarias y qué se abre en cada momento.
  - `js/historia.js`: escenas, personajes, cuándo sale cada diálogo y qué conviene correr después.
  - `js/capitulos.js`, `js/llaves.js`, `js/tenientes.js`, `js/escenas.js`: los textos de la historia. `js/libreta.js`: las notas de Guaci y el reconocimiento. `js/barco.js`: la carrera del ferri.
  - `js/primeros.js`: la guía del primer territorio: los siete pasos hasta vencer a Yaiza, los consejos y la flecha de la tarjeta.
  - `js/noche.js`: la primera noche, la carrera que no se puede ganar.
  - `js/escuela.js`: lecciones de conducir y cómo se mide que están superadas.
  - `js/garaje.js`: colores, acabados, vinilos, llantas, luces, piezas y puesta a punto que se pueden elegir, cómo sale cada coche de serie (`SERIE`) y revisión de lo guardado. La puesta a punto da por un lado lo que quita por el otro.
  - `js/ritmo.js`: fluidez. Baja la resolución lo justo para llegar a las imágenes por segundo elegidas, la recupera cuando sobra y solo cambia el nivel de calidad si el jugador no lo ha fijado.
  - `js/ayudas.js`: ayuda para frenar (no, suave, completa).
- **Dibujo** (lee la partida, nunca la modifica):
  - `js/personas.js`: los personajes en 3D, sus gestos y sus retratos en vivo. `js/persona-malla.js`: su malla, pieza a pieza. `js/aspecto.js`: lo que se puede elegir de quien juega y cómo entra su nombre en los diálogos. `js/editor.js`: la hoja de inscripción. `js/careo.js`: los pone de pie en la calle y lleva la cámara. `js/charla.js`: quien habla, desde su coche. `js/cine.js`: tomas de cámara. `js/sitios-malla.js`: cómo se ve cada sitio de la calle.
  - `js/gente.js`: cuerpo, pelo y ropa realistas de cada persona, y la lámina con sus texturas.
  - `js/senas.js`: las marcas que delatan un atajo.
  - `js/quieto.js`: lo que no se mueve no se recalcula.
  - `js/tapados.js`: lo que tapan los edificios no se dibuja.
  - `js/postes.js`: farolas, con su luz, que caen al golpearlas. `js/arcos.js`: arcos de radares y puertas.
  - `js/escena.js`: monta y desmonta cada circuito (`montar`), coches, sol, sombras y calidades (baja, media, alta y máxima).
  - `js/ambientes.js`: hora y tiempo (`AMBIENTES`): claros (nubes rotas y sol bajo), tarde, ocaso, bruma, noche, lluvia y calima.
  - `js/recursos.js`: carga lo común, el paisaje de cada circuito y los coches cuando hacen falta.
  - `js/terreno.js`, `js/carretera.js`, `js/entorno.js`, `js/vegetacion.js`, `js/rocas.js`: relieve, calzada, puerto, túnel, puente, mar, cielo, volcán, árboles y peñascos. Se colocan por código con semilla fija. `js/siluetas.js`: el contorno de cada árbol lejano.
  - `js/urbe.js`: levanta la ciudad abierta por trozos y pone encima las señales de cada ruta.
  - `js/monte.js`: dibuja las afueras por losetas, con viaducto, faro, molinos, observatorio, aeródromo y volcán.
  - `js/copas.js`: el pinar de los montes visto de lejos, como una sola masa de copas.
  - `js/ciudad.js`, `js/fachadas.js`: los tres barrios de noche (`ESTILOS`): fachadas con interiores, letreros, pantallas, puerto y tranvía. Todo se genera por código. `js/pueblo.js`: los pueblos de los circuitos clásicos, con la misma obra.
  - `js/kit.js`, `js/vestido.js`: las piezas en relieve (marcos, balcones, cornisas, toldos, mobiliario) que visten los edificios alrededor de la cámara, y qué lleva cada uno. `js/pbr.js`: los materiales por capas que usan.
  - `js/rebote.js`: la luz entre las casas: sombra lejana, cielo que se ve desde cada punto y luz que devuelven el suelo y las fachadas.
  - `js/campos.js`, `js/campos-malla.js`, `js/matorral.js`, `js/vallas.js`: campos de flores, tendido eléctrico, matas y piedras, muros y quitamiedos.
  - `js/tiendas.js`: lo que se ve en los escaparates. `js/guia.js`: flechas de frenada sobre el suelo. `js/filtro.js`: filtrado de texturas según la calidad.
  - `js/aparcados.js`, `js/lluvia.js`: coches junto a la acera y lluvia.
  - `js/coche-malla.js`: monta cada coche con su estilo en pocas mallas (chapa, resto unido, lunas, ruedas y una silueta sencilla para la sombra). `js/bajocoche.js`: la sombra de debajo, el neón y el charco de los faros de todos, juntos.
  - `js/piezas-coche.js`: une mallas y construye capós, alerones, bajos y aletines midiendo la chapa de cada coche, para que encajen en todos.
  - `js/vinilos.js`, `js/llantas.js`: vinilos y llantas, dibujados por código.
  - `js/destrozos-malla.js`: aspecto de los objetos, por lotes alrededor de la cámara.
  - `js/materiales.js`, `js/sol.js`, `js/luces.js`, `js/texturas.js`: cielo, calima, materiales, sombra lejana y lámparas horneadas por vértice, rótulos.
  - `js/posproceso.js`: oclusión, reflejos, resplandor, exposición, desenfoque por velocidad y tono.
  - `js/efectos.js`, `js/camara.js`: humo, huellas, chispas, polvo y cámaras.
- **Partida**: `js/principal.js` (primera noche, calle, carreras y bucle; no hay menú), `js/entrada.js` (teclado, mando y táctil), `js/sonido.js` (motores por capas de régimen, choques y roturas grabados), `js/musica.js` (secuenciador que toca los temas y sube de intensidad), `js/marcador.js`, `js/minimapa.js` (redondo, gira con el coche), `js/iconos.js` (iconos del mapa), `js/mapa-isla.js` (pantalla de la conquista) y `js/garaje-panel.js` (pantalla del garaje).
- `js/mallas.js`: abre las mallas comprimidas de los coches con `js/meshopt_decoder.js` (meshoptimizer 1.3, WebAssembly) o, si no se permite, con `js/meshopt_decoder_reference.js` (JavaScript puro).
- `js/three.min.js`: Three.js 0.187 (licencia MIT en `js/three-LICENSE.txt`) recortado a lo que pide `scripts/three-entrada.js` y con seis ahorros de procesador. Se genera con `scripts/three.mjs`, que los explica.

## Controles

| Acción | Teclado | Mando |
| --- | --- | --- |
| Acelerar, frenar, girar | Flechas o WASD | RT, LT, palanca |
| Derrape | Espacio | A o RB |
| Turbo | Mayús o N | B |
| Llamar al compañero | F o E | X |
| Cámara, mirar atrás | C, B | Y, LB |
| Volver a la pista, pausa, sonido | R, P, O | Select, Start |
| Mapa de la isla | M | Desde la pausa |

En pantalla táctil: joystick analógico a la izquierda y botones de acelerar, freno y turbo a la derecha. El joystick aparece donde se apoya el pulgar. El turbo también acelera, y girar a fondo con el freno mantenido inicia el derrape. El pulgar puede resbalar de un botón a otro y basta con tocar cerca. En Ajustes se elige la rapidez de la dirección y la ayuda en las curvas.

## Aplicación móvil

**Android** (`android/`, requiere JDK 17 o superior y el SDK 35):

```
cd android && gradle assembleDebug    # app/build/outputs/apk/debug/app-debug.apk
```

La versión `debug` sirve para probar. Para publicarla hace falta `assembleRelease` con una clave de firma propia, que nunca se guarda en el repositorio.

**iPhone y navegador**: `calima.webmanifest` y `trabajador.js` permiten instalar el juego desde la web y jugar sin conexión, una vez alojado en una dirección `https`.

## Recursos

Lo que hay en `recursos/` ya está preparado; `scripts/recursos/` guarda cómo se hizo a partir de los originales. Los coches se dibujan en `modelos.mjs` y `modelos2.mjs`, se construyen con `carrocero.mjs`, `oclusion.mjs` les calcula la sombra propia y se generan, ya comprimidos, con `node propios.mjs <carpeta>`. Autores y licencias en [`CREDITOS.md`](./CREDITOS.md).

`recursos/sonidos.bin` y `sonidos.json` son el banco de sonidos. Se generan con `scripts/recursos/sonidos.py` a partir de las grabaciones de `CREDITOS.md`. `recursos/musica.bin` y `musica.json` son los instrumentos de la música y se sintetizan con `python3 scripts/recursos/musica.py`. El icono sale de `scripts/recursos/icono.cjs`, que fotografía el Guirre GT del juego.

Los materiales, cielos y plantas parten de fotografías y escaneos libres. Las personas se preparan con `scripts/recursos/gente.py` (cuerpo, ropa y texturas) y `gente.mjs` (compresión). La procedencia de todo está en `CREDITOS.md`.

## Estado

- [x] Fase 1: conducción, circuito, rivales, gráficos y sonido.
- [x] Luz de día, materiales fotográficos, mandos táctiles y aplicación de Android.
- [x] Cuatro circuitos, ocho coches, árboles y rocas escaneados, ajustes del joystick.
- [x] Cuatro carrocerías de diseño propio, salida ordenada y menú con todos los coches a la vista.
- [x] Ocho carrocerías propias con vinilos y llantas, atajos y escenario que se rompe.
- [x] Tres barrios de noche, reflejos y luz nuevos, minimapa redondo y conquista de la isla con compañero y duelos.
- [x] Garaje para personalizar los ocho coches y dibujo más ligero, con resolución que se adapta al equipo.
- [x] Materiales con detalle 2K, lluvia sobre la calzada, suspensión y choques según la masa y las dimensiones de cada vehículo.
- [x] Ciudad abierta con trece rutas, economía, deportivos de peor a mejor, rivales más duros e imagen con acumulación temporal en el ordenador.
- [x] Circuitos cerrados en carrera, atajos entre edificios con rampas, dirección suave a alta velocidad y texturas comprimidas para móvil.
- [x] Turbo que se agota, coches que se abollan y se rompen, e isla entera con diez circuitos fuera de la ciudad.
- [x] Aspecto dibujado, historia, escuela, mapa conjunto de la isla y setenta y dos pruebas.
- [x] Música propia, voces en carrera, jefes en dos partes, Ciudad Circuito y el rival final.
- [x] Un solo aspecto de tebeo, menús a juego y viñetas de la historia.
- [x] Un solo aspecto, el realista: fuera el de tebeo.
- [x] Edificios con relieve, pueblos, campo, luz rebotada y coches remodelados para el móvil.
