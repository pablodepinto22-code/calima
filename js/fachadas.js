// Fachadas de la ciudad, calculadas en el propio material: huecos, cristal, habitaciones con luz y escaparates.
// Una pared es un solo rectángulo con su medida en metros (uv). El cuarto valor del color guarda el tipo de fachada y la semilla.
import { AdditiveBlending, BufferAttribute, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial } from './three.min.js';
import { GLSL_FOTO, material, uniformes } from './materiales.js';
import { lienzo, textura } from './texturas.js';
import { texturaTiendas } from './tiendas.js';

export const FACHADA = { cristal: 0, bandas: 1, viviendas: 2, tienda: 3, nave: 4, casa: 5, lamas: 6, garaje: 7 };
// tipo y semilla (0 a 1) en un solo número
export const cifrar = (tipo, semilla) => (tipo + .03 + .94 * semilla) / 8;

export const GLSL_CIUDAD = /* glsl */`
  float azC(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  // Ciudad que se ve en un cristal o en la chapa: siluetas con ventanas encendidas y resplandor en el horizonte
  // fil: cuántas ventanas caben en un píxel. Las que no se distinguen se funden en su brillo medio en vez de parpadear
  vec3 ciudadReflejada(vec3 R, float borroso, vec2 fil){
    float a = atan(R.z, R.x) * 9., b = floor(a), junto = smoothstep(2., 8., fil.x), h = .10 + .42 * mix(azC(vec2(b, 3.)) * azC(vec2(b, 9.)), .25, junto), e = R.y; vec2 v = vec2(fract(a) * 9., e * 70.), k = floor(v), f = fract(v), s = min(fil * .5, vec2(.3));
    float on = step(.62, azC(k + b * 17.)) * smoothstep(.2 - s.x, .2 + s.x + .001, f.x) * smoothstep(.35 - s.y, .35 + s.y + .001, f.y) * step(.06, fract(a)) * step(fract(a), .94), w = mix(on, .20, max(clamp(borroso * 3., 0., 1.), smoothstep(.3, 1., max(fil.x, fil.y)))) * smoothstep(h + .02 + borroso, h - borroso, e) * smoothstep(-.02, .03, e);
    return mix(vec3(1., .66, .34), vec3(.62, .82, 1.), mix(step(.6, azC(vec2(b, 5.))), .4, junto)) * w * 1.5 + vec3(.26, .15, .10) * exp(-abs(e) * 6.);
  }`;

let tiendas = null; // se dibuja una sola vez
// Paños planos y ventanas de color liso, encendidas o no, con su reflejo en diagonal
export function materialFachada() {
  return material({ color: 0xffffff, vertexColors: true }, {
    clave: 'ciudad', luz: true, uniforms: { tTi: { value: tiendas ||= texturaTiendas() } },
    parches: {
      vPars: 'varying vec2 vMe; varying vec3 vNorM;', vFin: 'vMe = uv; vNorM = normal;',
      fPars: `varying vec2 vMe; varying vec3 vNorM; uniform sampler2D tTi, uRuido; ${GLSL_CIUDAD}
        float franja(float x, float a, float b, float w){ return smoothstep(a - w, a + w, x) * (1. - smoothstep(b - w, b + w, x)); }`,
      albedo: `
        vec3 Ng = normalize(vNorM), Vg = normalize(vCalima), Tg = normalize(cross(vec3(0.,1.,0.), Ng) + 1e-5);
        float cod = (1. - vSol.w) * 8., tipo = floor(cod), sem = fract(cod), S = floor((1. - vSol.w) * 255. + .5);
        vec2 M = tipo < .5 ? vec2(1.5, 3.7) : tipo < 1.5 ? vec2(3., 3.5) : tipo < 2.5 ? vec2(3.2, 3.1) : tipo < 3.5 ? vec2(5., 5.) : tipo < 4.5 ? vec2(5., 7.) : tipo < 5.5 ? vec2(2.9, 3.) : tipo < 6.5 ? vec2(1.8, 3.6) : vec2(8., 3.);
        vec4 Hu = tipo < .5 ? vec4(.035, .965, .20, .985) : tipo < 1.5 ? vec4(.012, .988, .34, .90) : tipo < 2.5 ? vec4(.20, .80, .30, .84) : tipo < 3.5 ? vec4(.05, .95, .07, .76) : tipo < 4.5 ? vec4(.14, .86, .70, .86) : tipo < 5.5 ? vec4(.27, .73, .28, .80) : tipo < 6.5 ? vec4(.30, .92, .06, .94) : vec4(.02, .98, .42, .88);
        vec2 c = vMe / M, id = floor(c), f = fract(c), w = min(fwidth(c) * .75, .5); float lej = clamp(max(fwidth(c).x, fwidth(c).y) * 1.7 - .45, 0., 1.);
        if (tipo > 4.5 && tipo < 5.5) { float d = azC(id + S) - .5; Hu.xy += d * .16; if (id.y < .5 && azC(id + S * 3.) > .55) Hu.z = .0; }
        float hueco = mix(franja(f.x, Hu.x, Hu.y, w.x) * franja(f.y, Hu.z, Hu.w, w.y), (Hu.y - Hu.x) * (Hu.w - Hu.z), lej);
        if (Ng.y > .5) hueco = 0.; if (tipo > 1.5 && tipo < 2.5 && azC(vec2(id.x, S)) > .86) hueco *= .0;
        vec2 ur = abs(Ng.y) > .5 ? vMe * .3 : vMe; vec4 ma = texture2D(uRuido, ur * .027 + sem); vec3 pared = vec3(tipo > .5 && tipo < 1.5 || tipo > 3.5 && tipo < 4.5 ? .92 : 1.) * mix(.90, 1.04, smoothstep(.49, .515, ma.r));
        if (tipo < .5) pared = vec3(.62); if (tipo > 3.5 && tipo < 4.5) pared *= 1. + .13 * clamp(sin(vMe.x * 19.6) * 4., -1., 1.) * clamp(1. - fwidth(vMe.x) * 7., 0., 1.); if (tipo > 5.5 && tipo < 6.5) pared *= f.x < .30 ? 1.08 : .66;
        pared *= 1. - .38 * smoothstep(.09, .07, f.y - Hu.w) * step(Hu.w, f.y) * step(Hu.x, f.x) * step(f.x, Hu.y) * (1. - lej); diffuseColor.rgb = pared;
        if (hueco > .004) {
          float an = tipo < .5 ? 6. : tipo > 5.5 && tipo < 6.5 ? 3. : 1.; vec2 ir = floor(vec2(c.x / an, c.y)); float h1 = azC(ir + S * 1.7), h2 = azC(ir * 1.9 + S + 7.), h3 = azC(ir + S * .37 + 31.), ofi = tipo < 1.5 || tipo > 5.5 ? 1. : 0., pl = azC(vec2(ir.y, S));
          float en = ofi > .5 ? step(.52, pl * .62 + h1 * .5) : step(.50, h1); if (tipo > 2.5 && tipo < 3.5) en = step(.24, h1); if (tipo > 6.5) en = 1.; if (tipo > 3.5 && tipo < 4.5) en = step(.45, h1);
          vec3 lz = ofi > .5 ? mix(vec3(1., .82, .48), vec3(.50, .86, 1.), step(.55, azC(vec2(S, ir.y)))) : h2 < .72 ? vec3(1., .66, .26) : h2 < .88 ? vec3(1., .86, .50) : vec3(.42, .60, 1.); if (tipo > 6.5) lz = vec3(.70, 1., .82); if (tipo > 3.5 && tipo < 4.5) lz = vec3(1., .60, .24);
          float fy = clamp((f.y - Hu.z) / (Hu.w - Hu.z), 0., 1.), fx = clamp((f.x - Hu.x) / (Hu.y - Hu.x), 0., 1.), ni = 1. - lej;
          vec3 col = lz * (.62 + .30 * step(.55, fy)); col = mix(col, lz * .30, step(fy, .16 + .30 * azC(id + S * 2.)) * step(.28, azC(id * 1.7 + S)) * .8 * ni); // muebles a contraluz
          float ba = ofi > .5 ? step(.45, azC(id + S)) * .6 * azC(id * 1.3 + S) : h3 > .55 ? h2 * .7 : 0.; col = mix(col, lz * vec3(1.05, .98, .90) * .95, step(1. - ba, fy) * ni); if (ofi < .5 && h3 < .35) col = mix(col, lz * vec3(.95, .70, .62), step(.62 - .3 * h2, abs(fx - .5) * 2.) * ni);
          if (tipo > 2.5 && tipo < 3.5) { // escaparate: fondo y género dibujados en dos planos
            float cual = floor(azC(vec2(floor(id.x * .5), S)) * 8.); vec2 cel = vec2(mod(cual, 4.), floor(cual / 4.)), gx = dFdx(c) * .25, gy = dFdy(c) * .25, pz = vec2(dot(Vg, Tg) / M.x, Vg.y / M.y) / max(-dot(Vg, Ng), .25), p3 = clamp(f + pz * 1.3, .012, .988), p1 = f + pz * .4; vec3 to = cual > 1.5 && cual < 5.5 ? vec3(.86, .95, 1.) : vec3(1., .86, .64);
            col = textureGrad(tTi, vec2((cel.x + p3.x) * .25, 1. - (cel.y + 1. - p3.y) * .25), gx, gy).rgb; if (p1.x > .01 && p1.x < .99 && p1.y > .005 && p1.y < .99) { vec4 pr = textureGrad(tTi, vec2((cel.x + p1.x) * .25, 1. - (cel.y + 3. - p1.y) * .25), gx, gy); col = mix(col, pr.rgb / max(pr.a, .01) * 1.15, pr.a); } col *= to * 1.1;
          }
          float ci = tipo > 2.5 && tipo < 3.5 && en < .5 ? 1. : 0.; en = mix(en, .48, lej * .92); col = mix(col, lz * .5, lej * (tipo > 2.5 && tipo < 3.5 ? 0. : .9));
          float di = fract((vMe.x + vMe.y * .8) * .11 + dot(cameraPosition.xz, Tg.xz) * .012); vec3 apagada = mix(uCenit * .55 + vec3(.012, .016, .035), uCenit * 1.25 + .02, step(.34, di) * step(di, .52) + step(.58, di) * step(di, .63)) * vSol.y;
          float marco = tipo < .5 ? 0. : (1. - franja(f.x, Hu.x + .03, Hu.y - .03, w.x) * franja(f.y, Hu.z + .025, Hu.w - .025, w.y)) * ni; if (tipo > 1.5 && tipo < 2.5 || tipo > 4.5 && tipo < 5.5) marco = max(marco, franja(f.x, .482, .518, w.x) * ni); if (tipo > 6.5) marco = 0.;
          vec3 chapa = vec3(.24, .26, .32) * (.85 + .15 * clamp(sin(vMe.y * 24.) * 4., -1., 1.) * clamp(1. - fwidth(vMe.y) * 9., 0., 1.));
          diffuseColor.rgb = mix(pared, mix(vec3(.004), ci > .5 ? chapa : vec3(.07, .065, .09), max(marco, ci)), hueco); totalEmissiveRadiance += mix(apagada, col * 1.05, en * uNoche) * hueco * (1. - marco) * (1. - ci);
        }`,
    },
  });
}

// --- Letreros y pantallas ---------------------------------------------------
// Nombres y anuncios inventados para esta isla.
const HOR = [['Salitre', '#ff5a3c'], ['Bar La Marea', '#38e6d0'], ['Timple Club', '#ff3f8e'], ['Gofio 24 h', '#ffc23a'], ['Hotel Médano', '#6fb8ff'], ['Neumáticos Picón', '#ff8a2a'], ['La Caldera', '#ff4a2a'], ['Papas y Mojo', '#8dff6a'], ['Alisio Audio', '#5ad8ff'], ['Faro Rojo', '#ff3030'], ['Sala Obsidiana', '#c08aff'], ['Churros del Muelle', '#ffd98a']];
const VER = [['HOTEL', '#ff5a3c'], ['CLUB', '#ff3f8e'], ['CINE', '#ffd24a'], ['MOJO', '#6dff8a'], ['RADIO', '#48dcff'], ['BILLAR', '#b48aff'], ['TALLER', '#ff9430'], ['PULPO', '#38e6d0']];
const CARTEL = [['Vino de ceniza', 'Bodega Malpaís Alto', '#3a0c14', '#ff6a3a'], ['Radio Calima', 'Toda la isla en el 98.7', '#04303a', '#48f0dc'], ['Sal de las Eras', 'Recogida a mano', '#0d2a52', '#ff8fb0'], ['Esta noche se corre', 'Barrio contra barrio', '#120a22', '#ff3d6e'], ['Queso Tabaiba', 'De cabra y de aquí', '#40280a', '#ffd257'], ['Refresco Tuno', 'Pica un poco', '#2c0634', '#ff4fd0'], ['Timple en directo', 'Sala Obsidiana', '#0a1a3e', '#7aa8ff'], ['Llantas Basalto', 'Negras como la isla', '#17181c', '#ffb02e']];
export const COLORES = { h: HOR.map(q => q[1]), v: VER.map(q => q[1]), c: CARTEL.map(q => q[3]) };
const N = 2048, uvDe = (x, y, w, h) => [(x + 2) / N, 1 - (y + h - 2) / N, (x + w - 2) / N, 1 - (y + 2) / N];
export const uvLetrero = { h: k => uvDe(0, (k % 12) * 128, 1024, 128), v: k => uvDe(1024 + (k % 8) * 128, 0, 128, 1024), c: k => uvDe(1024 + (k % 2) * 512, 1024 + Math.floor(k % 8 / 2) * 256, 512, 256) };

function texturaLetreros() {
  const [c, g] = lienzo(N, N); g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.textAlign = 'center'; g.textBaseline = 'middle';
  const tubo = (txt, x, y, font, col, max) => { // tubo de neón: halo, color y núcleo claro
    g.font = font; g.lineJoin = 'round'; for (const [bl, lw, a, k] of [[26, 9, .55, col], [10, 6, .9, col], [0, 2.4, 1, '#fff4ea']]) { g.save(); g.globalAlpha = a; g.shadowColor = col; g.shadowBlur = bl; g.strokeStyle = k; g.lineWidth = lw; g.strokeText(txt, x, y, max); g.restore(); }
  };
  HOR.forEach(([txt, col], i) => {
    const y = i * 128; g.save(); g.beginPath(); g.rect(0, y, 1024, 128); g.clip();
    if (i % 3 === 2) { g.fillStyle = col; g.fillRect(10, y + 12, 1004, 104); g.fillStyle = '#0c0a0c'; g.font = '800 84px "Saira", "Arial Narrow", sans-serif'; g.fillText(txt, 512, y + 68, 940); } else { tubo(txt, 512, y + 68, `${i % 2 ? '700' : 'italic 800'} 86px "Saira", "Arial Narrow", sans-serif`, col, 920); if (i % 2) { g.shadowColor = col; g.shadowBlur = 14; g.strokeStyle = col; g.lineWidth = 5; g.strokeRect(18, y + 14, 988, 100); } }
    g.restore();
  });
  VER.forEach(([txt, col], i) => {
    const x = 1024 + i * 128, paso = 1024 / (txt.length + .6); g.save(); g.beginPath(); g.rect(x, 0, 128, 1024); g.clip(); if (i % 2) { g.fillStyle = col; g.globalAlpha = .16; g.fillRect(x + 6, 6, 116, 1012); g.globalAlpha = 1; } g.shadowColor = col; g.shadowBlur = 12; g.strokeStyle = col; g.lineWidth = 6; g.strokeRect(x + 10, 10, 108, 1004); g.shadowBlur = 0;
    [...txt].forEach((l, k) => tubo(l, x + 64, paso * (k + .82), '800 118px "Saira", "Arial Narrow", sans-serif', col, 92)); g.restore();
  });
  CARTEL.forEach(([a, b, f, col], i) => {
    const x = 1024 + (i % 2) * 512, y = 1024 + Math.floor(i / 2) * 256; g.save(); g.beginPath(); g.rect(x, y, 512, 256); g.clip(); const gr = g.createLinearGradient(x, y, x + 512, y + 256); gr.addColorStop(0, f); gr.addColorStop(1, col); g.fillStyle = gr; g.fillRect(x, y, 512, 256); g.globalAlpha = .5; g.fillStyle = f; g.strokeStyle = '#fff';
    if (i % 4 === 0) for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x + 220 + k * 70, y + 256); g.lineTo(x + 330 + k * 60, y + 70 + k * 22); g.lineTo(x + 470 + k * 60, y + 256); g.fill(); }
    else if (i % 4 === 1) { g.lineWidth = 7; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(x + 440, y + 140, 22 + k * 26, -2.5, -.6); g.stroke(); } }
    else if (i % 4 === 2) { g.lineWidth = 6; for (let k = 0; k < 7; k++) { g.beginPath(); for (let u = 0; u <= 32; u++) g.lineTo(x + u * 16, y + 130 + k * 20 + Math.sin(u * .5 + k * .8) * 12); g.stroke(); } }
    else for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(x + 250 + k * 40, y + 256); g.lineTo(x + 350 + k * 40, y); g.lineTo(x + 366 + k * 40, y); g.lineTo(x + 266 + k * 40, y + 256); g.fill(); }
    g.globalAlpha = 1; g.textAlign = 'left'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 12; g.font = '800 60px "Saira", "Arial Narrow", sans-serif'; g.fillText(a, x + 26, y + 104, 460); g.font = '500 30px "Saira", "Arial Narrow", sans-serif'; g.fillText(b, x + 28, y + 158, 440); g.restore();
  });
  return textura(c, { aniso: 8 });
}
// Color del vértice: r fuerza, g parpadeo (0 o 1), b semilla. Las pantallas (g = .5) llevan puntos de luz y barrido.
export function materialLetreros() {
  return material({ map: texturaLetreros(), vertexColors: true }, { clave: 'letreros', parches: {
    vPars: 'varying vec2 vPx;', vFin: 'vPx = uv;', fPars: 'varying vec2 vPx;',
    albedo: `vec3 le = texture2D(map, vMapUv).rgb; float fu = vColor.r * 8., tipoL = vColor.g, se = vColor.b, on = 1.;
      if (tipoL > .8) on = .35 + .65 * step(.12, fract(sin(floor(uTiempo * 9. + se * 40.)) * 43.7)) * step(.05, fract(uTiempo * .23 + se)); else if (tipoL > .3) { vec2 px = vPx * 2048. / 4.; float ve = clamp(1.4 - max(fwidth(px).x, fwidth(px).y) * 1.6, 0., 1.); vec2 q = fract(px) - .5; le *= mix(1., 1.9 * smoothstep(.5, .22, length(q)), ve); le *= .86 + .20 * smoothstep(.0, .06, abs(fract(vPx.y * 4. - uTiempo * .22 + se) - .5)) ; }
      diffuseColor.rgb = vec3(.012); totalEmissiveRadiance += le * le * fu * on * (.18 + .82 * uNoche);`,
  } });
}

// --- Resplandores: discos y conos de luz que miran a la cámara ----------------
// lista: [x, y, z, radio, r, g, b, caída]. Caída > 0: cono hacia abajo de esa altura.
// lejos: metros a los que se apagan. desde: si se da, solo se ven a partir de ahí y crecen con la distancia, para que la ciudad brille desde el monte
export function crearResplandores(lista, lejos = 420, desde = 0) {
  if (!lista.length) return null;
  const g = new InstancedBufferGeometry(), q = new PlaneGeometry(2, 2); g.index = q.index; g.setAttribute('position', q.attributes.position); g.instanceCount = lista.length;
  g.setAttribute('aP', new InstancedBufferAttribute(new Float32Array(lista.flatMap(l => l.slice(0, 4))), 4)); g.setAttribute('aC', new InstancedBufferAttribute(new Float32Array(lista.flatMap(l => l.slice(4, 8))), 4));
  const m = new Mesh(g, new ShaderMaterial({ transparent: true, premultipliedAlpha: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, uniforms: { uLamparas: uniformes.uLamparas },
    vertexShader: `attribute vec4 aP, aC; varying vec2 vU; varying vec4 vC; varying float vL;
      void main(){ vU = position.xy; vC = aC; vec3 c = aP.xyz, F = cameraPosition - c; float d = length(F); vL = smoothstep(${lejos.toFixed(1)}, ${(lejos * .38).toFixed(1)}, d) * smoothstep(${desde ? `${desde.toFixed(1)}, ${(desde * 1.7).toFixed(1)}` : '1.5, 7.'}, d); float tam = aP.w${desde ? ' * (1. + d * .0022)' : ''}; F /= d; vec3 R = normalize(cross(vec3(0.,1.,0.), F)), U = aC.w > 0. ? vec3(0.,1.,0.) : cross(F, R);
        vec3 p = aC.w > 0. ? c + R * position.x * tam - vec3(0., (.5 - position.y * .5) * aC.w, 0.) : c + (R * position.x + U * position.y) * tam + F * .3; if (vL <= 0.) p = vec3(0., -1e4, 0.); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: `uniform float uLamparas; varying vec2 vU; varying vec4 vC; varying float vL; void main(){ float a; if (vC.w > 0.) { float y = .5 - vU.y * .5, an = .06 + .94 * y; a = exp(-pow(vU.x / an, 2.) * 3.6) * (1. - y) * (1. - y) * .55 * smoothstep(0., .04, y); } else { float d = length(vU); a = max(0., 1. - d); a = a * a * (.35 + .65 * a * a); } gl_FragColor = vec4(vC.rgb * a * vL * uLamparas, 0.); }`,
  })); m.frustumCulled = false; m.renderOrder = 5;
  const aP = g.getAttribute('aP'); m.poner = (k, si) => { aP.array[k * 4 + 3] = si ? lista[k][3] : 0; aP.needsUpdate = true; }; return m; // apaga o enciende uno
}
