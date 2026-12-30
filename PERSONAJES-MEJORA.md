# Mejora de personajes 3D realistas (rama `personajes-realistas`)

Rama preparada sobre `main` (`1078f69`, Rebufo 0.54) lista para que Claude la revise y la mezcle en `main` cuando toque. **No toca `package.json`, `APUNTES.md`, `trabajador.js` ni `build.gradle`** para que la mezcla no tenga conflictos de versión ni caché.

## Resumen de cambios

### 1. Sombreador PBR y micro-texturas reales (`js/personas.js`)
- **Carga compartida de micro-mapas**: `traerGente()` carga en paralelo `recursos/gente/micro_piel.webp` (poros y microsurcos epidérmicos) y `recursos/gente/micro_tela.webp` (sarga 2/2 tejida) con respaldo seguro 1×1 en Node (sin romper pruebas).
- **Piel humana (`TIPO.PIEL = 0`)**: elimina el mapa `PBR.cuero` que dejaba grietas de cuero en los rostros y el oscurecimiento fijo del 30 %; añade relieve fino de poros (`tMicroPiel`), dispersión subdérmica RGB (SSS) envolvente y doble lóbulo especular GGX mate-satinado.
- **Ojos realistas (`TIPO.OJO = 3`)**: sombra ambiental del párpado superior sobre la esclerótica/iris, iluminación interna cóncava del iris, doble destello húmedo corneal GGX y reflejo Fresnel de estudio/cielo sobre la normal esférica limpia.
- **Pelo, barbas y cejas (`TIPO.PELO = 2`)**: BRDF Marschner / Kajiya-Kay de doble lóbulo (cutícula `R` con energía Fresnel realista + dispersión interna `TRT` teñida) guiado por el canal **B** de desplazamiento tangente y profundidad; elimina los brillos metálicos/plateados en pelo oscuro.
- **Ropa (`TIPO.TELA = 1`) y punto (`TIPO.PUNTO = 6`)**: sustituye las rayas diagonales procedurales (`sin(h.x + h.y)`) por el relieve de sarga tejida `tMicroTela` (con proyección triplanar automática para tela procedural como capuchas y pañuelos) y brillo rasante textil tipo terciopelo/Charlie.
- **Nuevos tipos de material físico**: `TIPO.METAL (7)` (Fresnel conductor + reflejo analítico para joyería, monturas, biseles, cremalleras, hebillas y herramientas), `TIPO.CRISTAL (8)` (laca automotriz/viseras ahumadas/lentes con reflejo nítido de estudio y horizonte) y `TIPO.CUERO (9)` (`PBR.cuero` reservado a botas, guantes, cinturones y almohadillas).
- **Posturas y gestos**: ajustados `POSES.cruza`, `POSES.caderas`, `POSES.firme`, `POSES.puno` y `REALES.risa`/`normal` para evitar recortes de brazos en pecho/caderas y dar gestos más naturales.

### 2. Accesorios 3D esculpidos y composición (`js/gente.js`)
- **Casco integral GT3 (Polvo)**: calota aerodinámica con arista mandibular y alerón trasero en laca (`CRISTAL`), franjas deportivas con ribete, visera ahumada iridio curva con junta de goma (`CUERO`), pivotes laterales metálicos (`METAL`), collarete acolchado y toma frontal rebajada con 3 lamas metálicas horizontales.
- **Pañuelo del desierto (Polvo y Bentor)**: sustituye los anillos tubulares gruesos por un pañuelo/shemagh drapeado en capas de tela (`TELA`) con caída en V y puntas planas sobre el pecho.
- **Capucha asentada (Ubay)**: falda inferior ensanchada sobre los hombros para no flotar, forro interior oscuro, dobladillo fino y cordones con herretes metálicos.
- **Gafas de taller/rally (Tino)**: biseles cilíndricos de acero (`METAL`), almohadillas de cuero (`CUERO`), lentes ámbar curvos reflectantes (`CRISTAL`), puente metálico y cinta elástica plana pegada al cráneo real (`craneoR`).
- **Cascos de paddock (Guaci)**: diadema acolchada (`CUERO` + `CRISTAL`), horquillas de aluminio (`METAL`), orejeras ergonómicas lacadas y micrófono flexible con espuma (`PUNTO`).
- **Gafas (`redondas`, `sol`, `deporte`) y joyería (`aros`, `bolitas`, `piercings`)**: centradas sobre las coordenadas reales `I.ojos` y el tabique nasal, con monturas metálicas finas y lentes oscuras reflectantes.
- **Gorro de punto (`beanie`, `marinero`)**: casquete tejido ceñido al cráneo real con vuelta doblada de canalé, mejorando silueta y reduciendo ~1.800 triángulos en Doramas.
- **Composición de lámina (`pintar`)**: lectura dinámica del tamaño de baldosa de `ojos.webp` (320 px), tinte exacto de ojos violeta sobre ambos iris (Arminda), eliminación del tinte plano destructivo de `el3`, corrección de paréntesis en la densidad de barba gris/blanca, y uso dedicado de `ropa_abrigo.webp` para abrigos.

### 3. Activos regenerados y scripts reproducibles
- `scripts/recursos/gente-texturas.mjs`: genera de forma determinista (leyendo la base desde `git show main:...`) todas las texturas mejoradas en `recursos/gente/`:
  - Nuevas: `micro_piel.webp`, `micro_tela.webp`, `ropa_abrigo.webp`.
  - Mejoradas: `ojos.webp` (1600×320), `dientes.webp` (256×256), `mascaras.png` (1920×1408 reconstruida en 3D), 8 `piel_*.webp` (sin marcas de agua, balance de color en `el3`, microcontraste y calor subdérmico), 12 `pelo_*.webp` + 2 `barba_*.webp` + 3 `ceja_*.webp` + 2 `pestana_*.webp` (hebras nítidas, afro sin agujeros y canal B de desplazamiento/profundidad), 7 `ropa_*.webp` (camisa interior limpia sin rayas verticales, mono FIA acolchado, sudadera de felpa, abrigo de paño) y `zapato_*.webp` (cuero calibrado y zapatilla sin logos ni tinte verde).
- `scripts/recursos/gente-mejorar.mjs`: regenera `recursos/gente/gente.bin` (subdivisión esférica de `ojo` de 172 → 688 triángulos en alta manteniendo 172 en LOD, vuelo natural del faldón del `abrigo`, y metadatos `media`/`pieles` calibrados).

## Contratos verificados
- `npm run lint` y `npm test` pasan al 100 % (incluyendo `tests/aspecto.test.mjs`, `tests/historia.test.mjs` y `tests/afinar.test.mjs`).
- Presupuesto de triángulos respetado en todos los personajes (`< 36.000` alta, `< 18.000` LOD) y todas las combinaciones del editor.
- Cero errores ni avisos de compilación de sombreadores WebGL2 con `globalThis.calimaRevisar = 1` tanto en tarjetas (`directo: true`) como en el mundo (`directo: false`).
- `npm run portatil` empaqueta automáticamente todos los archivos nuevos de `recursos/gente/`.
- Nota para Claude al mezclar: actualizar el número de versión y la lista de `trabajador.js` si aplica en la siguiente release (los nuevos archivos estáticos añadidos en `recursos/gente/` son `micro_piel.webp`, `micro_tela.webp` y `ropa_abrigo.webp`).
