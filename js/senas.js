// Cómo se nota que ahí hay un atajo. No sale en ningún mapa: hay que verlo al pasar. Flechas gastadas en el asfalto,
// rodadas de los que ya han entrado y un farolillo flojo en la esquina. Se ve si se mira; no llama a gritos.
import { BufferGeometry, Float32BufferAttribute, Mesh, ShaderMaterial } from './three.min.js';
import { GLSL_PLIEGUE, uniformes } from './materiales.js';
import { tapado } from './tapias.js';
const PINTURA = [.62, .37, .07], GOMA = [.006, .006, .007], BARRO = [.05, .032, .018], BRASA = [1.9, .82, .14], ROJA = [1.9, .20, .08], HIERRO = [.09, .085, .08];
const mod = (a, n) => ((a % n) + n) % n;

/** La esquina: un poste viejo con reflectantes a cada lado y, en la calle, un farolillo sobre uno de ellos. P(vía, i, d, h): punto a `d` metros a la derecha del eje y `h` sobre el suelo */
export function senasDeAtajo(g, a, P, palos = null) {
  if (palos && tapado(a)) return; // a los escondidos no los señala nadie: solo sus rodadas
  const l = a.lado, tierra = a.tierra, e = Math.min(a.n - 4, a.entra + 2), w = a.ancho[e] / 2 + (tierra ? .5 : .75), rumbo = Math.atan2(a.tx[e], a.tz[e]), luz = a.salto ? ROJA : BRASA;
  for (const s of [-1, 1]) { const palo = palos?.find(f => f.l === s)?.p, dibuja = () => {
    const p = P(a, e, s * w, -.2), alto = s === l && !tierra ? 3.1 : 1.05; g.tubo(p, [p[0], p[1] + alto + .2, p[2]], .055, .05, 6, tierra ? [.16, .11, .07] : HIERRO);
    const q = P(a, Math.max(0, e - 1), s * w, .72); g.caja(q[0], q[1], q[2], .10, .16, .07, rumbo, luz.map(v => v * .16), { emi: luz.map(v => v * .30), base: true });
    if (alto > 2) { const c = P(a, e, s * (w - .28), 2.92); g.tubo([p[0], p[1] + alto + .1, p[2]], [c[0], p[1] + alto + .1, c[2]], .03, .03, 5, HIERRO); g.caja(c[0], p[1] + alto - .16, c[2], .17, .24, .17, rumbo, [.05, .03, .01], { emi: luz, base: true }); }
  }; if (palo) g.parte(palo, dibuja); else dibuja(); }
}

let calca = null;
/** Lo pintado en el suelo, en una sola malla translúcida */
export function calcasDeAtajos(t, P) {
  const po = [], co = [], ix = [], pon = (p, c, k) => { po.push(...p); co.push(...c, k); return po.length / 3 - 1; };
  const cuatro = (L, c, K) => { const [a, b, d, e] = L.map((p, i) => pon(p, c, K[i])); ix.push(a, b, d, a, d, e); };
  for (const a of t.atajos) {
    const l = a.lado, tierra = a.tierra, i0 = Math.round(a.de / t.paso), boca = a.entra * a.paso, k = m => mod(i0 + Math.round(m / t.paso), t.n), W = m => t.ancho[k(m)] / 2;
    // Tres puntas de flecha tumbadas hacia ese lado
    if (!tierra && !tapado(a)) for (const lejos of [62, 45, 28]) { const m = boca - lejos, c = Math.max(1.8, W(m) - 3.3), en = (u, v) => P(t, k(m + u), l * (c + v), .03); for (const s of [-1, 1]) cuatro([en(0, 1.25), en(s * 2.3, -.55), en(s * 2.3, -1.35), en(0, .45)], PINTURA, [.62, .62, .62, .62]); }
    // Rodadas: dos pares que se cruzan un poco. Empiezan en la calle y se pierden dentro
    const fin = Math.min(a.sale - 4, a.entra + Math.round((tierra ? 14 : 20) / a.paso)); for (const [corre, desde, tono] of [[-.35, 0, .74], [.75, 4, .5]]) for (const r of [-.78, .78]) {
      let va = null; for (let i = desde; i <= fin; i++) { const f = (i - desde) / (fin - desde), d = r + corre * Math.sin(f * 3.1) + corre * .4, A = tono * Math.sin(Math.PI * Math.min(1, f * 1.02)) ** .7 * (tierra ? 1.3 : 1), h = i < a.entra ? .032 : .045, c = tierra ? BARRO : GOMA, q = [-.13, 0, .13].map(v => pon(P(a, i, d + v, h), c, v ? 0 : A)); if (va) for (const j of [0, 1]) ix.push(va[j], va[j + 1], q[j + 1], va[j], q[j + 1], q[j]); va = q; }
    }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(po, 3)); g.setAttribute('color', new Float32BufferAttribute(co, 4)); g.setIndex(ix);
  // La pintura refleja los faros: se nota más cerca. A las dos cosas les faltan trozos
  calca ||= new ShaderMaterial({ transparent: true, depthWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, uniforms: { uRuido: uniformes.uRuido, uNoche: uniformes.uNoche },
    vertexShader: 'attribute vec4 color; varying vec4 vC; varying vec3 vP; varying float vD; void main(){ vC = color; vP = position; vec4 q = modelViewMatrix * vec4(position, 1.); vD = -q.z; gl_Position = projectionMatrix * q; }',
    fragmentShader: GLSL_PLIEGUE + ' uniform sampler2D uRuido; uniform float uNoche; varying vec4 vC; varying vec3 vP; varying float vD; void main(){ vec3 r = texture2D(uRuido, vP.xz * .19).rgb, f = texture2D(uRuido, vP.xz * .043).rgb; float roto = smoothstep(.30, .62, r.r * .6 + f.g * .55), a = vC.a * mix(.25, 1., roto) * (1. - smoothstep(70., 120., vD)); vec3 c = vC.rgb * mix(1., .30 + .55 * smoothstep(60., 14., vD), uNoche * step(.1, vC.r)); gl_FragColor = vec4(pliega(c), a); }' });
  const m = new Mesh(g, calca); m.renderOrder = 3; return m;
}
