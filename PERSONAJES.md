# Rebufo · Personajes en 3D

La rama `rebufo-personajes` parte de la versión 0.54 (`1078f69`). Esta segunda revisión amplía el vestuario, el rostro y la animación del reparto sobre `75afa1d`. Se mantienen los cuerpos de MakeHuman, los rasgos del editor, la campaña, la economía, la conducción y el formato de las partidas.

## Comparar en el visor

Las comparativas muestran el mismo modelo con la misma cámara, pose, expresión y resolución. A la izquierda está `75afa1d`. A la derecha está esta revisión. La luz cálida de estudio forma parte del cambio. En pista intervienen además la hora, el sol del circuito y las farolas.

![Bentor con las solapas, el pañuelo y la camisa antes y después](docs/personajes/bentor.png)

Bentor lleva abrigo color tabaco, solapas oscuras, camisa vaquera y un pañuelo negro cruzado. El borde gastado, las puntadas y el relieve se mueven con los brazos. El pelo y la barba conservan las canas.

![Yaiza en primer plano con el cuero teñido del color de su banda](docs/personajes/yaiza.png)

En Yaiza se puede comprobar el relieve de la piel, la sombra de la nariz, el brillo del ojo y la línea del pelo recogido. Las prendas de los equipos conservan sus colores. Al cruzar los brazos puede quedar oculto el parche.

![Nira con el flequillo retirado del ojo y el cuello del mono](docs/personajes/nira.png)

Nira y Arminda usan guías curvas para la caída de los mechones. El mono lleva paneles de color en las mangas, pespuntes y franjas que se deforman con la tela. El parche se amolda al pecho.

![Polvo con el casco integral y el abrigo envejecido](docs/personajes/polvo.png)

Polvo comparte el abrigo de Bentor y lleva casco integral. Las gafas de Tino tienen cinta, montura y lente independientes. En la pista, el cristal mezcla el cielo del circuito con un horizonte simulado.

## Resultado en el circuito

![Primer plano de Bentor en la isla con luz de día](docs/personajes/bentor-pista.png)

Captura del motor en calidad Máxima, a 1280 × 720, con la cámara de diálogo y el fondo desenfocado. Para comparar la iluminación del cuero, fijarse en el hombro iluminado y en el borde de la solapa en sombra.

## Probar sin tocar una partida

Con Node, Git y el commit `75afa1d` disponible en el historial local, ejecutar desde la raíz

```sh
node scripts/visor-personajes.mjs /tmp/visor-rebufo.html
```

El HTML incluye mallas, texturas, módulos, fuentes y créditos. Abrirlo en un navegador con WebGL 2 e import maps. Elegir un personaje, arrastrar para girar y cambiar de plano y expresión. **Hablar** reproduce una frase de prueba sin sonido. Al detener la animación o el giro, el visor recupera la resolución de inspección. En pantallas estrechas empieza mostrando la versión actual. **Comparar** abre ambos lados con la misma cámara. El visor usa `personas.js`, `gente.js`, `retrato.js`, `equipo-piloto.js` y el archivo de sombras de la referencia para el lado anterior. Los recursos de malla base y Three.js son comunes.

Para generar el juego completo en un solo HTML, ejecutar `npm run portatil`. El empaquetador incluye los módulos de `js/` y los archivos de `recursos/gente/`. El visor y estas capturas quedan fuera.

## Para continuar con Claude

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
| Doramas | 35 935 | 40 199 | 68 067 | 13 428 |
| Tino | 31 988 | 32 780 | 54 936 | 12 703 |
| Nira | 26 039 | 31 287 | 67 499 | 9 646 |
| Ubay | 28 840 | 30 860 | 54 908 | 10 548 |
| Arminda | 28 352 | 33 600 | 69 812 | 10 461 |
| Polvo | 27 078 | 27 078 | 27 078 | 13 138 |
| Bentor | 35 243 | 42 303 | 74 703 | 13 688 |

Cifras en triángulos. La malla de cada personaje requiere una llamada de dibujo. La sombra de suelo, el fondo y el tratamiento de la imagen tienen sus propios pases. El límite de 36 000 triángulos de `tests/aspecto.test.mjs` se aplica a la malla base y el de 18 000 a la lejana.

```sh
npm run lint
node --test tests/personajes.test.mjs tests/aspecto.test.mjs
npm test
```

La revisión visual se hizo en Chromium con WebGL 2 por software. Queda medir el tiempo de GPU en un Android físico, en especial con varios interlocutores. Las caras conservan la anatomía de las mallas fuente. Las puntas del pelo y de la barba pueden verse dentadas en primer plano. Los poros, el brillo y la difusión de la luz son aproximaciones para tiempo real.
