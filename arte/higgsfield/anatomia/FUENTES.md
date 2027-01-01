# Anatomía de los pilotos

La base HM08, los objetivos de forma, los ojos y los mapas de piel y ojos del paquete de sistema de MakeHuman se publicaron con licencia [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Véanse las cabeceras de los archivos originales y el [catálogo de recursos](https://github.com/makehumancommunity/makehuman-static-website/blob/HEAD/content/Assets/AssetPacks/makehuman_system_assets.md). Los créditos originales incluyen a Manuel Bastioni, Data Collection AB, Joel Palmius, Jonas Hauquier y al equipo MakeHuman.

Para reproducir el archivo de mallas intermedio se requiere NumPy. Los archivos de origen proceden de [makehuman/data](https://github.com/makehumancommunity/makehuman/tree/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data). Reunir en una carpeta temporal los siguientes archivos.

- `3dobjs/base.obj`
- `targets/macrodetails/caucasian-male-young.target` y `caucasian-male-old.target` del mismo directorio
- `targets/macrodetails/universal-male-young-maxmuscle-averageweight.target` y `universal-male-old-maxmuscle-averageweight.target` del mismo directorio
- `eyes/high-poly/high-poly.obj` con el nombre `eye.obj` y `eyes/high-poly/high-poly.mhclo` con el nombre `eye`

Ejecutar `python3 /ruta/a/anatomia/preparar.py` desde esa carpeta. El archivo `anatomia.npz` contiene solo la cabeza, los ojos y las dos manos con sus caras y coordenadas UV. Las figuras del garaje se generan directamente con el archivo incluido. Se modifica la forma de la mandíbula y los párpados, se adapta la postura y se añaden los detalles de pigmentación y pelo en `pilotos.py`.

Las copias JPEG del material de MakeHuman provienen de [VRM Avatar Maker](https://github.com/ffunch/vrm-avatar-maker/tree/1435345c66da752e0e7a3b6cbae2c09bb1766c98/web/assets/textures), cuyo [inventario de licencias](https://github.com/ffunch/vrm-avatar-maker/blob/1435345c66da752e0e7a3b6cbae2c09bb1766c98/ASSETS.md) documenta los recursos CC0. `middle.jpg` corresponde a `skin_middleage_caucasian_male.jpg` e `iris.jpg` a `eye_brownlight.jpg`.
