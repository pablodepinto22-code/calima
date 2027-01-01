# Rebufo · Modelos de estudio IV y Bentor V

[**Bentor V** · Ver el nuevo piloto, comparar los ojos y descargar las dos mallas](bentor-v/README.md). La escena inferior conserva la versión IV.

![Bentor y Polvo entre el Siroco RS y el Nácar R](estudio.png)

La versión IV de los pilotos está en esta carpeta y en el visor local. La [escena privada en Higgsfield 3D Jutsu](https://higgsfield.ai/3d-jutsu/a522a9ef-4db5-4ca1-a5b1-25f8f10e85d1) conserva la [versión III](garaje.jpg), revisión 15. El editor gratuito no permite importar las nuevas mallas. La [versión anterior](https://github.com/pablodepinto22-code/calima/tree/395c75a/arte/higgsfield) permite comparar los archivos.

Los cuatro GLB se abren por separado, con el origen en el suelo. La versión jugable sigue utilizando sus recursos anteriores. La primera geometría del garaje se modeló en 3D Jutsu. La exportación en Blender incorpora la anatomía nueva y el atlas de materiales de Rebufo. Los coches se conservan exactamente como en la versión III.

| Descargar | Altura | Triángulos al reimportar | Elementos editables |
| --- | ---: | ---: | --- |
| [Bentor](Bentor.glb) | 1,833 m | 618 507 | Sombrero, barba corta, pañuelo, camisa, chaleco de cuero y botas |
| [Polvo](Polvo.glb) | 1,803 m | 168 600 | Casco, visor, guantes y mono oscuro con bandas en los hombros |
| [Siroco RS](Siroco_RS.glb) | 1,312 m | 264 324 | Pintura azul petróleo, butacas tapizadas, parabrisas y llantas de radios dobles |
| [Nácar R](Nacar_R.glb) | 1,195 m | 258 256 | Pintura plata, arneses rojos, techo oscuro y ala trasera |

## Pilotos

[Ver los dos pilotos de cuerpo entero](pilotos.png)

| Bentor III | Bentor IV |
| --- | --- |
| ![Rostro anterior](anterior/rostro-III.png) | ![Nueva anatomía](rostro.png) |

Los dos retratos comparten cámara y luces de estudio. La nueva malla de Bentor adapta la cabeza y los ojos de la base HM08. Se modelaron el contorno mandibular, la tensión del entrecejo y los pliegues alrededor de la nariz y debajo de los ojos. Hay mapas de piel y ojos, pigmentación por vértice, cejas, barba y patillas con fibras de geometría real. El pañuelo se estrecha en la nuca.

Las manos de ambos usan anatomía continua, con dedos en semiflexión. Polvo conserva el casco cerrado y los guantes. Cambian la inclinación del casco, el reparto del peso y la caída de los brazos. Las dos figuras son estáticas y pueden presentar cruces entre prendas en planos muy cercanos. El visor usa WebGL y la iluminación cambia respecto a los renders de Cycles.

[Recursos CC0 y procedencia de las mallas y texturas](anatomia/FUENTES.md)

## Coches

[Ver el Siroco RS](siroco.png) · [Ver el Nácar R](nacar.png)

Se abrió la carrocería bajo los cristales para alojar dos butacas, volante, palanca, salpicadero, consola y barras de refuerzo. Las llantas, el dibujo de los neumáticos y la parrilla también cambiaron. Las ruedas siguen en los nodos FL, FR, RL y RR y mantienen las batallas de 2,50 m y 2,82 m. Los retrovisores y los elementos aerodinámicos sobresalen de la carrocería.

## Reproducción

`garaje.py` reproduce la construcción por etapas de la escena. Al final llama a `anatomia/pilotos.py`. Por defecto solo sustituye los dos GLB de los pilotos. Para exportar los coches también se puede añadir `-- --todos` al final del comando. El atlas se lee desde `recursos/gente/materiales.png` y también puede estar junto al script. El código de exportación y reimportación se ha probado con Blender 4.3.2. Ejecutar desde la raíz del repositorio.

```sh
blender -b --factory-startup --python-exit-code 1 \
  --python-expr 'import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)' \
  -P arte/higgsfield/garaje.py \
  --python-expr 'import bpy; bpy.ops.wm.save_as_mainfile(filepath=bpy.path.abspath("//Garaje.blend"), compress=True)'

blender -b --factory-startup --python-exit-code 1 \
  --python-expr 'import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)' \
  -P arte/higgsfield/verificar.py
```

Para reproducir el rostro de Bentor, los pilotos y la escena conjunta, usar una compilación con Cycles y OpenImageDenoise. Los renders de estudio se hicieron con Blender 5.3.1.

```sh
blender -b Garaje.blend --python-exit-code 1 -P arte/higgsfield/estudio.py
```

La prueba de reimportación comprueba dimensiones, origen, coordenadas, apoyo, pivotes, batallas, butacas, llantas, volante, transparencia y presencia de texturas. En los pilotos valida que existan manos continuas. En Bentor verifica la pigmentación, los ojos, sus UV y la barba. Blender usa metros, Z vertical y frente hacia −Y. Los GLB usan Y vertical y frente hacia +Z.

## Visor 3D sin conexión

En el ZIP, abrir `Rebufo-Visor-IV.html` directamente en un navegador con WebGL 2. El archivo incluye los cuatro modelos y sus texturas. Al abrirlo se muestra Bentor. Arrastrar para girar y usar la rueda o dos dedos para acercar. El segundo botón de cámara enfoca el habitáculo, el rostro o el casco según el modelo. «General» recupera el encuadre inicial.

Para generar el HTML desde la raíz del repositorio con Node.js, ejecutar lo siguiente. Solo la instalación de dependencias requiere conexión.

```sh
npm install --prefix /tmp/rebufo-visor3d --ignore-scripts --no-audit --no-fund three@0.180.0 esbuild@0.25.12
NODE_PATH=/tmp/rebufo-visor3d/node_modules node arte/higgsfield/visor/crear.cjs Rebufo-Visor-IV.html
```

Las rampas procedurales de Blender se desconectan temporalmente al exportar. Así las prendas sin mapa conservan su color medio en glTF. La prueba de reimportación comprueba también que estas prendas no aparezcan blancas.

## Antes de integrar en carrera

- Preparar esqueletos, pesos, postura sentada y expresiones. Los dos pilotos son estáticos.
- Reducir polígonos, agrupar piezas por material y preparar niveles de detalle. Los cuatro modelos de estudio juntos superan el millón de triángulos.
- Separar las pinzas de los discos antes de animar las ruedas. Verificar el giro a ambos lados, las luces de freno y la ordenación de transparencias en el motor.
- Medir memoria y tiempo por fotograma en móvil. Las colisiones y la física de `js/fisica.js` siguen intactas.
