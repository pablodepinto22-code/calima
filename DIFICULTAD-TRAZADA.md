# Mejora de dificultad por trazada y conducción (`dificultad-trazada`)

Rama aislada sobre `main` (`1078f69`, Rebufo 0.54) lista para revisar y mezclar. **No modifica `package.json`, `build.gradle`, `trabajador.js`, `CREDITOS.md` ni `APUNTES.md`** para evitar conflictos al mezclar.

## Qué se ha cambiado y por qué

### 1. Trazada ideal real fuera-dentro-fuera (`js/trazado.js`)
- `crearTrazada()` sustituía la trazada por una cuerda elástica entre bordes, que minimizaba distancia pero **empeoraba la curvatura máxima entre un 30 % y un 58 %** al pegarse siempre al interior (sin abrirse antes del vértice).
- Ahora usa relajación biharmónica multiescala (minimiza $\int \kappa^2\,ds$ cerca de las curvas para trazar **fuera → vértice interior → salida abierta**, y vuelve a tensión recta en tramos largos para no serpentear), respetando siempre los bordillos (`t.izq`/`t.der`) y el arcén limpio en pistas sin plano.
- Se exporta `curvaturaLinea(t, d)` para calcular la curvatura geométrica real de cualquier trazada individual.
- La guía del suelo (`js/guia.js`) hereda automáticamente esta trazada ideal.

### 2. Física y coche 100 % idénticos al jugador (`js/fisica.js`, `js/piloto.js`, `js/carrera.js`)
- **Cero trampas en recta ni en ficha:** `aprender()` devuelve `m` **sin modificar ni un solo dato** (ni `potencia`, ni `punta`, ni `traccion`, ni `agarre`, ni `giro`, ni `frenada`, ni `empuje`, ni `gasto`).
- Los rivales de carrera corren con la **misma física de conducción que el jugador** (incluido `viveza`, pérdida por roce al girar `ROCE_GIRO`, giro en frenada y respuesta de dirección), manteniendo la optimización de suspensión de una rueda por paso (`mandos.rival`) para no subir el gasto de CPU en móvil. El tráfico (`firme: true`) no cambia.
- **Sin goma al alza:** `DUREZA.empuja = 0`, `goma <= 1` en todos los modos y `relaja` desaparece con el avance (y es `0` en jefes y Polvo). Nadie corre por encima de su coche ni de su destreza.

### 3. La dificultad sale de cómo trazan y conducen (`js/piloto.js`)
Cada piloto calcula su propia trazada `p.d`, su curvatura `p.k` y su perfil `p.v` según `habil(destreza)` (de `0` en `0.84` a `1` en `1.14`):
- **Trazada propia (`p.d`, `p.k`):** un novato usa ~20 % del ancho fuera-dentro-fuera, deja casi 3 m de margen y gira algo tarde (mayor curvatura real → menos velocidad de paso). Al subir de nivel aprovechan progresivamente todo el ancho, apuran el vértice y reducen el desvío de carril hasta clavar la trazada óptima al 100 % al final.
- **Frenada, agarre y salida de curva:** el perfil `p.v` tiene en cuenta aerodinámica, peralte, pendiente y círculo de agarre real; los novatos frenan antes, sueltan más en giro y dudan al acelerar, mientras los niveles altos apuran la frenada combinada, anticipan la curvatura al volante y salen a fondo desde el vértice.
- **Turbo, rebufo, adelantamientos y atajos:** los pilotos avanzados sueltan el turbo al salir de curva sin secar el depósito (evitando `PAUSA_SECO`), buscan la estela solo en rectas de verdad (`< 26 m`, sin romper su trazada en curvas rápidas), salen a adelantar cuando hay carril libre en vez de frenar a distancia detrás de un coche más lento, no se sabotean empujando en plena zona de frenada y usan la velocidad real de su propio coche (`pasaje(p, A)[0]`) al comprobar si entran a un atajo (evitando falsos abortos con coches rápidos).

### 4. Subida progresiva real en la campaña (`js/conquista.js`, `js/carrera.js`, `js/marcas.js`, `scripts/persona.mjs`)
En la 0.54 las bandas estaban planas (`mano` de `1.03` en Risco a `1.00` en Kilómetro Cero, y todos los jefes empatados en `h ≈ 0.92–0.93`). Ahora el nivel crece de forma continua de principio a fin:

| Etapa | Tropa (`destreza` / `habil`) | Teniente | Jefe |
|---|---:|---:|---:|
| Risco Vivo (Yaiza) | `0.923` (`0.28`) | `1.007` (`0.56`) | `1.046` (`0.69`) |
| Bajamar (Doramas) | `1.011` (`0.57`) | `1.039` (`0.66`) | `1.073` (`0.78`) |
| Brezo (Ubay) | `1.039` (`0.66`) | `1.072` (`0.77`) | `1.085` (`0.82`) |
| Picón (Tino) | `1.067` (`0.76`) | `1.091` (`0.84`) | `1.098` (`0.86`) |
| Los Alisios (Nira) | `1.089` (`0.83`) | `1.111` (`0.90`) | `1.117` (`0.92`) |
| Kilómetro Cero (Arminda) | `1.107` (`0.89`) | `1.126` (`0.95`) | `1.129` (`0.96`) |
| Ciudad Circuito (`final.*`) | — | — | `1.135` (`0.98`) |
| La Vuelta de Calima (Polvo) | — | — | `1.140` (`1.00`) |

- Recalculadas las marcas de contrarreloj en `js/marcas.js` con `node scripts/marcas.mjs` y ajustado `HOLGURA` de puertas (`1.16`) al nuevo ritmo.

## Comparativa medida con el mismo coche (v0.54 vs nueva rama)

Tiempos en solitario con el **mismo coche sin modificar** y `0` muros tocados:

| Circuito y coche | Mejor rival v0.54 (`d=1.10`) | Nuevo Novato (`h=0.07`) | Nuevo Brezo (`h=0.63`) | Nuevo Jefe (`h=0.93`) | Nuevo Polvo (`h=1.00`) | Mejora tope vs v0.54 |
|---|---:|---:|---:|---:|---:|---:|
| `flores` (2v, Cernícalo +1) | 115,09 s | 134,60 s | 115,68 s | 109,88 s | **109,02 s** | **-6,07 s** |
| `campanario` (2v, Perenquén +2) | 109,31 s | 125,39 s | 108,58 s | 103,34 s | **102,42 s** | **-6,89 s** |
| `cristal` (2v, Mencey +2) | 113,76 s | 123,34 s | 107,63 s | 102,11 s | **101,13 s** | **-12,63 s** |
| `isla` (1v, Alisio +3) | 93,47 s | 108,34 s | 91,64 s | 87,20 s | **86,28 s** | **-7,19 s** |
| `gran` (1v, Timanfaya +4) | 119,27 s | 133,98 s | 118,52 s | 113,47 s | **113,28 s** | **-5,99 s / vuelta** |

- **Igualdad en recta (los 17 coches, 5 s con turbo):** diferencia máxima `< 0,022 m` (solo el muestreo de suspensión por rueda; velocidad y ficha idénticas).
- **Equilibrio en carrera real (sin activar apoyo del compañero):**
  - Estreno (`flores.1`, Cernícalo +1): jugador medio gana ajustado (`+10 m`).
  - Primer jefe (`cara:risco`, Yaiza): con coche base (+1) gana Yaiza; con mejoras (+3) un jugador medio ya puede vencerla (`+33 m`).
  - Último jefe (`cara:cero`, Arminda): jugador medio cae por `-254 m`; buen jugador (`0,75`) gana ajustado (`+32 m`); experto (`1,0`) por `+69 m`.
  - Final (`vuelta`, Polvo, 2 vueltas en `gran`): jugador medio cae por `-1210 m`; buen jugador (`0,75`) cae por `-274 m`; solo una conducción casi perfecta (`1,0`) lo supera (`+45 m`).

## Archivos tocados

- `js/trazado.js` — `crearTrazada()` biharmónica fuera-dentro-fuera y `curvaturaLinea()`.
- `js/fisica.js` — exporta `VIVO_DEPRISA` y añade soporte limpio a `mandos.rival` (misma física que el jugador con suspensión económica).
- `js/piloto.js` — trazada propia por nivel, perfil de velocidad con física exacta sin alterar el coche, dirección con anticipación de curvatura, frenada/gas/turbo progresivos, adelantamientos/rebufo limpios, entrada a atajos según el coche propio y sin goma al alza.
- `js/carrera.js` — `DUREZA.empuja = 0`, `relaja` decreciente con el avance, firma asignada antes de `aprender()`, `HOLGURA = 1.16` y `RIVALES` reordenados.
- `js/conquista.js` — curva progresiva de `BANDAS[].mano`, `nivel`, jefes, Ciudad Circuito y Polvo (`1.14`).
- `js/marcas.js` — marcas de contrarreloj recalculadas con `scripts/marcas.mjs`.
- `scripts/persona.mjs` — `experto` alineado con la escala `0.84..1.14`.
- `tests/trazada.test.mjs` — nuevas pruebas de igualdad en recta en los 17 coches, trazada fuera-dentro-fuera, tiempos monótonos sin muros y progresión continua de campaña.

## Comprobación

- `npm run lint`: correcto.
- `npm test`: `284/284` pruebas en verde.
- `npm run portatil`: `REBUFO.html` generado correctamente (y borrado tras comprobarlo).
