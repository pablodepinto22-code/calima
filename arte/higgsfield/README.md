# Rebufo · Modelos de estudio

![Escena de 3D Jutsu](garaje.jpg)

[Proyecto privado de Higgsfield 3D Jutsu](https://higgsfield.ai/3d-jutsu/a522a9ef-4db5-4ca1-a5b1-25f8f10e85d1) · revisión 11. La vista del garaje y el retrato se renderizaron en Higgsfield. El perfil se renderizó en Blender a partir de la misma geometría. Quien tenga acceso al repositorio puede trabajar con los cuatro archivos independientes sin entrar en la cuenta de Higgsfield.

## Cambios desde la [primera escena](https://github.com/pablodepinto22-code/calima/tree/bfa3df3/arte/higgsfield)

![Perfil del Siroco RS](perfil.png)

Las secciones del capó continúan hasta las aletas y los arcos de rueda. Las ópticas y los conductos siguen la curvatura del frontal. Para ajustar el perfil en `garaje.py`, revisa las funciones `rail`, `hood`, `bumper` y `canopy`. Las dimensiones de las ruedas y los centros de los ejes se mantienen.

En Bentor, la forma del rostro se controla en `face`. La malla lleva pigmentación por vértice, que se conserva en el atributo `COLOR_0` del GLB. Los párpados, las cejas y la barba se ajustan a esa misma superficie. Se reconstruyeron las solapas y el cuello de la chaqueta. Los dos pilotos se apoyan de forma asimétrica y tienen los codos flexionados.

## Qué hay en cada archivo

| Modelo | Altura | Triángulos al reimportar | Elementos editables |
| --- | ---: | ---: | --- |
| [Bentor](Bentor.glb) | 1,804 m | 662 558 | Rostro, párpados, iris, cejas, barba, mechones y chaqueta de cuero |
| [Polvo](Polvo.glb) | 1,818 m | 100 226 | Calota, visor, fijaciones, guantes y mono |
| [Siroco RS](Siroco_RS.glb) | 1,312 m | 251 626 | Cupé azul, ópticas, entradas, alerón y cuatro ruedas |
| [Nácar R](Nacar_R.glb) | 1,195 m | 242 654 | GT blanco, capó, difusor, ala y cuatro ruedas |

![Detalle del modelado de Bentor](bentor.jpg)

El catálogo gratuito carecía de pilotos y cabezas humanas. Las piezas se modelaron mediante geometría propia en 3D Jutsu. Se usaron como referencias visuales los diseños de Rebufo y las proporciones de los coches de `scripts/recursos/modelos.mjs`. Esta ruta del conector solo importa recursos del catálogo. La versión de estudio de Bentor sigue siendo estilizada.

## Reproducción

`garaje.py` reúne las operaciones de modelado de la escena y genera los cuatro GLB localmente con Blender. Al ejecutarlo se sustituyen los GLB de esta carpeta. Cada uno tiene un origen propio en el suelo. El script restablece la composición después de exportar. Los siguientes comandos están probados con Blender 4.3.2 desde la raíz del repositorio.

```sh
blender -b --factory-startup --python-exit-code 1 \
  --python-expr 'import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)' \
  -P arte/higgsfield/garaje.py \
  --python-expr 'import bpy; bpy.ops.wm.save_as_mainfile(filepath=bpy.path.abspath("//Garaje.blend"), compress=True)'

blender -b --factory-startup --python-exit-code 1 \
  --python-expr 'import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)' \
  -P arte/higgsfield/verificar.py
```

La prueba reabre los cuatro archivos y comprueba su raíz, materiales, coordenadas finitas, altura y apoyo. También comprueba el apoyo de cada neumático, los cuatro pivotes, la batalla, el color por vértice del rostro y la ausencia de capas duplicadas de cara y barba. La escena usa metros, Z vertical y frente hacia −Y en Blender. Los GLB usan Y vertical y frente hacia +Z.

## Antes de integrar en carrera

- La versión jugable sigue usando sus modelos actuales. Se conservan las colisiones y la física de `js/fisica.js`. Las batallas son 2,50 m y 2,82 m. Los retrovisores, las molduras y los elementos aerodinámicos sobresalen de la carrocería.
- Los pilotos son estáticos. Hay que preparar esqueleto, pesos, postura sentada y expresiones. El pelo y la barba concentran mucho detalle. Conviene reducirlos antes de medir el coste de varios pilotos en pantalla.
- Las ruedas tienen nodos FL, FR, RL y RR como hijos directos del coche. Los discos y las pinzas están juntos en cada conjunto. Separar pinzas antes de animar el giro y verificar el sentido de los ejes locales en ambos lados. Los cristales oscuros cubren una cabina sin interior detallado.
- Los materiales del GLB conservan los colores y propiedades básicas. El relieve procedural de la piel y la ropa se conserva en Blender. Faltan UV, tangentes y mapas horneados para trasladarlo al motor. Las piezas abiertas de la carrocería y del pelo están pensadas para representación visual.
- Preparar niveles de detalle, agrupar piezas estáticas por material y comprobar las luces de freno y la carga en móvil antes de sustituir recursos del juego.
