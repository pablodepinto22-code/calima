// Mantiene el juego fluido: ajusta la resolución a lo que aguanta el equipo y la recupera cuando sobra. Sin gráficos.
const TRAMO = 30; // fotogramas que se promedian antes de decidir
const acotar = (v, a, b) => Math.min(b, Math.max(a, v));
/**
 * meta: milisegundos por fotograma que se buscan. fijada: el jugador ha elegido la calidad y no se le cambia.
 * paso(ms) devuelve null o lo que hay que hacer: 'escala' (nueva resolución), 'ahorro' (quitar lo que menos se nota) o 'baja' (un nivel menos de calidad)
 */
export function crearRitmo({ meta = 1000 / 60, escala = 1, ahorro = 0, fijada = false, techo = 1 } = {}) {
  let n = 0, suma = 0, buenas = 0, espera = 4, subida = 0, previa = 0, igual = 0;
  const e = {
    meta, techo, escala: acotar(+escala || 1, .5, techo), ahorro: ahorro ? 1 : 0, fijada, media: 0,
    olvidar() { n = suma = buenas = previa = igual = 0; },
    paso(ms) {
      if (!(ms > 0) || ms > 250) return null; suma += Math.min(ms, e.meta * 3); /* un tirón suelto, al cargar algo, no es ir lento: no debe costar resolución */ if (++n < TRAMO) return null;
      const m = e.media = suma / n; n = suma = 0; if (subida) subida--;
      if (m > e.meta * 1.12) {
        buenas = 0; if (subida) { espera = Math.min(64, espera * 2); subida = 0; } // subir no salió bien: la próxima vez se espera más
        igual = previa && m > previa * .97 ? igual + 1 : 0; previa = m; const min = e.ahorro ? .5 : .7;
        // Si bajar píxeles no cambia nada, el freno está en otro sitio y no se emborrona más la imagen
        if (e.escala > min + .005 && igual < 3) { e.escala = Math.max(min, e.escala * acotar(Math.sqrt(e.meta / m), .8, .94)); return 'escala'; }
        if (!e.ahorro) { e.ahorro = 1; previa = igual = 0; return 'ahorro'; }
        if (!e.fijada && m > e.meta * 1.25) { previa = igual = 0; e.escala = .85; e.ahorro = 0; espera = 4; return 'baja'; }
        if (m > e.meta * 1.3 && !e.lento) { e.lento = true; previa = igual = 0; return 'lento'; } /* ya no queda qué quitar: menos imágenes, pero todas iguales */
        if (igual >= 3 && e.escala < .7) { e.escala = .7; return 'escala'; }
        return null;
      }
      previa = igual = 0;
      if (m <= e.meta * 1.05 && e.escala < e.techo) { if (++buenas >= espera) { buenas = 0; subida = 3; e.escala = Math.min(e.techo, e.escala > .93 ? 1 : e.escala * 1.08); return 'escala'; } } else buenas = 0;
      return null;
    },
  };
  return e;
}
// Hay pantallas de 90, 120 o 144. Cada imagen dura un número entero de refrescos, siempre el mismo, y nunca se dibujan más de las pedidas:
// a 144 Hz, un tope de 60 son 72 imágenes iguales, no 60 a saltos.
export const refrescos = (T, tope) => tope ? Math.max(1, Math.round(1000 / tope / T)) : 1;
export const toca = (desde, tope, T = 1000 / 60) => !tope || desde >= (refrescos(T, tope) - .5) * T;
/** Lo que se recorta según lo caliente que esté el móvil, de 0 (frío) a 3. fps: tope de imágenes. escala: resolución máxima */
export const CALOR = [{ fps: 0, escala: 1, ahorro: 0 }, { fps: 0, escala: .88, ahorro: 1 }, { fps: 0, escala: .76, ahorro: 1 }, { fps: 30, escala: .68, ahorro: 1 }];
/**
 * Cuánto hay que contenerse. Antes, un móvil templado pasaba a 30 imágenes, y una mala racha lo dejaba así hasta cerrar el juego.
 * El calor sube en cuanto se avisa, pero solo baja tras tres avisos seguidos: cambiar de nivel rehace la imagen y se nota.
 * Lo de ir a la mitad de imágenes se vuelve a probar al rato, cada vez más tarde si no sale bien.
 */
export function crearFreno({ rato = 40 } = {}) {
  let baja = 0, falta = 0, espera = rato, libre = 1e9;
  const f = {
    calor: 0, lento: false,
    aviso(n) { n = Math.max(0, Math.min(3, n | 0)); if (n >= f.calor) { baja = 0; if (n === f.calor) return false; f.calor = n; return true; } if (++baja < 3) return false; baja = 0; f.calor--; return true; },
    frenar() { espera = libre < 30 ? Math.min(320, espera * 2) : rato; f.lento = true; falta = espera; },
    /** Segundos jugados. Devuelve true cuando toca volver a intentarlo */
    paso(dt) { if (!f.lento) { libre += dt; return false; } if ((falta -= dt) > 0) return false; f.lento = false; libre = 0; return true; },
  };
  return f;
}

/**
 * Compás: el tiempo que avanza la partida en cada fotograma. El navegador avisa unas veces antes y otras después, pero la pantalla cambia a intervalos fijos:
 * si el coche avanzara lo que marca el reloj, se movería a saltitos aunque no falte ninguna imagen. Aquí se ajusta a la pantalla, y lo que sobra o falta se devuelve poco a poco.
 */
export function crearCompas() {
  const ultimos = []; let T = 1000 / 60, deuda = 0, previo = T;
  return {
    get pantalla() { return T; },
    // Cada aviso de la pantalla, aunque ese fotograma no se dibuje
    aviso(ms) { if (!(ms > 3) || ms > 60) return; ultimos.push(ms); if (ultimos.length < 48) return; ultimos.sort((a, b) => a - b); const m = ultimos[20]; ultimos.length = 0; if (m < 20) T += (m - T) * (Math.abs(m - T) > 1.5 ? 1 : .25); },
    paso(ms) {
      if (!(ms > 0)) return 0; if (ms > 120) { deuda = 0; return previo = Math.min(50, ms); }
      const justo = Math.max(1, Math.round(ms / T)) * T; let v = Math.abs(ms - justo) < T * .3 ? justo : previo + (ms - previo) * .35;
      deuda += ms - v; const paga = deuda * (Math.abs(deuda) > 12 ? .3 : .08); v += paga; deuda -= paga; return previo = Math.max(1, Math.min(50, v));
    },
    olvidar() { deuda = 0; previo = T; },
  };
}
