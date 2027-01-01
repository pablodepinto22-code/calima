// El caso Vargas: lo que vio cada uno de los seis líderes la noche del accidente. Quien pierde contra ti, habla. Solo reglas.
// Lo que pasó: Vargas no podía ganar la final, mandó apagar las cámaras de la recta y te echó contra el muro. Sin imagen ni telemetría, la culpa fue tuya.

export const TESTIMONIOS = {
  risco: { titulo: 'El refuerzo', texto: 'Mateo vio en la parrilla que el coche de Vargas llevaba una barra de acero en el costado.' },
  bajamar: { titulo: 'La frecuencia', texto: 'Doramas oyó por radio a Vargas preguntar si las cámaras de la recta ya estaban apagadas.' },
  brezo: { titulo: 'La denuncia', texto: 'Ubay guardaba la denuncia que firmó con Polvo. Vargas hizo que se retirara en una noche.' },
  picon: { titulo: 'El asfalto', texto: 'Tino paró a sacarte del coche. En el suelo no había ni una marca de frenada de Vargas.' },
  alisios: { titulo: 'Los tiempos', texto: 'Nira conserva la hoja que Vargas le pidió: vuelta a vuelta, le sacabas dos décimas.' },
  cero: { titulo: 'La telemetría', texto: 'Bruno apagó las cámaras por orden de Vargas. Guardó la telemetría: el volante gira hacia ti medio segundo antes del golpe.' },
};
/** Los testimonios que ya tienes. Desde la segunda temporada, todos */
export const testimonios = e => ['risco', 'bajamar', 'brezo', 'alisios', 'picon', 'cero'].filter(b => e.ronda > 1 || e.rendidas?.includes(b));
/** Con cada testimonio, Vargas pierde a alguien de su equipo y trae el coche peor preparado: puntos de nivel. Con dos queda como siempre.
 * Su destreza no se toca: a esa altura ya está al tope y bajarla no se nota en la pista */
export const apoyo = e => 4 - 2 * testimonios(e).length;
