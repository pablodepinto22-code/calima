# 04 · Pruebas para Claude

[Las cuentas de Candelaria](README.md) · **Cuaderno de comprobación. Ningún cambio de juego forma parte de estos apuntes.**

Base de cálculo [Rebufo 0.54 · 1078f69](https://github.com/pablodepinto22-code/calima/tree/1078f69772b1073f54dd88852db290c8830fcac5). Si otra rama ha cambiado los precios, las carreras o el guardado, conviene volver a sacar la columna de referencia sobre ella antes de decidir las tarifas.

## Qué se ha comprobado

- Se ejecutaron en memoria las reglas de la versión de referencia con resultados de carrera fijados. Se recorrieron los **120 órdenes** posibles tras Yaiza para cada ruta de 73, 79, 85 y 91 victorias. Son 480 recorridos de saldo. También se variaron los órdenes para nueve y dieciocho cobros con defensa inmediata.
- Se calcularon aparte las nuevas facturas, los turnos de las seis bandas, la compra escalonada y los multiplicadores de temporadas. Se contrastaron los 425 precios individuales actuales con la función de taller, cinco piezas por cinco niveles en 17 coches.
- Se cotejaron las tablas de precios y saldos de estos documentos con los cálculos. También se comprobaron siete resultados ante Aday en las reglas actuales, incluido el abandono con 900 en juego.
- Pasaron los diez archivos de pruebas de referencia incluidos abajo. Cubren el juego actual. El comportamiento propuesto del menú, las apuestas, los asaltos y la migración queda pendiente de prototipo y de las pruebas de esta página.
- Las cuentas fijan puestos y medallas. Queda por medir si se consiguen con los coches indicados, qué pasa al conducir con mando o pantalla táctil y cuántos minutos exige cada compra.

## Cómo reproducir la cuenta

1. Usar la ronda 1 y una conquista nueva con semilla 7. Orden de la muestra fija por identificador interno, `risco → bajamar → brezo → picon → alisios → cero`. Para el barrido dejar `risco` al principio y permutar los otros cinco.
2. En cada banda visitar las zonas en el orden de `zonasDe`. Para cada una, tomar las pruebas de `PRUEBAS` que le pertenecen y que no llevan `manda`, por orden de definición. Ganar las dos primeras y luego `mandaDe(zona)`. Para una, dos o tres notas por banda, ganar también el tercer rival antes del teniente en la primera, las dos primeras o las tres zonas de cada banda.
3. Para cada resultado, formar `prueba`, comprobar que esté abierta y calcular `repetida` **antes** de registrar la victoria. Sumar `premio` a la bolsa mediante `ganar`. Aplicar `resolver`, después `pagar` si corresponde y decidir `tratar` cuando se toma la calle. Las devoluciones y duplicados del jefe ya pasan por el resultado de conquista. Sumarlos una segunda vez descuadra la caja.
4. Comprar frenos I del Cernícalo tras `flores.1` por 350 la primera temporada. La tabla de referencia conserva ese coche y perdona a todos. Excluir paseo, escuela, apuestas, estética y atajos. Para la ruta mixta, numerar los 18 territorios por orden de visita y cobrar en los impares. Resolver cualquier pulso en la siguiente salida, en primer lugar, antes de continuar.
5. Tras cada tres zonas ganar `cara:banda` y `duelo:banda`. Tras las seis llaves completar `FINALISIMA.pruebas` y `vuelta`. Para plata, usar puesto 2 solo cuando haya `marcas`. Para el perfil de reintentos, imponer un segundo puesto antes de la primera victoria de cada teniente. La derrota del hilo usa el resultado del hilo.
6. Para las temporadas siguientes, pasar por `otraRonda` y volver a consultar quién manda en cada zona. Conservar bolsa y coche. Al reiniciar una simulación independiente, restablecer el reparto de la primera ronda. La tarifa propuesta se calcula sobre las mismas pruebas, cambiando el multiplicador antes de redondear el bote.

**Orden de redondeo.** El bote de barrio parte del 75 % del bote de la banda. El cara a cara y el hilo toman el 100 %. Ciudad Circuito parte de 6.000. Multiplicar por el factor de temporada y redondear a la unidad. Aplicar la parte por resultado y, si corresponde, el 60 % por repetición. Redondear el resultado a 10. El reparto ordinario es 100 %, 55 %, 30 % y 10 % desde cuarto o sin medalla. El hilo usa 250 % si ganas y 20 % si pierdes. Polvo tiene su propia tabla propuesta.

### Dónde mirar en la referencia

| Duda | Archivos de lectura |
| --- | --- |
| Catálogo, precio del siguiente nivel, bolsa y premios | [economia.js](../../js/economia.js) · [opciones.js](../../js/opciones.js) |
| Reparto por ronda, devoluciones, pulsos, tratos y control | [conquista.js](../../js/conquista.js) · [escalera.js](../../js/escalera.js) |
| Salida, abandono, resultado y momento de guardar | [principal.js](../../js/principal.js) · [apuestas.js](../../js/apuestas.js) |
| Asaltos, encuentros, primas y atajos | [vida.js](../../js/vida.js) · [rodaje.js](../../js/rodaje.js) · [atajos.js](../../js/atajos.js) |
| Recomendación durante la guía y premio anunciado | [primeros.js](../../js/primeros.js) · [mapa-isla.js](../../js/mapa-isla.js) |

Para repetir las pruebas existentes desde la raíz con Node y Bash se puede usar este comando.

```sh
node --test tests/{economia,conquista,escalera,primeros,rodaje,isla-viva,calle,reto,atajos,historia}.test.mjs
```

## Qué guardar si se aprueba la propuesta

| Duración | Datos mínimos | Al cambiar de temporada |
| --- | --- | --- |
| Partida | Objetivo opcional de coche y niveles. Por banda, turno pendiente con sus nombres o constancia de uso | Conservar. Volver a calcular precios y saldo pendiente |
| Temporada | Por zona, si ya cayó el teniente y cuántos cobros reales se hicieron, de cero a dos | Empezar a cero con el nuevo reparto |
| Territorio en vigor | Trato actual, control y defensa según las reglas existentes | Seguir el reinicio deportivo |
| Carrera con apuesta | Identificador de salida, condiciones aceptadas, modelo, piezas, cantidad y resultado pendiente | Liquidar una vez antes de cerrar la temporada |
| Menú | Presupuesto calculado y aspecto provisional | Descartar el borrador al cancelar |

**Al leer una partida de 0.54.** Conservar saldo, ganado, coches, niveles, rodaje, piezas, restauración, atajos y vehículos retenidos. Aplicar tarifas nuevas a compras futuras. No devolver diferencias de precios ni descontar las ayudas del dinero histórico. Marcar como vencidos a los tenientes de calles en propiedad y registrar un cobro donde siga activo. Una pérdida de territorio antigua pudo borrar el trato. Cuando falte evidencia, empezar el historial local vacío y omitir los diálogos del segundo recibo.

Para una banda ya rendida se puede ofrecer una única invitación inicial con los perdones vigentes que se puedan acreditar. Guardar la conversión y el turno juntos. Volver a cargar no genera otra invitación. Si falta información sobre esos tratos, se podrá obtener en una temporada posterior. Antes de abrir el taller, revisar cualquier caso antiguo con un mismo modelo a la vez en el garaje y retenido, conservando el mayor nivel conocido de cada pieza.

**Una salida, un resultado.** El recibo debe distinguir premio, apuesta, compensación del jefe, devolución y trato. Una mejora gratuita se muestra como pieza recibida. Un descuento reduce el gasto. Ninguno aumenta `ganado`. Guardar juntos el movimiento de bolsa y la marca de que ya se aplicó. Una reconexión antes de la salida no es una retirada. Si la carrera ya empezó, reanudar con las condiciones aceptadas o aplicar una única retirada si se abandona. Evitar un segundo pago al volver a resultados.

## Casos de aceptación para un prototipo

| Preparación y acción | Qué comprobar |
| --- | --- |
| 600 iniciales, restaurar por 500 y quedar cuarto en Flores | Saldo 190. Se puede salir del taller y volver a correr sin préstamo ni apuesta |
| Fayna, frenos, Suso y Aday sin apuesta | 2.950 al perdonar o 4.510 al cobrar. Si también se gana a Nieves, 3.850 o 5.410 |
| Desde 2.050, apostar 900 a Aday y quedar segundo | Entran 500 y salen 900. Quedan 1.650. Reabrir la pantalla o recargar conserva la cifra |
| Apostar el coche, perder y volver por la chapa | Los niveles salen con el coche y vuelven una sola vez. Queda disponible el Cernícalo |
| Perder una pieza, perder el coche, recuperarlo | Vuelve con los niveles que tenía al perder el coche. La pieza perdida antes sigue perdida |
| Turno de 2.400 y presupuesto de 4.750 | Se conserva el turno. A 4.800 ya se puede usar y se pagan 2.400. Cancelar mantiene intacta la bolsa |
| Siroco de 38.500 y preparación de 12.950 con turno de 4.650 | Con 46.799 se conserva todo al cancelar. Con 46.800 se puede confirmar la compra completa y quedar a cero |
| Ganar a Tino con motor al máximo | 3.000 de devolución, además del premio deportivo y de cualquier duplicado que corresponda. El motor sigue a V |
| Nira es segunda llave o sexta | Alisio a V en los dos órdenes. Si ya era tuyo, 38.000 de duplicado el primer año y se borra el encargo cumplido |
| Plata en La Bocana, luego oro | 780 y después 860. La plata abre progreso. La segunda llegada no crea otra página ni otro rival vencido |
| Defender Muelle Viejo con segundo, o perder y volver | Segundo conserva el trato. Al recuperar tras perder y cobrar otra vez entran 860 y 490. Un solo asiento en la sobremesa |
| Reconocer una pista, repetir la exhibición del ferri o leer una nota | Mismos dinero, rodaje, plazo de pulso y apuestas. La victoria oficial de barrio sí mantiene su pago |
| Agotar el rodaje de un modelo y cambiar de temporada | 1.050 en total por ese modelo. Cambiar el estilo o recuperar el coche no reinicia la prima |
| Acercarse al límite de 9.999.999 que admite la lectura de la bolsa actual | Aplicar el mismo límite al abonar y al cargar. Indicar cuánto entró realmente. Guardar y cargar conserva exactamente el saldo anunciado |
| Acabar la quinta temporada y jugar la sexta | Mismo factor del 180 % para las dos. Los turnos consumidos siguen consumidos |

## Cómo decidir qué llevar al juego

**Primera comparación.** Probar solo el presupuesto y el aviso de coches que se pueden ganar. Pedir a alguien que diga cuánto le quedará al aceptar, qué recupera si gana y dónde puede volver si pierde el coche. Una duda repetida aquí pide cambiar el texto antes de retocar precios.

**Segunda comparación.** Probar la tarifa sola y después con turnos. Registrar el primer coche comprado, coches distintos usados en tres o más pruebas, saldo al ganar cada llave y repeticiones hechas solo para poder pagar. Comparar a quien perdona y a quien cobra. Si reservar todas las invitaciones para el final se vuelve la respuesta obvia, probar una factura mínima menor y medir de nuevo. Evitar que la invitación caduque a mitad de una campaña.

**Tercera comparación.** Probar por separado los cambios de apuestas, asaltos, Polvo y temporadas. Cronometrar desde que se elige una prueba hasta que se puede elegir la siguiente. Anotar ganancias netas y derrotas, incluidas las retiradas. Comparar el Erizo, la Vuelta y una prueba nueva de Kilómetro Cero. Si acabar segundo contra Polvo de forma repetida deja más por minuto que ganar de forma regular, revisar esos tres tiempos antes de tocar los premios de los barrios.

**Criterio de salida.** Poder terminar sin apuestas, sin cobros forzosos y sin pagar por avanzar la historia. Comprobar con jugadores que llegar a Nira pronto siga siendo emocionante y que comprar un coche después de ella sea una elección que alguien quiera hacer. Si lo único que cambia es el saldo final, falta una razón para entrar en la Explanada.

[Volver a Las cuentas de Candelaria](README.md) · [Recorridos de prueba de la historia](../historia/08-recorridos-de-prueba.md)
