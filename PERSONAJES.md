# Rebufo · Personajes en 3D

Esta rama, `rebufo-personajes`, parte de `1078f69` (0.54). Cambia los modelos que ya usa el juego en el editor, la radio y los diálogos en pista. No requiere migrar partidas. Conserva los cuerpos MakeHuman, los rasgos del editor y los diez gestos faciales existentes. La historia, la economía, las físicas de conducción y la numeración de la versión se mantienen.

## Qué mirar

La izquierda de cada captura usa los módulos de personajes de la 0.54. La derecha usa los de esta rama. Comparten cámara, pose, expresión y resolución en el visor.

![Yaiza antes y después, con el mismo encuadre](docs/personajes/yaiza.png)

En Yaiza se suavizó la arista del pómulo y se redujo la intensidad del maquillaje. La piel, las pestañas y las córneas reciben tratamientos distintos. En Candelaria y Bentor se marcan los pliegues de los ojos y de la sonrisa. El pelo de Guaci tiene volumen bajo las mechas y la capucha de Ubay se cierra por la nuca.

![Nira con el mono de Los Alisios](docs/personajes/nira.png)

Nira y Arminda llevan el flequillo retirado del ojo. El mono tiene paneles de color en las mangas, pespuntes y franjas que se deforman con la tela. El distintivo se amolda al pecho. Al cruzar los brazos puede quedar oculto, como en Yaiza.

![Polvo con la nueva visera](docs/personajes/polvo.png)

El casco integral de Polvo tiene mentonera, pivotes, junta, entradas de aire y doble filete. Polvo no lleva insignia. Las gafas de Tino tienen cinta, montura y lente independientes. En la pista, el cristal mezcla el cielo del circuito con un horizonte simulado. Los retratos usan luz de estudio. Ninguno requiere renderizar una segunda vista del circuito.

## Revisar sin modificar una partida

Desde la raíz, con Node, Git y el commit de referencia disponible en el historial local, ejecutar

```sh
node scripts/visor-personajes.mjs /tmp/visor-rebufo.html 1078f69
```

El HTML incluye mallas, texturas, módulos, fuentes y créditos. Abrirlo en un navegador con WebGL 2 e import maps. Elegir un personaje, arrastrar para girar y cambiar de plano y expresión. En pantallas estrechas empieza mostrando la versión actual. La opción **Comparar** carga los dos lados con la misma cámara. El visor usa `personas.js` y `gente.js` de la revisión indicada para el lado anterior, con las dependencias comunes y las mallas fuente de esta rama. Es una herramienta de inspección independiente del juego.

Para generar el juego completo sin servidor, ejecutar `npm run portatil`. El empaquetador ya incluye todos los módulos de `js/` y los archivos de `recursos/gente/`. No incorpora el visor ni estas capturas.

## Para continuar con Claude

- `js/gente.js` monta ambas mallas y aplica los ajustes anatómicos. `js/equipo-piloto.js` genera las piezas y dibuja cada parche en una zona de 96 × 168 del atlas de 2048. En el atlas de 1024 se escala a la mitad. Los accesorios se incorporan a la misma malla del actor.
- `js/retrato.js` comparte la iluminación de la cara, la córnea, el pelo, el tejido y la visera entre las tarjetas y los actores en pista. `microPiel()` genera una sola textura periódica de 256 × 256 con niveles de detalle. `js/personas.js` conecta los uniformes y los huesos. El atributo `aQ` de los modelos reales guarda tipo de superficie, brillo y oclusión. La malla provisional sigue enviando dos componentes y WebGL rellena el tercero con cero.
- `scripts/recursos/sombra-gente.mjs` calcula la oclusión con 72 rayos por vértice, usando el árbol de triángulos de `scripts/recursos/oclusion.mjs`. La tabla usa un byte por índice de origen. Cerca y lejos remiten al mismo índice. Se omiten las láminas de pelo y los accesorios móviles al calcular las sombras. Se reutilizan cuerpos y prendas de referencia para el editor. Si cambia la topología, el orden de los puntos o la forma base, volver a generar `recursos/gente/sombra.bin` y versionarlo. Sin este archivo, los modelos se cargan con oclusión cero.
- `js/careo.js` mide el encuadre desde la altura de los ojos. `js/escena.js` limpia la distancia de enfoque cada fotograma antes de decidir qué cámara manda. En `js/posproceso.js` el desenfoque de fondo solo se compila para Alta y Máxima y se activa si el diálogo ha fijado el foco. En conducción y tomas libres se mantiene apagado.
- `trabajador.js` cambia la clave de la caché. Si se integra junto con otra versión, conservar una clave nueva para que se actualicen los módulos y el archivo de sombras.

## Verificación

```sh
npm run lint
node --test tests/personajes.test.mjs tests/aspecto.test.mjs
npm test
```

Para recalcular las sombras de las mallas fuente incluidas, ejecutar `node scripts/recursos/sombra-gente.mjs`. No hace falta instalar MakeHuman.

| Modelo | Triángulos de cerca | Triángulos de lejos |
| --- | ---: | ---: |
| Piloto inicial | 26 778 | 9 705 |
| Guaci | 30 518 | 11 174 |
| Candelaria | 32 107 | 12 715 |
| Yaiza | 29 458 | 11 118 |
| Doramas | 35 935 | 13 428 |
| Tino | 31 988 | 12 703 |
| Nira | 26 039 | 9 646 |
| Ubay | 28 840 | 10 548 |
| Arminda | 28 352 | 10 461 |
| Polvo | 27 606 | 13 534 |
| Bentor | 35 771 | 14 084 |

Las cifras corresponden a los once modelos iniciales. Doramas está a 65 triángulos del límite de 36 000 que comprueba `tests/aspecto.test.mjs`. Revisar su barba y gorro antes de añadir más geometría. La malla del personaje requiere una llamada de dibujo. La sombra de suelo, el fondo y el tratamiento de la imagen tienen sus propios pases.

Se ha revisado el resultado en Chromium con WebGL 2 por software. Conviene medir el tiempo de GPU en un Android físico, en especial con varios interlocutores y con el desenfoque de Alta activo. Los primeros planos todavía muestran las limitaciones de las mallas base y del pelo construido con láminas. Los poros, el brillo y la difusión de la luz son aproximaciones para tiempo real.
