// Mantiene el juego fluido: ajusta la resolución a lo que aguanta el equipo y la recupera cuando sobra. Sin gráficos.
const TRAMO = 30; // fotogramas que se promedian antes de decidir
const acotar = (v, a, b) => Math.min(b, Math.max(a, v));
/**
 * meta: milisegundos por fotograma que se buscan. fijada: el jugador ha elegido la calidad y no se le cambia.
 * paso(ms, gpu) devuelve null o lo que hay que hacer: 'escala' (nueva resolución), 'ahorro' (quitar lo que menos se nota), 'baja' (un nivel menos de calidad) o 'lento' (menos imágenes).
 * gpu: lo que tarda la gráfica, si se sabe. Con eso se actúa antes de perder imágenes, solo se sube cuando hay sitio y no se emborrona si quien frena es el procesador.
 * Lo que se ve borroso es lo último que se toca: antes se quitan efectos.
 * Subir hasta llenar la gráfica no se nota en la imagen y sí en la mano: solo se sube si sobra de verdad, y se deja sitio. `ciego` es hasta dónde se sube donde no se puede medir la gráfica.
 */
const NITIDO = .66, SUELO = .58; // hasta dónde baja la definición con todos los efectos y sin ellos
export function crearRitmo({ meta = 1000 / 60, escala = 1, ahorro = 0, fijada = false, techo = 1, ciego = 1 } = {}) {
  let lentos = 0, fallos = 0, racha = 0, n = 0, suma = 0, sg = 0, ng = 0, buenas = 0, espera = 4, subida = 0, origen = 0, previa = 0, igual = 0, buena = 0;
  const e = {
    meta, techo, escala: acotar(+escala || 1, .5, techo), ahorro: ahorro ? 1 : 0, fijada, media: 0, gpu: 0,
    olvidar() { lentos = fallos = racha = n = suma = sg = ng = buenas = previa = igual = 0; },
    paso(ms, gpu = 0) {
      if (!(ms > 0) || !Number.isFinite(ms)) return null;
      // Ignorar una carga aislada, pero actuar si el equipo sigue por debajo de 4 FPS.
      lentos = ms > 250 ? lentos + 1 : 0;
      if (lentos === 1) return null; if (gpu > 0) { sg += gpu; ng++; } if (ms > e.meta * 1.3) fallos++;
      suma += Math.min(ms, e.meta * 3); /* un tirón suelto, al cargar algo, no es ir lento: no debe costar resolución */ if (++n < TRAMO && lentos < 6) return null;
      const m = e.media = suma / n; let g = e.gpu = ng > n / 2 ? sg / ng : 0; if (g > m * 1.4) g = 0; /* hay gráficas que cuentan mal */ const saltos = fallos; racha = racha * .7 + saltos / n; lentos = fallos = n = suma = sg = ng = 0; if (subida) subida--;
      const tarde = m > e.meta * 1.12, justa = g ? g > e.meta * .92 : racha > .12, /* sin cronómetro, se nota en que falla alguna una y otra vez */ otro = tarde && g > 0 && g < e.meta * .7; // otro: la gráfica va sobrada, así que el freno es el procesador
      if (tarde || justa) {
        const k = Math.sqrt(e.meta * (g ? .84 : 1) / (g || m)); buenas = 0;
        if (subida && buena && !otro) { espera = Math.min(256, espera * 2); subida = 0; e.escala = buena; buena = 0; previa = m; return 'escala'; } // subir no salió bien: se vuelve a donde iba bien, y la próxima vez se espera más
        igual = previa && m > previa * .97 ? igual + 1 : 0; racha = 0; previa = m; const min = e.ahorro ? SUELO : NITIDO;
        // Si bajar píxeles no cambia nada, el freno está en otro sitio y no se emborrona más la imagen
        if (!otro && e.escala > min + .005 && igual < 3) { origen ||= e.escala; e.escala = Math.max(min, e.escala * acotar(k, .8, .95)); return 'escala'; }
        if (!tarde && !saltos) return null; // con la gráfica al límite, cada imagen perdida es un tirón: mejor quitar un efecto
        if (!e.ahorro) { e.ahorro = 1; previa = igual = 0; return 'ahorro'; } if (!tarde) return null;
        if (!e.fijada && m > e.meta * 1.25) { previa = igual = 0; e.escala = .9; e.ahorro = 0; espera = 4; return 'baja'; }
        if (m > e.meta * 1.3 && !e.lento) { e.lento = true; previa = igual = 0; return 'lento'; } /* ya no queda qué quitar: menos imágenes, pero todas iguales */
        if (igual >= 3 && e.escala < origen) { e.escala = origen; origen = 0; return 'escala'; } // no sirvió de nada: se devuelve
        return null;
      }
      previa = igual = origen = 0;
      const alto = g ? e.techo : Math.min(e.techo, ciego);
      if (m <= e.meta * 1.05 && e.escala < alto - .002 && (!g || g < e.meta * .64)) {
        if (++buenas >= (g ? 2 : espera)) { buenas = 0; subida = 3; buena = e.escala; const cuanto = g ? Math.min(1.12, Math.sqrt(e.meta * .74 / g)) : 1.08; e.escala = Math.min(alto, !g && e.escala > .93 ? 1 : e.escala * cuanto); return 'escala'; }
      } else buenas = 0;
      return null;
    },
  };
  return e;
}
// Hay pantallas de 90, 120 o 144. Cada imagen dura un número entero de refrescos, siempre el mismo, y nunca se dibujan más de las pedidas:
// a 144 Hz, un tope de 60 son 72 imágenes iguales, no 60 a saltos.
// El .04 decide los empates: 60 a 90 Hz es refresco y medio, y sin él saltaría entre 90 y 45 según bailara la medida.
export const refrescos = (T, tope) => tope ? Math.max(1, Math.round(1000 / tope / T + .04)) : 1;
export const toca = (desde, tope, T = 1000 / 60) => !tope || desde >= (refrescos(T, tope) - .5) * T;
/**
 * Lo que se recorta según lo caliente que esté el móvil, de 0 (frío) a 4. Se empieza pronto y con poco: enfriar cuesta mucho más que no llegar a calentarse.
 * lienzo: tamaño de la imagen entera, que abarata todos los pasos. escala: solo el de la escena. Lo que cede es la definición: de 45 imágenes no se baja por calor
 */
export const CALOR = [{ lienzo: 1, escala: 1, ahorro: 0 }, { lienzo: .95, escala: .93, ahorro: 0 }, { lienzo: .9, escala: .87, ahorro: 1 }, { lienzo: .82, escala: .82, ahorro: 1 }, { lienzo: .66, escala: .8, ahorro: 1 }];
export const MINIMO = 45;
/** Las menos imágenes que, repartidas por igual en una pantalla que refresca cada T ms, no bajan de 45: 48 a 144 Hz, 45 a 90 y 60 a 60 o a 120 */
export const topeParejo = T => 1000 / (T * Math.max(1, Math.floor(1000 / MINIMO / T + .06)));
/** El tope de 40. A 120 Hz son 40 justas y a 90, 45. A 60 Hz cae a medio camino entre 30 y 60, y con que la medida baile un poco saltaría de una a otra: ahí van 60 */
export const topeCuarenta = T => T > 14.5 ? 60 : 40;
/** Las imágenes a las que se pasa cuando no se llega a `iba`: las siguientes que la pantalla reparte por igual. 40 a 120 Hz, 45 a 90 y, si no hay otras, 30 */
export const topeLento = (iba, T) => { const q = T < 9.5 ? 40 : T < 12.5 ? 45 : 30; return q < iba * .95 ? q : 30; };
/** De Media no se baja sola: por debajo, el campo y las fachadas se ven mal. Antes se dan menos imágenes */
export const SIGUIENTE = { maxima: 'alta', alta: 'media' };
/** Con qué calidad y cuántas imágenes se empieza: Media y 60. A las partidas de antes se les pone una vez, salvo lo que se cambió a mano */
export const calidadDeSerie = (g, dedo) => g.puesta59 ? { calidad: g.calidad, fluidez: g.fluidez } : { calidad: g.fijada ? g.calidad : 'media', fluidez: dedo && !g.puesta52 || g.fluidez === (g.puesta58 ? '40' : dedo ? 'nitida' : '60') ? '60' : g.fluidez };
/** Tope de imágenes de un nivel de calor. 0: ninguno */
export const topeDeCalor = (n, T) => n > 1 ? topeParejo(T) : 0;
/** Lo que hace falta dibujar según lo que se esté haciendo: parado en un menú no hay prisa. 0: lo que mande lo demás */
export const topeDeEstado = estado => ({ pausa: 8, tienda: 30, habla: 30, final: 30 }[estado] || 0);
/** Segundos que lleva el coche aparcado sin que nadie toque nada. Pasados OCIO, basta la mitad de imágenes: el móvil se enfría y no se nota */
export const OCIO = 4, ocioso = (llevas, dt, m, vel) => vel < .5 && m.gas < .05 && m.freno < .05 && Math.abs(m.giro) < .05 && !m.nitro ? llevas + dt : 0;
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
