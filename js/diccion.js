// Aproximación visual para las frases de la radio y de la calle. El reloj es el de la frase,
// así que si se adelanta, se pausa o la tarjeta tarda en cargar, ambos actores siguen sincronizados.
// Duración relativa, apertura, redondeo, dientes, sonrisa y énfasis para las cejas.
const formas = {
  a: [1.50, .83, .05, .10, .05, .35],
  e: [1.35, .50, .01, .11, .13, .20],
  i: [1.15, .26, .00, .18, .16, .08],
  o: [1.46, .53, .59, .01, .00, .22],
  u: [1.24, .26, .74, .00, .00, .09],
  labios: [1.02, .00, .00, .00, .00, .01],
  roce:   [ .75, .10, .05, .26, .00, .02],
  paso:   [ .65, .25, .02, .08, .03, .03],
  aire:   [ .80, .07, .03, .00, .00, .00],
  coma:   [3.15, .03, .00, .00, .00, .00],
  pausa:  [5.50, .00, .00, .00, .00, .00],
};
const reposo = () => ({ abre: 0, redonda: 0, dientes: 0, sonrisa: 0, enfasis: 0 });
const campos = Object.keys(reposo());

export function diccion(texto, segundos) {
  const frase = texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/qu(?=[ei])/g,'k').replace(/gu(?=[ei])/g,'g').replace(/ch/g,'s').replace(/[h¿¡]/g,'');
  const pasos = [], puntos = [];
  let total = 0;
  for (const letra of frase) {
    const forma = formas[letra] || (/[bmpv]/.test(letra) ? formas.labios : /[fsz]/.test(letra) ? formas.roce :
      /[.!?…]/.test(letra) ? formas.pausa : /[,;:]/.test(letra) ? formas.coma : /\s/.test(letra) ? formas.aire : formas.paso);
    pasos.push(forma);
    puntos.push(total + forma[0] * .5);
    total += forma[0];
  }
  const tiempo = Math.max(.01, Math.min(segundos - .28, total*.089));
  const pose = reposo();
  function situar(t) {
    if (t <= 0 || t >= tiempo || !total) {
      for (const k of campos) pose[k] = 0;
      return pose;
    }
    const u = total*t/tiempo;
    let a = 0, b = puntos.length;
    while (a < b) {
      const m = (a+b) >> 1;
      if (u < puntos[m]) b = m; else a = m + 1;
    }
    const i = a-1, inicio = puntos[i] ?? 0, fin = puntos[a] ?? total;
    const desde = pasos[i] || formas.pausa, hasta = pasos[a] || formas.pausa;
    const f = (u-inicio)/(fin-inicio), k = f*f*(3-2*f);
    for (let j=0; j<campos.length; j++) pose[campos[j]] = desde[j+1] + k*(hasta[j+1]-desde[j+1]);
    return pose;
  }
  return { pose, situar, tiempo };
}
