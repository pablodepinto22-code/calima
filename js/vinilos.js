// Vinilos propios de CALIMA, dibujados en el sombreador sobre la chapa: grietas de lava, alisio, drago, pintaderas...
// Coordenadas del dibujo: z a lo largo del coche y c subiendo por el costado y siguiendo por el capó hasta el centro.
export const TIPOS = ['liso', 'grietas', 'viento', 'drago', 'franjas', 'pintadera', 'estratos', 'plumas', 'ondas', 'rofe', 'tuneras', 'bruma', 'isobaras', 'oxido', 'panal', 'damero', 'llamarada', 'rayo', 'mitades', 'brochazo', 'doble', 'astillas'];
export const GLSL_VINILO = /* glsl */`
  uniform float uVin, uAncho; uniform vec3 uV1, uV2;
  float bordeV(float d){ float w = max(fwidth(d) * .75, 1e-4); return smoothstep(w, -w, d); }
  vec2 azarV(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1,311.7)), dot(p, vec2(269.5,183.3)))) * 43758.5453); }
  // Astillas: el triángulo s de la casilla n. Se decide en su centro, para que salga entero
  vec2 astilla(vec2 n, float s){ vec2 h = azarV(n + s * 17.), q = (n + mix(vec2(.667, .333), vec2(.333, .667), s)) / vec2(3.4, 4.2); float p = step(h.x, smoothstep(1.3, -1.9, q.x + (q.y - .6) * .5) * .85); return vec2(p, p * step(.72, h.y)); }
  // Devuelve cuánto hay de cada color
  vec2 vinilo(vec3 P){
    float z = P.z, ax = abs(P.x), c = P.y + max(0., uAncho - ax); vec2 m = vec2(0.);
    if (uVin < 1.5) { // grietas: bordes de placas, más anchas hacia abajo y atrás
      vec2 q = vec2(z * 2.3, c * 2.9) + 7.; vec2 n = floor(q), f = fract(q); float d1 = 9., d2 = 9.;
      for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), r = g + azarV(n + g) - f; float d = dot(r, r); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
      float e = sqrt(d2) - sqrt(d1), an = .13 * smoothstep(1.25, .2, c + z * .16); m.x = bordeV(e - an); m.y = bordeV(e - an * .38);
    } else if (uVin < 2.5) { // viento: trazos largos que se afinan
      for (int i = 0; i < 7; i++) { float k = float(i), c0 = .30 + k * .135 + .05 * sin(z * 1.25 + k * 1.7), a = -2.2 + fract(k * .618) * 1.5, b = a + 1.7 + fract(k * .37) * 1.6, t = clamp((z - a) / (b - a), 0., 1.), h = .052 * t * sqrt(max(0., 1. - t)) * 2. * (1. - .35 * fract(k * .71)); float d = bordeV(abs(c - c0) - h) * step(.001, t) * step(t, .999); if (i == 2 || i == 5) m.y = max(m.y, d); else m.x = max(m.x, d); }
    } else if (uVin < 3.5) { // drago: hojas en abanico desde la rueda trasera
      vec2 q = vec2(z + 1.55, c - .30); float a = atan(q.y, q.x), r = length(q), n = 9., g = a / 1.75 * n, k = floor(g), u = (fract(g) - .5) * 1.75 / n * r, L = 1.9 + .9 * fract(k * .618), t = clamp((r - .30) / (L - .30), 0., 1.); float h = .10 * pow(t, .55) * (1. - t);
      if (k >= 0. && k < n) { m.x = bordeV(abs(u) - h); m.y = bordeV(abs(u) - .006) * step(.02, t) * step(t, .9) * m.x; }
    } else if (uVin < 4.5) { // franjas desplazadas a un lado
      float arriba = smoothstep(uAncho * .86, uAncho * .80, ax); m.x = bordeV(abs(P.x - .22) - .115) * arriba; m.y = bordeV(abs(P.x - .385) - .022) * arriba; float ba = abs(c - (.33 + z * .015)); m.x = max(m.x, bordeV(ba - .055) * (1. - arriba) * step(P.y, .5)); m.y = max(m.y, bordeV(abs(c - (.415 + z * .015)) - .012) * (1. - arriba) * step(P.y, .6));
    } else if (uVin < 5.5) { // pintadera: cenefas de triángulos entre dos filetes
      float s = mix(.20, .11, smoothstep(-1.6, 1.4, z)), c0 = .60 - .05 * z; for (int i = 0; i < 2; i++) { float b = c0 + float(i) * s * 1.12, v = (c - b) / s, u = abs(fract(z / s + .5 * float(i)) - .5); m.x = max(m.x, bordeV((u - (1. - v) * .46) * s) * bordeV(max(-v, v - 1.) * s)); } m.x *= smoothstep(1.75, 1.70, z);
      m.y = max(bordeV(abs(c - c0 + .045) - .014), bordeV(abs(c - c0 - s * 2.24 - .035) - .010));
    } else if (uVin < 6.5) { // estratos: capas de terreno
      float o = c + .055 * sin(z * 1.9) + .035 * sin(z * 4.3 + 1.); m.x = max(bordeV(o - .80), bordeV(abs(o - .945) - .022)); m.y = bordeV(abs(o - .865) - .030);
    } else if (uVin < 7.5) { // plumas: tajos inclinados que engordan hacia atrás
      float g = z * 1.55 + (c - .3) * 1.15, k = floor(g), f = fract(g), h = .62 * smoothstep(1.1, -2.2, z) * smoothstep(.16, .30, c) * smoothstep(1.22, .55, c); m.x = bordeV((abs(f - .5) - h * .5) / 1.55) * step(.02, h); m.y = bordeV((abs(f - .5 - h * .5 - .075) - .022) / 1.55) * step(.10, h);
    } else if (uVin < 8.5) { // ondas: anillos que salen de la rueda trasera
      float r = length(vec2(z + 1.26, (c - .35) * 1.15)), g = r * 3.6, h = .60 * smoothstep(2.7, .5, r); m.x = bordeV((abs(fract(g) - .5) - h * .5) / 3.6) * step(.48, r) * step(.02, h); m.y = bordeV(abs(r - 2.05) - .016);
    } else if (uVin < 9.5) { // rofe: granos de picón que se amontonan en los bajos y la cola
      vec2 q = vec2(z, c) * 7.5, n = floor(q), f = fract(q) - .5, h = azarV(n); float den = smoothstep(1.05, .15, c + z * .20), t = .46 * den * (.35 + .65 * h.x); f -= (h - .5) * (1. - 2. * t) * .7; float k = h.y * 3.14; f = mat2(cos(k), sin(k), -sin(k), cos(k)) * f; float d = (max(abs(f.x) * .9 + abs(f.y) * .55, abs(f.y)) - t) / 7.5, s = step(.06, t); m.x = bordeV(d) * s; m.y = m.x * step(.80, fract(h.x * 7.3 + h.y * 3.1));
    } else if (uVin < 10.5) { // tuneras: palas de óvalo que trepan desde la rueda trasera
      for (int i = 0; i < 9; i++) { float k = float(i); vec2 o = vec2(-1.55 + k * .33, .52 + .24 * sin(k * 2.1) + .02 * k), q = vec2(z, c) - o; float g = .5 * sin(k * 1.7), l = .20 - .010 * k; q = mat2(cos(g), sin(g), -sin(g), cos(g)) * q; float d = (length(q / vec2(.72, 1.)) - l); m.x = max(m.x, bordeV(d)); vec2 p = fract(q * 13.) - .5; m.y = max(m.y, bordeV((length(p) - .16) / 13.) * step(d, -.03)); m.x *= 1. - bordeV(abs(d + .012) - .004) * step(k, 8.) * .0; }
    } else if (uVin < 11.5) { // bruma: la cola se deshace en trama de puntos
      float a = 1.047; vec2 q = mat2(cos(a), sin(a), -sin(a), cos(a)) * vec2(z, c) * 17., f = fract(q) - .5; float t = smoothstep(.75, -1.75, z + (c - .6) * .35); m.x = max(bordeV((length(f) - t * .78) / 17.), step(.985, t)); m.y = bordeV(abs(z + (c - .6) * .35 - .92) - .018);
    } else if (uVin < 12.5) { // isobaras: curvas de nivel del parte del tiempo
      float h = sin(z * 1.35 + 1.1) * .55 + sin(c * 3.1 - z * .8) * .45 + sin(z * 2.7 + c * 2.2) * .22, g = h * 4.6, w = fwidth(g) * .75 + 1e-4, k = floor(g + .5), d = abs(g - k); m.x = smoothstep(.13 + w, .13 - w, d); m.y = m.x * step(abs(mod(k, 3.)), .1);
    } else if (uVin > 20.5) { // astillas: triángulos sueltos que se apelotonan detrás
      vec2 q = vec2(z, c) * vec2(3.4, 4.2), w = fwidth(q), n = floor(q), f = q - n; float s = step(f.x, f.y), k = s * 2. - 1.; vec3 d = vec3(s > .5 ? f.x : 1. - f.x, s > .5 ? 1. - f.y : f.y, (f.y - f.x) * k * .707); vec2 al = d.z < min(d.x, d.y) ? vec2(0.) : d.x < d.y ? vec2(-k, 0.) : vec2(0., k); /* el vecino del borde más cercano: allí se funden los dos */ m = mix(astilla(n + al, 1. - s), astilla(n, s), clamp(.5 + min(min(d.x, d.y), d.z) / max(max(w.x, w.y), 1e-4), .5, 1.));
    } else if (uVin > 19.5) { // doble: dos franjas anchas de punta a punta con filete
      float arriba = smoothstep(uAncho * .86, uAncho * .80, ax); m.x = bordeV(abs(ax - .17) - .095) * arriba; m.y = bordeV(abs(ax - .295) - .012) * arriba;
    } else if (uVin > 18.5) { // brochazo: una pasada de brocha ancha, con las cerdas marcadas
      float o = c - .62 - .10 * z - .05 * sin(z * 2.1), pel = azarV(vec2(floor(o * 46.), 3.)).x, fin = -1.7 + pel * .9, ini = 1.55 - pel * .5; m.x = bordeV(abs(o) - .24 + .03 * sin(z * 9. + pel * 6.)) * bordeV(fin - z) * bordeV(z - ini); float g = o * 34., k = floor(g), r = g - k; m.y = m.x * mix(step(.80, azarV(vec2(k + (r > .5 ? 1. : -1.), 9.)).y), step(.80, azarV(vec2(k, 9.)).y), clamp(.5 + min(r, 1. - r) / (fwidth(g) + 1e-4), .5, 1.));
    } else if (uVin > 17.5) { // mitades: un color delante y otro detrás, con el corte al sesgo
      float o = z + (c - .6) * .55 - .15; m.x = bordeV(o); m.y = bordeV(abs(o + .07) - .035);
    } else if (uVin > 16.5) { // rayo: quiebros a lo largo del costado
      float u = abs(fract(z * .85 + .2) - .5) * 2., o = c - .58 - (u - .5) * .30 + .06 * z, h = .055 + .05 * smoothstep(1.6, -1.8, z); m.x = bordeV(abs(o) - h); m.y = bordeV(abs(o - h - .045) - .014);
    } else if (uVin > 15.5) { // llamarada: lenguas que nacen en el morro y se van hacia atrás
      for (int i = 0; i < 6; i++) { float k = float(i), c0 = .26 + k * .17, L = 1.9 + .8 * fract(k * .618), t = clamp((2.05 - z) / L, 0., 1.), o = c - c0 - .07 * sin(t * 5.5 + k * 1.9) * t, h = .105 * (1. - t) * (1. + .35 * sin(t * 9. + k)); m.x = max(m.x, bordeV(abs(o) - h) * step(t, .999)); m.y = max(m.y, bordeV(abs(o) - h * .42) * step(t, .72)); }
    } else if (uVin > 14.5) { // damero: cuadros que se van perdiendo hacia el morro
      vec2 q = vec2(z, c) * 6.2, n = floor(q), f = abs(fract(q) - .5); float t = .5 * smoothstep(1.0, -1.1, z), k = mod(n.x + n.y, 2.); m.x = bordeV((max(f.x, f.y) - t) / 6.2) * k * step(.03, t); m.y = m.x * step(.86, azarV(n).x);
    } else if (uVin > 13.5) { // panal: celdillas de seis lados, unas llenas y otras solo con el borde
      vec2 q = vec2(z, c) * 5.4, r = vec2(1., 1.7320508), a = mod(q, r) - r * .5, b = mod(q - r * .5, r) - r * .5, g = dot(a, a) < dot(b, b) ? a : b, id = q - g; vec2 e = abs(g); float d = max(dot(e, vec2(.5, .8660254)), e.x), h = azarV(floor(id * 7.)).x, den = smoothstep(1.25, -1.6, z); m.x = max(bordeV((d - .43) / 5.4) * step(h, den * .62), bordeV((abs(d - .46) - .025) / 5.4) * step(h, den * 1.2)); m.y = bordeV((d - .24) / 5.4) * step(h, den * .22);
    } else { // óxido: chapa vieja, comida por los bajos y los bordes, con una puerta de otro color
      vec2 q = vec2(z, c); float n = 0., a = .5; for (int i = 0; i < 5; i++) { vec2 g = q * 2.6 * pow(2.1, float(i)) + 3.1 + sign(P.x) * 5., k = floor(g), f = fract(g); f *= f * (3. - 2. * f); n += a * mix(mix(azarV(k).x, azarV(k + vec2(1.,0.)).x, f.x), mix(azarV(k + vec2(0.,1.)).x, azarV(k + 1.).x, f.x), f.y); a *= .5; }
      float bajo = smoothstep(.72, .22, P.y), t = .67 - .26 * bajo - .07 * smoothstep(1.2, 1.9, abs(z)); m.x = smoothstep(t, t + .045, n) * .92; float puerta = bordeV(max(max(-.42 - z, z - .48), P.y - .80)) * step(0., P.x) * step(uAncho * .80, ax); m.y = max(puerta * .80 * (1. - m.x), smoothstep(t + .10, t + .15, n) * .6);
    }
    return m;
  }`;
