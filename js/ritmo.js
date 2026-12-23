// Mantiene el juego fluido: ajusta la resolución a lo que aguanta el equipo y la recupera cuando sobra. Sin gráficos.
const TRAMO = 30; // fotogramas que se promedian antes de decidir
const acotar = (v, a, b) => Math.min(b, Math.max(a, v));
/**
 * meta: milisegundos por fotograma que se buscan. fijada: el jugador ha elegido la calidad y no se le cambia.
 * paso(ms) devuelve null o lo que hay que hacer: 'escala' (nueva resolución), 'ahorro' (quitar lo que menos se nota) o 'baja' (un nivel menos de calidad)
 */
export function crearRitmo({ meta = 1000 / 60, escala = 1, ahorro = 0, fijada = false } = {}) {
  let n = 0, suma = 0, buenas = 0, espera = 4, subida = 0, previa = 0, igual = 0;
  const e = {
    meta, escala: acotar(+escala || 1, .5, 1), ahorro: ahorro ? 1 : 0, fijada, media: 0,
    olvidar() { n = suma = buenas = previa = igual = 0; },
    paso(ms) {
      if (!(ms > 0) || ms > 250) return null; suma += ms; if (++n < TRAMO) return null;
      const m = e.media = suma / n; n = suma = 0; if (subida) subida--;
      if (m > e.meta * 1.12) {
        buenas = 0; if (subida) { espera = Math.min(64, espera * 2); subida = 0; } // subir no salió bien: la próxima vez se espera más
        igual = previa && m > previa * .97 ? igual + 1 : 0; previa = m; const min = e.ahorro ? .5 : .7;
        // Si bajar píxeles no cambia nada, el freno está en otro sitio y no se emborrona más la imagen
        if (e.escala > min + .005 && igual < 3) { e.escala = Math.max(min, e.escala * acotar(Math.sqrt(e.meta / m), .8, .94)); return 'escala'; }
        if (!e.ahorro) { e.ahorro = 1; previa = igual = 0; return 'ahorro'; }
        if (!e.fijada && m > e.meta * 1.25) { previa = igual = 0; e.escala = .85; e.ahorro = 0; espera = 4; return 'baja'; }
        if (igual >= 3 && e.escala < .7) { e.escala = .7; return 'escala'; }
        return null;
      }
      previa = igual = 0;
      if (m <= e.meta * 1.05 && e.escala < 1) { if (++buenas >= espera) { buenas = 0; subida = 3; e.escala = e.escala > .93 ? 1 : e.escala * 1.08; return 'escala'; } } else buenas = 0;
      return null;
    },
  };
  return e;
}
// Hay pantallas de 90, 120 o 144: con tope de 60 se saltan los fotogramas que sobran sin caer por debajo
export const toca = (desde, tope) => !tope || desde >= 1000 / tope * .62;
