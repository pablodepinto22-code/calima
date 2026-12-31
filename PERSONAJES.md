# Rebufo · Personajes en 3D

La rama `rebufo-personajes` parte de la versión 0.54 (`1078f69`). Esta tercera revisión mejora el rostro de los pilotos sobre `f6c8349`. Se mantienen los cuerpos de MakeHuman, los rasgos del editor, la campaña, la economía, la conducción y el formato de las partidas.

## Comparar en el visor

Las imágenes se han capturado en el visor WebGL del juego. A la izquierda está `f6c8349` y a la derecha la revisión de los rostros. Ambas vistas comparten cámara, pose, expresión y resolución.

![Bentor con la barba larga anterior y el nuevo perfil de mandíbula y barba recortada](docs/personajes/bentor.png)

Bentor sirve de referencia para la piel madura. Al girarlo se pueden ver los cambios en el arco de las cejas, los párpados, el perfil de la nariz, el contorno de las mejillas y la mandíbula. La barba recortada sigue los gestos de la boca. La raya del pelo, las entradas y las patillas tienen guías distintas.

![Perfil de Bentor con el mismo ángulo de giro en el visor](docs/personajes/bentor-perfil.png)

![Guaci con los nuevos tonos y el relieve de la piel](docs/personajes/guaci.png)

Las muestras se adaptan al color de cada piloto. Guaci conserva sus pecas y Yaiza mantiene la cicatriz y el maquillaje. En el editor siguen disponibles los ajustes de grosor y color de las cejas.

![Yaiza en la misma postura y con el mismo equipo](docs/personajes/yaiza.png)

![Nira con el nuevo tratamiento de los ojos, las cejas y la piel](docs/personajes/nira.png)

La cámara de diálogo usa los mismos materiales del rostro que el visor. En la pista también intervienen el sol, las farolas y el tratamiento de la imagen. El casco de Polvo permanece cerrado y se omite la carga de las muestras faciales.

![Primer plano de Bentor en la isla a 1280 × 720 con la cámara de diálogo](docs/personajes/bentor-pista.png)

## Versiones anteriores

La primera revisión de los pilotos está en `75afa1d`. La revisión de vestuario de `f6c8349` incluye el [antes y después del abrigo de Polvo](docs/personajes/polvo.png). Se conservan el cuero, las solapas, la tela vaquera y los colores de los equipos.

## Probar sin tocar una partida

Con Node, Git y el commit `f6c8349` disponible en el historial local, ejecutar desde la raíz

```sh
node scripts/visor-personajes.mjs /tmp/visor-rebufo.html
```

El HTML incluye mallas, texturas, módulos, fuentes y créditos. Abrirlo en un navegador con WebGL 2 e import maps. Elegir un personaje, arrastrar para girar y cambiar de plano y expresión. **Hablar** reproduce una frase de prueba sin sonido. Al detener la animación o el giro, el visor recupera la resolución de inspección. En pantallas estrechas empieza mostrando la versión actual. **Comparar** abre ambos lados con la misma cámara. El visor recupera de Git los módulos del modelo, los detalles de cara, pelo y vestuario, el material del retrato y el archivo de sombras de la revisión anterior. Los recursos de malla base y Three.js son comunes.

Para generar el juego completo en un solo HTML, ejecutar `npm run portatil`. El empaquetador incluye los módulos de `js/` y los archivos de `recursos/gente/`. El visor y estas capturas quedan fuera.

## Para continuar con Claude

- **Piel**. `js/tez.js` guarda en `cartas` el centro entre pupilas, la semidistancia entre ellas y la distancia vertical a la boca en píxeles de la lámina de 1254 × 1254. En `formas` las alturas se miden en milímetros respecto a los ojos del cuerpo base. Si cambia un cuerpo, revisar los hitos de los ojos, la nariz, la boca y el arco de las cejas. El mapa se evalúa sobre la posición de reposo y las derivadas aportan el relieve local. El interior de los ojos y de la boca mantiene su propia geometría y material. La cara continúa deformándose con los diez gestos.
- **Recursos**. `recursos/gente/bentor.png` aporta pigmentación y detalle a Bentor. `recursos/gente/pigmentos.png` contiene cuatro estudios de piel para el resto. Cada lámina se carga una vez por resolución cuando la pide el primer actor, junto con su ropa. El nivel reducido usa 852 × 852. Cuando falta un mapa se mantiene la textura base y las cejas de la malla original. En la variante reducida de la geometría se conserva el color de la barba, sin los pelos individuales.
- **Comprobación de perfiles**. Elegir Bentor, rotar a tres cuartos y comprobar la unión de la barba y la patilla. Activar **Hablar** y cambiar a **Risa** para revisar el movimiento del bigote y las comisuras. Repetir con Doramas y su barba oscura, Tino y su bigote, Ubay y su perilla, y con el piloto del editor. La referencia frontal tiene menos información de la nuca y los laterales, donde se mezcla con la textura base.
- **Vestuario**. `recursos/gente/materiales.png` es una lámina generada a partir de la referencia visual aportada. Sus cuatro cuadrantes contienen piel curtida clara, cuero oscuro, tela vaquera y paño. `js/vestuario.js` carga la lámina compartida, selecciona las muestras por prenda e isla UV y calcula la distancia de cada vértice a los bordes del patrón. Si falta la imagen, se conserva la ropa base. Revisar los límites de la camisa si se vuelve a desplegar la malla.
- **Datos de la malla**. En `js/gente.js`, `aQ.x` guarda el tipo de superficie y `aQ.z` la oclusión. En las prendas, la parte entera de `aQ.y` selecciona el material y la fracción guarda el brillo. `aCanto` mide la distancia al borde en pasos de medio milímetro. `js/equipo-piloto.js` genera las piezas y dibuja cada parche en una zona de 96 × 168 del atlas de 2048. En el atlas de 1024 se escala a la mitad.
- **Cara y pelo**. `js/rostro.js` ajusta el perfil y subdivide la cara en el nivel más alto. Interpola las normales, los pesos de huesos y los diez gestos. `js/mechas.js` genera cintas estrechas sobre guías curvas y fija los pelos de la barba al movimiento de la piel. Los detalles se incorporan a la malla del actor.
- **Luz**. `js/retrato.js` comparte el tratamiento de la córnea, la piel, el pelo, la tela y la visera entre las tarjetas y los actores en pista. `microPiel()` genera una sola textura periódica de 256 × 256 con niveles de detalle. `js/personas.js` conecta los uniformes y los huesos.
- **Habla**. `js/diccion.js` estima apertura, redondeo, dientes, sonrisa y énfasis a partir de la frase visible y su duración. `js/charla.js` lleva el reloj y comparte la pose con la radio y `js/careo.js`. Saltar o cortar cambia la pose de inmediato. Se trata de una aproximación visual al castellano, sin generación de audio ni cambios en el guion.
- **Cámara**. `js/careo.js` mide el encuadre desde la altura de los ojos. `js/escena.js` limpia la distancia de enfoque cada fotograma antes de decidir qué cámara manda. En `js/posproceso.js` el desenfoque de fondo solo se compila para Alta y Máxima y se activa si el diálogo ha fijado el foco.
- **Sombras y caché**. Si cambia la topología, el orden de los puntos o la forma base, volver a generar `recursos/gente/sombra.bin` con `node scripts/recursos/sombra-gente.mjs` y versionarlo. Las dos mallas comparten la tabla de oclusión de los vértices originales. Sin el archivo se usa oclusión cero. Al integrar, conservar una clave nueva en `trabajador.js` para actualizar módulos y materiales.

## Coste y verificación

El nivel de los personajes se elige al cargar el juego. Baja usa la malla base. Media y Alta táctil añaden una parte de los mechones. Alta de escritorio y Máxima activan el pelo completo y la subdivisión facial. El atlas común de materiales se lee a 768 × 768 o 1254 × 1254 según el nivel. La ropa y la piel de cada actor conservan sus atlas de 1024 o 2048.

| Modelo inicial | Cerca, base | Cerca, intermedio | Cerca, máximo | Lejos |
| --- | ---: | ---: | ---: | ---: |
| Piloto inicial | 26 778 | 29 598 | 55 046 | 9 705 |
| Guaci | 30 518 | 34 778 | 62 586 | 11 174 |
| Candelaria | 32 107 | 32 107 | 52 975 | 12 715 |
| Yaiza | 29 458 | 35 170 | 65 286 | 11 118 |
| Doramas | 32 060 | 36 842 | 65 558 | 11 802 |
| Tino | 31 988 | 33 326 | 56 366 | 12 703 |
| Nira | 26 039 | 31 287 | 67 499 | 9 646 |
| Ubay | 28 840 | 31 234 | 56 002 | 10 548 |
| Arminda | 28 352 | 33 600 | 69 812 | 10 461 |
| Polvo | 27 078 | 27 078 | 27 078 | 13 138 |
| Bentor | 31 368 | 40 040 | 81 150 | 12 062 |

Cifras en triángulos. La malla de cada personaje requiere una llamada de dibujo. La sombra de suelo, el fondo y el tratamiento de la imagen tienen sus propios pases. El límite de 36 000 triángulos de `tests/aspecto.test.mjs` se aplica a la malla base y el de 18 000 a la lejana.

```sh
npm run lint
node --test tests/personajes.test.mjs tests/aspecto.test.mjs
npm test
```

La revisión visual se hizo en Chromium con WebGL 2 por software. Queda medir el tiempo de GPU en un Android físico, en especial con varios interlocutores. Las caras conservan la anatomía de las mallas fuente. Las puntas del pelo y de la barba pueden verse dentadas en primer plano. Al girar la cámara, la transición del cuello bajo la oreja sigue siendo visible en algunos ángulos. Los poros, el brillo y la difusión de la luz son aproximaciones para tiempo real.
