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
- `js/three.min.js`: Three.js 0.187 (licencia MIT) recortado con `scripts/three-entrada.js`.
