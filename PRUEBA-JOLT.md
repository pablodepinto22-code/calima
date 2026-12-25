# Prueba: Jolt Physics para los objetos que se rompen

Rama de prueba, no se junta con `main`. Usa el paquete oficial `jolt-physics` 1.1.2 (MIT) en WebAssembly y solo mueve las piezas sueltas (`js/fisica-jolt.js`); la conducción y lo que decide qué se rompe no cambian.

| | Sistema propio | Jolt |
|---|---|---|
| Descarga añadida (comprimida) | 0 | 0,88 MB |
| Tiempo por paso, 45 piezas de andamio (mediana / p95) | 0,08 / 0,19 ms | 0,47 / 1,05 ms |
| Peor paso, con una pila de troncos | 4,4 ms | 27 ms (al crear el suelo de alrededor) |
| Piezas metidas unas en otras tras caer tres andamios | 168 parejas, hasta 0,30 m | 3 parejas, hasta 0,05 m |
| Lo mismo con los troncos | 96 parejas, hasta 0,75 m | 59 parejas, hasta 0,21 m |
| Pruebas de `roturas`, `golpes` y `orilla` | todas | fallan 4 |

Medido en Node, en un ordenador; en un móvil será más lento con los dos.

**Decisión: no se queda.** Apila mucho mejor, pero casi siempre cuesta entre 4 y 40 veces más por paso, según el objeto, da un tirón al crear el suelo, pesa casi el doble que todo el código del juego y habría que rehacer la caída de farolas y árboles. En las fotos a la altura de la pista no se distinguen.
Lo que sí se aprovecha en `main` es la medida: nuestras piezas quedaban metidas unas en otras, y eso se corrige con código propio.

Para repetirla: `node scripts/prueba-jolt/jolt1.mjs isla andamio` y `node scripts/prueba-jolt/solapa.mjs isla andamio`.
