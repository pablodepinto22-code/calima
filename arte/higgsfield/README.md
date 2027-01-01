# Rebufo · Modelos de estudio III

![Bentor y Polvo entre el Siroco RS y el Nácar R](estudio.png)

[Escena privada en Higgsfield 3D Jutsu](https://higgsfield.ai/3d-jutsu/a522a9ef-4db5-4ca1-a5b1-25f8f10e85d1) · revisión 15 · [Render de Higgsfield](garaje.jpg) · [Versión anterior](https://github.com/pablodepinto22-code/calima/tree/7e4d39c/arte/higgsfield)

Los cuatro GLB se abren por separado, con el origen en el suelo. La versión jugable sigue utilizando sus recursos anteriores. La geometría se modeló en 3D Jutsu. La exportación local añade el atlas de materiales de Rebufo a varias prendas. Las vistas de estudio usan iluminación de área y reducción de ruido en Cycles. El visor de Higgsfield utiliza sus propios materiales y luces.

| Descargar | Altura | Triángulos al reimportar | Elementos editables |
| --- | ---: | ---: | --- |
| [Bentor](Bentor.glb) | 1,819 m | 429 276 | Sombrero, barba corta, pañuelo, camisa, chaleco de cuero y botas |
| [Polvo](Polvo.glb) | 1,817 m | 146 472 | Casco, visor, guantes y mono oscuro con bandas en los hombros |
| [Siroco RS](Siroco_RS.glb) | 1,312 m | 264 324 | Pintura azul petróleo, butacas tapizadas, parabrisas y llantas de radios dobles |
| [Nácar R](Nacar_R.glb) | 1,195 m | 258 256 | Pintura plata, arneses rojos, techo oscuro y ala trasera |

## Pilotos

[Ver los dos pilotos de cuerpo entero](pilotos.png)

La referencia de Meshy orientó las proporciones, la ropa por capas y el desgaste del cuero. Se conservó la identidad de Bentor y Polvo. El rostro de Bentor sigue siendo estilizado y lleva pigmentación por vértice en el atributo `COLOR_0`. La tela, las costuras y las arrugas tienen relieve geométrico y sombreado procedural. El GLB conserva el color de la piel y los mapas de las prendas con UV. El relieve fino de los materiales de Blender puede variar en otros visores.

## Coches

[Ver el Siroco RS](siroco.png) · [Ver el Nácar R](nacar.png)

Se abrió la carrocería bajo los cristales para alojar dos butacas, volante, palanca, salpicadero, consola y barras de refuerzo. Las llantas, el dibujo de los neumáticos y la parrilla también cambiaron. Las ruedas siguen en los nodos FL, FR, RL y RR y mantienen las batallas de 2,50 m y 2,82 m. Los retrovisores y los elementos aerodinámicos sobresalen de la carrocería.

## Reproducción

`garaje.py` reproduce la construcción por etapas de la escena. La tercera revisión incorpora el habitáculo, el nuevo vestuario y las UV al final del script. Al ejecutarlo se sustituyen los cuatro GLB de esta carpeta. El atlas se lee desde `recursos/gente/materiales.png` y también puede estar junto al script. El código de exportación y reimportación se ha probado con Blender 4.3.2. Ejecutar desde la raíz del repositorio.

```sh
blender -b --factory-startup --python-exit-code 1 \
  --python-expr 'import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)' \
  -P arte/higgsfield/garaje.py \
  --python-expr 'import bpy; bpy.ops.wm.save_as_mainfile(filepath=bpy.path.abspath("//Garaje.blend"), compress=True)'

blender -b --factory-startup --python-exit-code 1 \
  --python-expr 'import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)' \
  -P arte/higgsfield/verificar.py
```

Para reproducir las cuatro vistas PNG, usar una compilación con Cycles y OpenImageDenoise. Los renders de estudio se hicieron con Blender 5.3.1.

```sh
blender -b Garaje.blend --python-exit-code 1 -P arte/higgsfield/estudio.py
```

La prueba de reimportación comprueba dimensiones, origen, coordenadas, apoyo, pivotes, batallas, butacas, llantas, volante, transparencia y presencia de texturas. En Bentor verifica también la pigmentación del rostro y que la barba anterior se haya retirado. Blender usa metros, Z vertical y frente hacia −Y. Los GLB usan Y vertical y frente hacia +Z.

## Visor 3D sin conexión

En el ZIP, abrir `Rebufo-Visor-III.html` directamente en un navegador con WebGL 2. El archivo incluye las cuatro mallas y sus texturas. Arrastrar para girar y usar la rueda o dos dedos para acercar. El segundo botón de cámara enfoca el habitáculo o el rostro según el modelo. «General» recupera el encuadre inicial.

Para generar el HTML desde la raíz del repositorio con Node.js, ejecutar lo siguiente. Solo la instalación de dependencias requiere conexión.

```sh
npm install --prefix /tmp/rebufo-visor3d --ignore-scripts --no-audit --no-fund three@0.180.0 esbuild@0.25.12
NODE_PATH=/tmp/rebufo-visor3d/node_modules node arte/higgsfield/visor/crear.cjs Rebufo-Visor-III.html
```

Las rampas procedurales de Blender se desconectan temporalmente al exportar. Así las prendas sin mapa conservan su color medio en glTF. La prueba de reimportación comprueba también que estas prendas no aparezcan blancas.

## Antes de integrar en carrera

- Preparar esqueletos, pesos, postura sentada y expresiones. Los dos pilotos son estáticos.
- Reducir polígonos, agrupar piezas por material y preparar niveles de detalle. Los cuatro modelos de estudio juntos superan el millón de triángulos.
- Separar las pinzas de los discos antes de animar las ruedas. Verificar el giro a ambos lados, las luces de freno y la ordenación de transparencias en el motor.
- Medir memoria y tiempo por fotograma en móvil. Las colisiones y la física de `js/fisica.js` siguen intactas.
