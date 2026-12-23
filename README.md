# CALIMA

Juego original de carreras callejeras nocturnas en una isla volcánica, para navegador. Sin instalación ni proceso de build: HTML, CSS y ES Modules con Three.js.

```
npm start      # http://localhost:8080
npm run lint && npm test
```

## Estructura

- **Lógica, sin gráficos** (se prueba con Node):
  - `js/trazado.js`: circuito, consultas geométricas y trazada ideal.
  - `js/fisica.js`: conducción, derrape, nitro, muros y choques. Incluye las fichas de los coches.
  - `js/piloto.js`: rivales. Conducen con los mismos mandos y la misma física que el jugador.
  - `js/carrera.js`: modos, salida, vueltas, posiciones y puntuación de derrape.
- **Dibujo** (lee la partida, nunca la modifica):
  - `js/escena.js`: une mundo, coches, luces y calidades (baja, media, alta).
  - `js/terreno.js`, `js/carretera.js`, `js/entorno.js`: relieve, calzada, ciudad, puerto, túnel, puente, mar, cielo y volcán. Todo se genera por código con semilla fija.
  - `js/coche-malla.js`: carrocerías (`CARROCERIAS`) y pinturas (`PINTURAS`).
  - `js/materiales.js`, `js/texturas.js`, `js/luces.js`: calima, materiales PBR, texturas y luz horneada por vértice.
  - `js/posproceso.js`: reflejos en pantalla, resplandor, desenfoque de movimiento y tono.
  - `js/efectos.js`, `js/camara.js`: humo, huellas, chispas, ceniza y cámaras.
- **Partida**: `js/principal.js` (menú y bucle), `js/entrada.js` (teclado, mando y táctil), `js/sonido.js` (sintetizado), `js/marcador.js`.
- `js/three.min.js`: Three.js 0.187 (licencia MIT en `js/three-LICENSE.txt`) recortado con `scripts/three-entrada.js`.

## Controles

| Acción | Teclado | Mando |
| --- | --- | --- |
| Acelerar, frenar, girar | Flechas o WASD | RT, LT, palanca |
| Derrape | Espacio | A o RB |
| Nitro | Mayús o N | B o X |
| Cámara, mirar atrás | C, B | Y, LB |
| Volver a la pista, pausa, sonido | R, P, M | Select, Start |

En pantalla táctil el gas es automático.

## Estado

- [x] Fase 1: conducción, circuito, rivales, gráficos y sonido.
- [ ] Fase 2: interfaz definitiva, garaje y personalización.
- [ ] Fase 3: historia, personajes y música.
