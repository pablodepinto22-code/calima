// Vinilos propios de CALIMA, dibujados en el sombreador sobre la chapa: grietas de lava, alisio, drago, pintaderas...
// Coordenadas del dibujo: z a lo largo del coche y c subiendo por el costado y siguiendo por el capó hasta el centro.
export const TIPOS = ['liso', 'grietas', 'viento', 'drago', 'franjas', 'pintadera', 'estratos', 'plumas', 'ondas'];
export const VINILO = {
  guirre: { tipo: 'plumas', a: '#0e0f12', b: '#ffb257' }, malpais: { tipo: 'grietas', a: '#ff5a12', b: '#ffc23a' }, alisio: { tipo: 'viento', a: '#0f6f6a', b: '#e8b21c' }, jameo: { tipo: 'ondas', a: '#12090f', b: '#ff9ab8' },
  mencey: { tipo: 'drago', a: '#d9b45a', b: '#f3ead2' }, perenquen: { tipo: 'pintadera', a: '#f2e6cf', b: '#ff8a2a' }, cernicalo: { tipo: 'franjas', a: '#101114', b: '#c8401a' }, tabaiba: { tipo: 'estratos', a: '#2b1a12', b: '#e08a2c' },
};
export const GLSL_VINILO = /* glsl */`
  uniform float uVin, uAncho; uniform vec3 uV1, uV2;
  float bordeV(float d){ float w = max(fwidth(d) * .75, 1e-4); return smoothstep(w, -w, d); }
  vec2 azarV(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1,311.7)), dot(p, vec2(269.5,183.3)))) * 43758.5453); }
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
      float s = mix(.20, .11, smoothstep(-1.6, 1.4, z)), c0 = .60 - .05 * z; for (int i = 0; i < 2; i++) { float b = c0 + float(i) * s * 1.12, v = (c - b) / s, u = abs(fract(z / s + .5 * float(i)) - .5); m.x = max(m.x, bordeV((u - (1. - v) * .46) * s) * step(0., v) * step(v, 1.)); } m.x *= smoothstep(1.75, 1.70, z);
      m.y = max(bordeV(abs(c - c0 + .045) - .014), bordeV(abs(c - c0 - s * 2.24 - .035) - .010));
    } else if (uVin < 6.5) { // estratos: capas de terreno
      float o = c + .055 * sin(z * 1.9) + .035 * sin(z * 4.3 + 1.); m.x = max(bordeV(o - .80), bordeV(abs(o - .945) - .022)); m.y = bordeV(abs(o - .865) - .030);
    } else if (uVin < 7.5) { // plumas: tajos inclinados que engordan hacia atrás
      float g = z * 1.55 + (c - .3) * 1.15, k = floor(g), f = fract(g), h = .62 * smoothstep(1.1, -2.2, z) * smoothstep(.16, .30, c) * smoothstep(1.22, .55, c); m.x = bordeV((abs(f - .5) - h * .5) / 1.55) * step(.02, h); m.y = bordeV((abs(f - .5 - h * .5 - .075) - .022) / 1.55) * step(.10, h);
    } else { // ondas: anillos que salen de la rueda trasera
      float r = length(vec2(z + 1.26, (c - .35) * 1.15)), g = r * 3.6, h = .60 * smoothstep(2.7, .5, r); m.x = bordeV((abs(fract(g) - .5) - h * .5) / 3.6) * step(.48, r) * step(.02, h); m.y = bordeV(abs(r - 2.05) - .016);
    }
    return m;
  }`;
