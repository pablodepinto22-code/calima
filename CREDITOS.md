# Créditos y licencias

Rebufo es un juego original: islas, circuitos, coches, nombres, rótulos, marcador e icono son propios. Estos son los recursos de otras personas que usa, todos con licencia libre.

| Recurso | Autoría | Licencia | Dónde y qué se ha cambiado |
| --- | --- | --- | --- |
| Materiales fotográficos: `asphalt_02`, `asphalt_04`, `leafy_grass`, `forrest_ground_01`, `rock_face_03`, `gravel_floor_02`, `concrete_wall_008`, `white_plaster_02`, `clay_roof_tiles_02`, `concrete_pavement`, `pine_bark`, `palm_tree_bark`, `jolcham_oak_bark_01`, `grass_ground`, `leaves_forest_ground`, `mossy_rock`, `forest_ground_04`, `dry_ground_rocks`, `burned_ground_01`, `dark_rock_02`, `gravelly_sand` | [Poly Haven](https://polyhaven.com) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) | `recursos/tex`. Color igualado y mapas reunidos |
| Biblioteca de materiales: `concrete_wall_008`, `green_metal_rust`, `rust_coarse_01`, `brown_planks_03`, `red_brick_03`, `white_sandstone_bricks_03`, `long_white_tiles`, `box_profile_metal_sheet`, `white_plaster_02`, `volcanic_rock_tiles`, `granite_tile`, `painted_metal_shutter`, `pine_bark`, `palm_tree_bark`, `fabric_leather_02` | [Poly Haven](https://polyhaven.com) | CC0 | `recursos/tex/pbr_*` y `recursos/astc/tex/pbr_*`. Reducidos, con el color igualado y reunidos por capas |
| Cielos `kloofendal_48d_partly_cloudy_puresky`, `evening_road_01_puresky`, `kloofendal_misty_morning_puresky`, `qwantani_night_puresky`, `citrus_orchard_puresky` | [Poly Haven](https://polyhaven.com) | CC0 | `recursos/tex/cielo_*.jpg`. Solo la mitad superior. `cielo_ocaso.jpg` sale del segundo y `cielo_claros.jpg` del último, con más relieve en las nubes y otro color (`volumen` y `limpia` en `scripts/recursos/cielo.py`) |
| Árboles y arbustos escaneados `pine_tree_01`, `fir_tree_01`, `island_tree_01`, `island_tree_02`, `tree_small_02`, `quiver_tree_01`, `quiver_tree_02`, `searsia_lucida`, `searsia_burchellii`, `othonna_cerarioides` | [Poly Haven](https://polyhaven.com) | CC0 | `recursos/plantas/pinar*`, `niebla*` y `malpais*`. Láminas de ocho vistas y mallas ligeras |
| Rocas escaneadas `boulder_01`, `namaqualand_boulder_02`, `namaqualand_boulder_04`, `namaqualand_boulder_05`, `rock_moss_set_01` | [Poly Haven](https://polyhaven.com) | CC0 | `recursos/plantas/rocas.bin`. Solo la forma, simplificada |
| Plantas `dandelion_01`, `fern_02`, `flower_gazania`, `grass_bermuda_01`, `grass_medium_01`, `grass_medium_02`, `shrub_03`, `shrub_04`, `shrub_sorrel_01`, `weed_plant_02` | [Poly Haven](https://polyhaven.com) | CC0 | `recursos/plantas/matas.webp`. Convertidas en láminas |
| Prototipo de coche sin marca [CarConcept](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept) | Khronos Group, sobre un modelo de Unity Fan de dominio público | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | `recursos/coches/rueda.bin`: solo el neumático, el disco y la pinza de freno, simplificados |
| Cuerpo humano, variantes, pieles, ojos, pelo y ropa de [MakeHuman](https://static.makehumancommunity.org/) y MPFB | Data Collection AB, Joel Palmius, Jonas Hauquier y la comunidad de MakeHuman | CC0 | `recursos/gente`. Simplificados, con otras texturas y colores, y ajustados a nuestras figuras |
| Pelo `Shaggy hair`; `Polanski viking beard & moustache` en la comunidad de MakeHuman | Cortu Johnstone; Rehman Polanski | CC0 | `recursos/gente`. Simplificados |
| Monos `racing fire suit` (dos), chaqueta `hooded sweat jacket` y peinados `50s updo`, `Maxwell hair` y `braided rows`, en la comunidad de MakeHuman | Elvaerwyn | [CC BY](https://creativecommons.org/licenses/by/4.0/) (los archivos no dicen la versión) | `recursos/gente`. Simplificados, sin marcas y con otros colores |
| [Three.js](https://threejs.org) | Autores de Three.js | MIT (`js/three-LICENSE.txt`) | `js/three.min.js`. Recortado y con los cambios de `scripts/three.mjs` |
| Descompresor de mallas [meshoptimizer](https://github.com/zeux/meshoptimizer) 1.3 | Arseny Kapoulkine; la versión en JavaScript puro, Jasper St. Pierre | MIT (`js/meshopt-LICENSE.txt`) | `js/meshopt_decoder.js` y `js/meshopt_decoder_reference.js`. Solo cambia el nombre del primero |
| Letra [Saira Extra Condensed](https://github.com/Omnibus-Type/Saira) | The Saira Project Authors | SIL OFL 1.1 (`recursos/letra/LICENSE.txt`) | `recursos/letra` |
| Grabaciones de motor `racing-car-engine-sound-loops` | [domasx2](https://opengameart.org/content/racing-car-engine-sound-loops) | CC0 | Referencia para el timbre de los motores de `recursos/sonidos.bin`, que se calculan |
| Golpes, roturas, cristal, chapoteo y arranque: `car-sound-effects-pack-low-quality`, `metal-impact-sounds`, `75-cc0-breaking-falling-hit-sfx`, `100-cc0-sfx`, `100-cc0-sfx-2`, `crash-collision`, `glass-break` | GGBotNet, BMacZero, rubberduck, qubodup y Till Behrend, en [OpenGameArt](https://opengameart.org) | CC0 | `recursos/sonidos.bin`. Recortados, filtrados y mezclados por capas |

El atlas de vestuario de Rebufo (`recursos/gente/materiales.png`) se generó con OpenAI a partir de una referencia visual aportada por el usuario. Reúne cuatro muestras nuevas de piel curtida clara, cuero oscuro, tela vaquera y paño. La captura y los archivos del juego de referencia quedan fuera de la distribución.

Las muestras de rostro de `recursos/gente/bentor.png` y `recursos/gente/pigmentos.png` se generaron con OpenAI para Rebufo. La primera toma como referencia la imagen de un piloto aportada por el usuario. La segunda reúne cuatro estudios de piel. Los materiales se adaptan en tiempo real a los rostros de MakeHuman mediante `js/tez.js`.

Las treinta y siete carrocerías, las llantas y los vinilos son diseños propios (`scripts/recursos/modelos.mjs`, `scripts/recursos/modelos2.mjs`, `scripts/recursos/piezas.mjs`, `js/llantas.js`, `js/vinilos.js`), igual que los objetos que se rompen. Los barrios de noche, sus fachadas, letreros y anuncios, el mapa de la isla y las bandas también son propios (`js/ciudad.js`, `js/fachadas.js`, `js/kit.js`, `js/pueblo.js`, `js/conquista.js`, `js/mapa-isla.js`).

La fronda de las palmeras es un dibujo propio.

Las capas de detalle de árido, poro, fisuras y laca de `recursos/detalle/` son originales. Se generan con `scripts/recursos/detalle.mjs` a partir de ruido periódico y geometría procedural.

La música es original: la composición está en `js/temas.js` y los instrumentos se sintetizan con `scripts/recursos/musica.py`, sin grabaciones de otras personas.
