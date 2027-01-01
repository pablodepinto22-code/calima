# Bentor V · Piloto de tierra

[GLB ajustado de 1,83 m](https://d2ol7oe51mr4n9.cloudfront.net/user_3OEQgHyCA5sfQE6XGRGjnY85McE/03e5c7ec-8b1c-47b5-bf45-6a3116f902c9.glb) · [Paquete con visor, original y adaptación](https://d2ol7oe51mr4n9.cloudfront.net/user_3OEQgHyCA5sfQE6XGRGjnY85McE/db0bb67c-5d78-4a23-844b-869109e68f8f.zip) · [Generación original](https://d8j0ntlcm91z4.cloudfront.net/user_3OEQgHyCA5sfQE6XGRGjnY85McE/hf_20270101_095752_f9421ca9-82a1-4302-a2a7-5c60632d9296.glb)

| Cuerpo | Espalda |
| --- | --- |
| ![Bentor con chaleco de cuero](cuerpo.jpg) | ![Vista posterior](espalda.jpg) |

| Generación original | Malla ocular añadida |
| --- | --- |
| ![Ojos antes del ajuste](rostro.jpg) | ![Mirada corregida](mirada.jpg) |

Las vistas anteriores son proyecciones de la malla con albedo e iluminación difusa. [Vista frontal original](frente.jpg). El visor aplica también los materiales PBR. Las descargas residen en Higgsfield. El entorno de esta rama tiene restringido el acceso al dominio de descargas y los binarios V no están en Git. La versión IV de Blender se conserva en [Bentor.glb](../Bentor.glb).

## Revisión

Se generó una sola figura con Tripo H3.5 en Higgsfield a partir de texto, con límite de 300 000 triángulos, textura y PBR. El original contiene 299 944 triángulos, un único material y tres mapas de 2048 × 2048 de color, oclusión/rugosidad/metal y normales. El pañuelo, el chaleco marrón y las mangas remangadas identifican al piloto. El nuevo modelo tiene una cara distinta a la de la versión IV. Polvo y los coches se conservan.

El original tiene los ojos casi cerrados. La adaptación gira el frente de +X a +Z, apoya las botas en el suelo y añade la malla separable `Ojos` sobre la superficie de los párpados. Incluye 9 728 triángulos adicionales con color por vértice. La mirada es fija. Para animación facial aún hay que separar los párpados, modelar globos oculares y preparar controles de expresión. El cuerpo sigue sin esqueleto ni niveles de detalle. El juego no carga el modelo.

## Comparar sin conexión

Descomprimir el paquete y abrir `Rebufo-Bentor-V.html` en un navegador con WebGL 2. Seleccionar **Rostro** y alternar **V · Original** y **V · Corregido** para ocultar o mostrar el añadido conservando la cámara. **Abrir IV** permite elegir `Bentor.glb` de la carpeta superior del repositorio. La escala y el eje son comunes a las dos vistas de V.

Para reproducir el ajuste, guardar el original en esta carpeta como `Bentor-V-original.glb` y ejecutar `python3 mirada.py` con NumPy instalado. El script comprueba la huella SHA-256 del archivo antes de adaptar sus coordenadas y escribe `Bentor-V.glb`. Para generar el comparador desde la raíz con las [dependencias del visor](../README.md#visor-3d-sin-conexión), ejecutar el siguiente comando.

```sh
NODE_PATH=/tmp/rebufo-visor3d/node_modules node arte/higgsfield/visor/crear.cjs --bentor Rebufo-Bentor-V.html
```

El comparador incorpora las versiones disponibles al construirlo. Si carga solo IV, pulsar **Abrir V corregido** y elegir el GLB ajustado, llamado `Bentor-V.glb` dentro del paquete.
