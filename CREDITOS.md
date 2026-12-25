# Créditos y licencias

Rebufo es un juego original: islas, circuitos, coches, nombres, rótulos, marcador e icono son propios. Estos son los recursos de otras personas que usa, todos con licencia libre.

| Recurso | Autoría | Licencia | Dónde y qué se ha cambiado |
| --- | --- | --- | --- |
| Rocas escaneadas `boulder_01`, `namaqualand_boulder_02`, `namaqualand_boulder_04`, `namaqualand_boulder_05`, `rock_moss_set_01` | [Poly Haven](https://polyhaven.com) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) | `recursos/plantas/rocas.bin`. Solo la forma, simplificada |
| Prototipo de coche sin marca [CarConcept](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept) | Khronos Group, sobre un modelo de Unity Fan de dominio público | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | `recursos/coches/rueda.bin`: solo el neumático, el disco y la pinza de freno, simplificados |
| [Three.js](https://threejs.org) | Autores de Three.js | MIT (`js/three-LICENSE.txt`) | `js/three.min.js`. Recortado |
| Descompresor de mallas [meshoptimizer](https://github.com/zeux/meshoptimizer) 1.3 | Arseny Kapoulkine; la versión en JavaScript puro, Jasper St. Pierre | MIT (`js/meshopt-LICENSE.txt`) | `js/meshopt_decoder.js` y `js/meshopt_decoder_reference.js`. Solo cambia el nombre del primero |
| Letra [Saira Extra Condensed](https://github.com/Omnibus-Type/Saira) | The Saira Project Authors | SIL OFL 1.1 (`recursos/letra/LICENSE.txt`) | `recursos/letra` |
| Grabaciones de motor `racing-car-engine-sound-loops` | [domasx2](https://opengameart.org/content/racing-car-engine-sound-loops) | CC0 | Referencia para el timbre de los motores de `recursos/sonidos.bin`, que se calculan |
| Golpes, roturas, cristal, chapoteo y arranque: `car-sound-effects-pack-low-quality`, `metal-impact-sounds`, `75-cc0-breaking-falling-hit-sfx`, `100-cc0-sfx`, `100-cc0-sfx-2`, `crash-collision`, `glass-break` | GGBotNet, BMacZero, rubberduck, qubodup y Till Behrend, en [OpenGameArt](https://opengameart.org) | CC0 | `recursos/sonidos.bin`. Recortados, filtrados y mezclados por capas |

Las ocho carrocerías, las llantas y los vinilos son diseños propios (`scripts/recursos/modelos.mjs`, `js/llantas.js`, `js/vinilos.js`), igual que los objetos que se rompen. Los barrios de noche, sus fachadas, letreros y anuncios, el mapa de la isla y las bandas también son propios (`js/ciudad.js`, `js/fachadas.js`, `js/conquista.js`, `js/mapa-isla.js`).

Los suelos, las fachadas, los cielos, los árboles y las matas se pintan al arrancar con dibujos propios (`js/dibujo.js`, `js/arbolado.js`). El juego no usa fotografías.

La música es original: la composición está en `js/temas.js` y los instrumentos se sintetizan con `scripts/recursos/musica.py`, sin grabaciones de otras personas.
