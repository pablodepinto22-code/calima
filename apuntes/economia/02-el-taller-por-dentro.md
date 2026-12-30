# 02 · El taller por dentro

[Las cuentas de Candelaria](README.md) · **Propuesta de diseño**

## Saber cuánto falta antes de firmar

En la Explanada se marca un coche y, si se quiere, una preparación. Candelaria da una copia del presupuesto. Guaci lleva la otra en la guantera. **Marcar el objetivo cuesta cero**. Puedes borrar la hoja, gastar el dinero en otra cosa o ganar el coche por el camino. La cantidad pendiente se vuelve a calcular con lo que realmente tienes.

> **SIROCO RS · Encargo de Guaci**<br>
> Coche 38.500 · Preparación a II 12.950 · Turno de Brezo −4.650<br>
> **Total 46.800** · En la bolsa 45.000 · **Faltan 1.800**<br>
> Queda una primera victoria de 1.800 en El Lagar.<br>
> **Ver en el mapa** · **Cambiar el encargo** · **Seguir ahorrando**

El ejemplo supone que queda un rival ordinario abierto en El Lagar y que ya se ha obtenido el turno de Brezo. Si hay una defensa urgente, la hoja espera. Si se elige un crono, enseñar también la plata. Si hacen falta dos victorias, que se vean los dos premios. Las sugerencias excluyen apuestas, cobros futuros, escuela ya pagada y coches que haya que vender. La cifra nunca promete que se va a ganar.

### El coche que ya viene de camino

La ficha de un modelo de jefe avisa antes de comprar. Desde que se conoce al jefe, muestra el nombre y lo que pasará con el duplicado. Antes basta «También se puede ganar en la isla». Si está retenido por un teniente, la primera opción es localizarlo y recuperarlo.

**En la Explanada, al mirar un Alisio antes de vencer a Nira**

**Guaci** — ¿Quieres que te lea cuánto sale o cuánto te vas a gastar de verdad?

**Tú** — ¿Cuánto me va a costar tenerlo hoy?

**Guaci** — Setenta y seis mil. El día que le ganes a Nira vuelven treinta y ocho. Y las piezas que le pongas hoy te las iba a poner ella.

**Tú** — Quedan cuatro bandas.

**Guaci** — Pues eso es lo que estás comprando. Cuatro bandas con él.

*Usar la última pareja de frases solo si quedan cuatro. Evitar revelar por qué Nira tiene ese coche antes de que lo cuente el guion.*

Al ganar el Alisio de la primera noche se conserva la preparación completa. Un objetivo de compra cumplido por premio se cierra sin cobrar. Si aún quedan mejoras pendientes en otro modelo ganado, se conserva solo esa parte del encargo. El Drago se busca en el mapa de atajos y el Timanfaya se gana a Polvo. Sus valores de referencia sirven para calcular piezas y riesgo, nunca para ofrecerlos en venta.

## Qué cobra Candelaria

Conservar precios de compra, físicas, efectos y cinco niveles por apartado. En 0.54 el valor íntegro del coche encarece cada pieza, incluso en un coche que nadie vende. Propongo mantener la tarifa hasta 26.000 y contar solo el **35 % del exceso** al presupuestar la mecánica. El valor del coche para una apuesta sigue siendo el de catálogo.

1. Tomar el precio de referencia del modelo. Hasta 26.000 se usa entero. Por encima, usar `26.000 + 0,35 × (precio − 26.000)`.
2. Multiplicar el precio base del apartado por el factor del nivel que se instala y por `0,7 + valor ajustado / 26.000`.
3. Redondear **cada instalación** al múltiplo de 50 más próximo, con empates hacia arriba. Sumar solo los niveles que faltan. En una misma factura se puede subir varios niveles pagando los intermedios.

| Apartado | Motor | Turbo | Frenos | Neumáticos | Dirección |
| --- | ---: | ---: | ---: | ---: | ---: |
| Base | 900 | 700 | 600 | 800 | 650 |

| Nivel de destino | I | II | III | IV | V |
| --- | ---: | ---: | ---: | ---: | ---: |
| Factor para cualquier apartado | 0,7 | 1,2 | 1,8 | 2,6 | 3,6 |

**Ejemplo.** El valor ajustado del Siroco es 30.375. Motor III cuesta 3.050 si ya tiene motor II. Al devolver Tino ese nivel, la línea sale como «Montado por Tino · 0» y desaparece del total pendiente.

### Tarifas de los 17 coches

Costes **acumulados desde serie** para los cinco apartados juntos. La columna de referencia queda fuera de la preparación. Las tres columnas de propuesta se leen por separado, antes de aplicar ayuda. «V actual» permite comparar con 0.54. La última columna es la nota de serie y a tope, calculada por el juego.

| Modelo | Referencia | II propuesta | III propuesta | V propuesta | V actual | Nota |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Cernícalo 16 | 2.500 | 5.450 | 10.700 | 28.700 | 28.700 | 4 → 27 |
| Jameo Spyder | 7.000 | 6.700 | 13.050 | 34.950 | 34.950 | 13 → 37 |
| Pardela 24 | 10.500 | 7.650 | 14.950 | 40.000 | 40.000 | 18 → 43 |
| Tabaiba GT4 | 14.500 | 8.700 | 16.950 | 45.350 | 45.350 | 22 → 48 |
| Malpaís V8 | 19.500 | 10.000 | 19.550 | 52.400 | 52.400 | 28 → 55 |
| Perenquén RS | 24.000 | 11.200 | 21.900 | 58.650 | 58.650 | 30 → 57 |
| Sabina SW | 29.000 | 12.050 | 23.500 | 62.800 | 65.550 | 33 → 60 |
| Guirre GT | 35.000 | 12.600 | 24.550 | 65.800 | 73.900 | 37 → 65 |
| Siroco RS | 38.500 | 12.950 | 25.250 | 67.500 | 78.750 | 40 → 68 |
| Cardón DT | 42.000 | 13.250 | 25.800 | 69.250 | 83.500 | 41 → 69 |
| Mencey GT | 50.000 | 14.050 | 27.350 | 73.150 | 94.800 | 45 → 74 |
| Hubara GTR | 60.000 | 14.950 | 29.100 | 77.950 | 108.700 | 50 → 80 |
| Drago · atajos | 65.000 | 15.450 | 30.050 | 80.350 | 115.550 | 51 → 81 |
| Alisio LM | 76.000 | 16.500 | 32.100 | 85.850 | 131.050 | 57 → 87 |
| Nácar R | 87.000 | 17.400 | 34.000 | 91.050 | 146.150 | 60 → 91 |
| Garoé | 98.000 | 18.500 | 36.000 | 96.400 | 161.600 | 62 → 93 |
| Timanfaya · Polvo | 160.000 | 24.250 | 47.300 | 126.600 | 247.650 | 69 → 100 |

**Decisión en la primera mitad.** Un Pardela a II tiene nota 28, la misma que un Malpaís de serie. Cuando Doramas entrega el Malpaís, merece la pena probar los dos antes de volver a gastar. La ficha permite comparar frenada, giro, aceleración y punta. Los tenientes y jefes adaptan su coche al tuyo. Subir cinco puntos de nota no garantiza cinco puntos de ventaja.

**Decisión después de Nira.** El Alisio a V tiene nota 87. Subir el Garoé hasta III cuesta 36.000 y lo deja en 81. Mostrarlo antes de pagar evita recomendarlo como mejora automática. Un Garoé a V llega a 93. Terminarlo desde III cuesta otros 60.400. El objetivo puede ser conducir algo distinto ahora o ahorrar para superar al Alisio más adelante.

## Una tarde en el taller

Al ganar el hilo se reúnen los tenientes de esa banda a quienes perdonaste sin haberles cobrado antes en esa temporada. Ofrecen **un trabajo conjunto por banda**. Se guarda la lista de nombres en la copia azul. Su aportación es aproximadamente la mitad de lo que habría pagado cada uno en efectivo, redondeada por persona a 50.

| Banda | Ayuda por persona | Ayuda si vienen tres | Factura mínima para aprovechar a los tres |
| --- | ---: | ---: | ---: |
| Risco Vivo | 800 | 2.400 | 4.800 |
| Bajamar | 1.250 | 3.750 | 7.500 |
| Brezo | 1.550 | 4.650 | 9.300 |
| Picón | 1.750 | 5.250 | 10.500 |
| Los Alisios | 2.350 | 7.050 | 14.100 |
| Kilómetro Cero | 2.750 | 8.250 | 16.500 |

- La invitación se gana al cerrar por primera vez esa banda con al menos una persona elegible. Si nadie puede venir, queda abierta la posibilidad de ganarla otra temporada. Una vez emitida, conserva sus nombres y su importe hasta usarla. Cada banda ofrece como máximo un turno por partida.
- Se aplica voluntariamente en una factura de mecánica de un solo coche. La preparación debe costar al menos el doble de la ayuda. Por debajo de esa cifra se indica cuánto falta y se guarda la invitación. Se puede comprar la pieza suelta a precio normal. Un turno por factura, sin cambio en metálico.
- Al comprar un coche con preparación, el descuento afecta solo a las piezas. La hoja separa los dos conceptos y enseña el saldo resultante. Al confirmar, todo el encargo se paga y se monta de una vez. Si el saldo o las piezas han cambiado, se pide revisar el total antes de cobrar.
- El turno puede esperar al Timanfaya o al siguiente año. Una apuesta perdida, una visita al taller o cancelar una vista previa no lo gastan. Los nombres de la copia son los de quienes se comprometieron aquel día, aunque el siguiente año los tenientes cambien de barrio.
- Se mantienen la pintura gratuita, la restauración del Cernícalo por 500 y las piezas estéticas compartidas una vez compradas. La mano de obra de los tenientes se destina a la preparación. Quien se queda sin dinero sigue teniendo coche, taller y carreras.

**Límite económico.** Seis facturas admiten un ahorro máximo de 31.350 con los dieciocho perdones. Los dieciocho cobros dan 62.400 en efectivo además de lo que suceda en las defensas. El turno tiene que ser lo bastante útil para recordarlo y lo bastante pequeño para seguir dudando delante de Rayco.

## Una partida con las facturas a la vista

Ruta corta del [primer cuaderno](01-de-flores-a-polvo.md), con los mismos resultados deportivos, todos los perdones y los frenos de 350. Ahora cambiamos de coche. El saldo de entrada ya incluye la prueba y las devoluciones de ese momento. «Trabajo» excluye el precio del coche.

| Cuándo | Saldo de entrada | Coche comprado | Trabajo | Turno aplicado | Saldo al salir |
| --- | ---: | ---: | ---: | --- | ---: |
| Yaiza · Pardela a II | 12.550 | Ganado | 7.650 | Risco −2.400 | **7.300** |
| Doramas · Malpaís a II | 31.820 | Ganado | 10.000 | Bajamar −3.750 | **25.570** |
| Ubay · Siroco a II | 50.170 | 38.500 | 12.950 | Brezo −4.650 | **3.370** |
| Tino · Siroco a IV | 31.090 | Ya es tuyo | 26.950 | Picón −5.250 | **9.390** |
| Nira · Guardar el turno | 46.290 | Alisio ganado | 0 | Pendiente | **46.290** |
| Arminda · Garoé a III | 89.340 | Ganado | 36.000 | Cero −8.250 | **61.590** |
| Polvo · Timanfaya a V | 131.590 | Ganado | 126.600 | Alisios −7.050 | **12.040** |

Para reproducir las devoluciones, se gana a Yaiza con el Cernícalo, a Doramas con el Pardela y a Ubay con el Malpaís. Se lleva el Siroco ante Tino, Nira y Arminda. Tino sube el motor de II a III antes de presupuestar el IV. Arminda lleva la dirección del Siroco a V. El Alisio está disponible aunque hayas decidido guardar el turno. Puedes usarlo en las carreras intermedias.

**El momento en que cambia la partida está en Brezo.** Con la tarifa actual y las dos primeras compras quedarían 44.020. Para el Siroco a II faltarían 9.530. Con la propuesta sales de Brezo conduciéndolo. Conservar el Malpaís y ahorrar para el Nácar también es viable. La hoja se puede cambiar en cualquier momento.

### La última factura

*Si guardaste el turno de Los Alisios para después de la Vuelta, Nira entra al taller con una caja de tornillos y la guía de un asiento.*

**Tú** — El asiento de este no se mueve.

**Nira** — El tuyo tampoco se movía cuando yo me sentaba.

*Guaci se sienta. Clava los dos pies en el suelo. Suena un clic.*

**Guaci** — Un agujero más atrás. Y ahora prueba tú.

*Candelaria vuelve la hoja. En el reverso dibuja dos rayas a distintas alturas. Junto a cada una escribe un nombre.*

**Candelaria** — La próxima vez que me digan que el coche está a punto voy a preguntar para quién.

[Siguiente · Lo que te juegas](03-lo-que-te-juegas.md)
