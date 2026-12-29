// Mantiene el juego fluido: ajusta la resolución a lo que aguanta el equipo y la recupera cuando sobra. Sin gráficos.
const TRAMO = 30; // fotogramas que se promedian antes de decidir
const acotar = (v, a, b) => Math.min(b, Math.max(a, v));
/**
 * meta: milisegundos por fotograma que se buscan. fijada: el jugador ha elegido la calidad y no se le cambia.
 * paso(ms) devuelve null o lo que hay que hacer: 'escala' (nueva resolución), 'ahorro' (quitar lo que menos se nota) o 'baja' (un nivel menos de calidad)
 */
export function crearRitmo({ meta = 1000 / 60, escala = 1, ahorro = 0, fijada = false, techo = 1 } = {}) {
  let lentos = 0, n = 0, suma = 0, buenas = 0, espera = 4, subida = 0, previa = 0, igual = 0;
  const e = {
    meta, techo, escala: acotar(+escala || 1, .5, techo), ahorro: ahorro ? 1 : 0, fijada, media: 0,
    olvidar() { lentos = n = suma = buenas = previa = igual = 0; },
    paso(ms) {
      if (!(ms > 0) || !Number.isFinite(ms)) return null;
      // Ignorar una carga aislada, pero actuar si el equipo sigue por debajo de 4 FPS.
      lentos = ms > 250 ? lentos + 1 : 0;
      if (lentos === 1) return null;
      suma += Math.min(ms, e.meta * 3); /* un tirón suelto, al cargar algo, no es ir lento: no debe costar resolución */ if (++n < TRAMO && lentos < 6) return null;
      const m = e.media = suma / n; lentos = 0; n = suma = 0; if (subida) subida--;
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
/**
 * Lo que se recorta según lo caliente que esté el móvil, de 0 (frío) a 4. Se empieza pronto y con poco: enfriar cuesta mucho más que no llegar a calentarse.
 * lienzo: tamaño de la imagen entera, que abarata todos los pasos. escala: solo el de la escena. Lo que cede es la definición: de 45 imágenes no se baja por calor
 */
export const CALOR = [{ lienzo: 1, escala: 1, ahorro: 0 }, { lienzo: .95, escala: .93, ahorro: 0 }, { lienzo: .9, escala: .87, ahorro: 1 }, { lienzo: .82, escala: .82, ahorro: 1 }, { lienzo: .66, escala: .8, ahorro: 1 }];
export const MINIMO = 45;
/** Las menos imágenes que, repartidas por igual en una pantalla que refresca cada T ms, no bajan de 45: 48 a 144 Hz, 45 a 90 y 60 a 60 o a 120 */
export const topeParejo = T => 1000 / (T * Math.max(1, Math.floor(1000 / MINIMO / T + .06)));
/** Tope de imágenes de un nivel de calor. 0: ninguno */
export const topeDeCalor = (n, T) => n > 1 ? topeParejo(T) : 0;
/** Lo que hace falta dibujar según lo que se esté haciendo: parado en un menú no hay prisa. 0: lo que mande lo demás */
export const topeDeEstado = estado => ({ pausa: 8, tienda: 30, habla: 30, final: 30 }[estado] || 0);
/**
 * Cuánto hay que contenerse. Antes, un móvil templado pasaba a 30 imágenes, y una mala racha lo dejaba así hasta cerrar el juego.
 * El calor sube en cuanto se avisa, pero solo baja tras tres avisos seguidos (seis si iba a menos imágenes): cambiar de nivel rehace la imagen y se nota.
 * Lo de ir a la mitad de imágenes se vuelve a probar al rato, cada vez más tarde si no sale bien.
 */
export function crearFreno({ rato = 40 } = {}) {
  let baja = 0, falta = 0, espera = rato, libre = 1e9;
  const f = {
    calor: 0, lento: false,
    aviso(n) { n = Math.max(0, Math.min(CALOR.length - 1, n | 0)); if (n >= f.calor) { baja = 0; if (n === f.calor) return false; f.calor = n; return true; } if (++baja < (f.calor > 2 ? 6 : 3)) return false; baja = 0; f.calor--; return true; },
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
