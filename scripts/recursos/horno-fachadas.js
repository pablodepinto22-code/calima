// Módulos de fachada modelados en 3D (vano de 3,3 x 3,2 m) y convertidos en color, normal y rugosidad.
// Alfa = 1 donde manda la pintura de la pared; 0 en carpinterías, cristales y toldos.
const { T, R, foto, Atlas, b64, azar } = globalThis;
const W = 3.3, H = 3.2, PX = 256, COL = 8, FIL = 4;
const M = {
  muro: { c: [1, 1, 1], r: .9, pared: 1 }, zocalo: { c: [.72, .70, .68], r: .9, pared: 1 }, piedra: { c: [.30, .27, .24], r: .85 }, blanco: { c: [.74, .73, .70], r: .45 }, verde: { c: [.045, .13, .08], r: .5 }, madera: { c: [.20, .105, .05], r: .6 }, maderaO: { c: [.10, .05, .026], r: .6 },
  alu: { c: [.30, .31, .32], r: .35 }, antracita: { c: [.055, .058, .062], r: .4 }, hierro: { c: [.03, .03, .032], r: .5 }, cristal: { c: [.030, .040, .046], r: .06 }, cristal2: { c: [.055, .066, .072], r: .06 }, visillo: { c: [.36, .35, .32], r: .10 }, persiana: { c: [.58, .56, .52], r: .55 }, chapa: { c: [.36, .38, .40], r: .4 }, toldo: { c: [.62, .20, .09], r: .85 }, toldo2: { c: [.72, .68, .60], r: .85 }, toldo3: { c: [.06, .25, .28], r: .85 }, planta: { c: [.07, .14, .04], r: .8 }, barro: { c: [.36, .15, .07], r: .85 }, oscuro: { c: [.012, .012, .014], r: .7 }, interior: { c: [.16, .12, .08], r: .2 },
};
const mats = {}; // un material por color y pasada
function mundo() {
  const g = new T.Group();
  return {
    g, caja(x, y, z, w, h, d, m) { const q = new T.Mesh(new T.BoxGeometry(w, h, d), null); q.position.set(x, y, z); q.userData.m = m; g.add(q); return q; },
    cil(x, y, z, r, h, m, eje) { const q = new T.Mesh(new T.CylinderGeometry(r, r, h, 12), null); q.position.set(x, y, z); if (eje === 'x') q.rotation.z = Math.PI / 2; if (eje === 'z') q.rotation.x = Math.PI / 2; q.userData.m = m; g.add(q); return q; },
    forma(pts, z, d, m, hueco) { const s = new T.Shape(pts.map(p => new T.Vector2(...p))); if (hueco) s.holes.push(new T.Path(hueco.map(p => new T.Vector2(...p)))); const q = new T.Mesh(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 24 }), null); q.position.z = z; q.userData.m = m; g.add(q); return q; },
  };
}
const rec = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
// Pared con un hueco; el fondo queda a `p` metros
function hueco(k, x0, y0, x1, y1, p = .16, m = 'muro') { k.forma(rec(-W / 2, 0, W / 2, H), -.3, .3, m, rec(x0, y0, x1, y1)); k.caja((x0 + x1) / 2, (y0 + y1) / 2, -p - .02, x1 - x0, y1 - y0, .02, 'cristal'); }
function marco(k, x0, y0, x1, y1, z, g, m, hojas = 2, traves = 0) {
  k.caja((x0 + x1) / 2, y0 + g / 2, z, x1 - x0, g, .06, m); k.caja((x0 + x1) / 2, y1 - g / 2, z, x1 - x0, g, .06, m); for (const x of [x0 + g / 2, x1 - g / 2]) k.caja(x, (y0 + y1) / 2, z, g, y1 - y0, .06, m);
  for (let i = 1; i < hojas; i++) k.caja(x0 + (x1 - x0) * i / hojas, (y0 + y1) / 2, z + .01, g * 1.5, y1 - y0, .06, m); for (let i = 1; i <= traves; i++) k.caja((x0 + x1) / 2, y0 + (y1 - y0) * i / (traves + 1), z, x1 - x0, g * .5, .045, m);
}
const visillos = (k, x0, y0, x1, y1, z, f, m = 'visillo') => { k.caja(x0 + (x1 - x0) * f / 2, (y0 + y1) / 2, z, (x1 - x0) * f, y1 - y0, .004, m); k.caja(x1 - (x1 - x0) * f / 2, (y0 + y1) / 2, z, (x1 - x0) * f, y1 - y0, .004, m); };
function lamas(k, x0, y0, x1, y1, z, m, n = 16) { const g = .05; marco(k, x0, y0, x1, y1, z, g, m, 1, 1); for (let i = 0; i < n; i++) { const q = k.caja((x0 + x1) / 2, y0 + g + (y1 - y0 - 2 * g) * (i + .5) / n, z, x1 - x0 - 2 * g, (y1 - y0) / n * .95, .012, m); q.rotation.x = -.6; } }
const persiana = (k, x0, y0, x1, y1, z, m = 'persiana') => { const n = Math.round((y1 - y0) / .055); for (let i = 0; i < n; i++) k.caja((x0 + x1) / 2, y0 + (y1 - y0) * (i + .5) / n, z, x1 - x0, (y1 - y0) / n * .82, .02, m); k.caja((x0 + x1) / 2, (y0 + y1) / 2, z - .01, x1 - x0, y1 - y0, .006, 'alu'); };
const reja = (k, x0, x1, y0, y1, z, n, m = 'hierro') => { for (let i = 0; i <= n; i++) k.caja(x0 + (x1 - x0) * i / n, (y0 + y1) / 2, z, .018, y1 - y0, .018, m); for (const y of [y0, y1]) k.caja((x0 + x1) / 2, y, z, x1 - x0 + .03, .035, .035, m); };
const maceta = (k, x, y, z, r) => { k.cil(x, y + .1, z, .09, .2, 'barro'); for (let i = 0; i < 16; i++) { const q = k.caja(x + (r() - .5) * .3, y + .26 + r() * .22, z + (r() - .5) * .2, .11, .05, .02, 'planta'); q.rotation.set(r() * 3, r() * 3, r() * 3); } };
const toldo = (k, x0, x1, y, m, sale = .9) => { const n = 11; for (let i = 0; i < n; i++) { const w = (x1 - x0) / n, q = k.caja(x0 + w * (i + .5), y - .24, sale / 2, w, .012, sale * 1.1, i % 2 ? 'blanco' : m); q.rotation.x = .42; k.caja(x0 + w * (i + .5), y - .50, sale * .97, w, .18, .012, i % 2 ? 'blanco' : m); } };

const MOD = [
  [ // casa canaria
    (k, r) => { hueco(k, -.55, .95, .55, 2.55); marco(k, -.55, .95, .55, 2.55, -.10, .07, 'verde', 2, 2); visillos(k, -.48, 1, .48, 2.5, -.155, .3); lamas(k, -1.12, .95, -.57, 2.55, .03, 'verde'); lamas(k, .57, .95, 1.12, 2.55, .03, 'verde'); k.caja(0, .9, .05, 1.3, .09, .2, 'piedra'); void r; },
    k => { hueco(k, -.55, .95, .55, 2.55); lamas(k, -.55, .95, 0, 2.55, -.05, 'verde'); lamas(k, 0, .95, .55, 2.55, -.05, 'verde'); k.caja(0, .9, .05, 1.3, .09, .2, 'piedra'); k.caja(0, 2.62, .02, 1.3, .13, .06, 'piedra'); },
    (k, r) => { hueco(k, -.5, .25, .5, 2.55); marco(k, -.5, .25, .5, 2.55, -.1, .07, 'madera', 2, 3); visillos(k, -.43, .3, .43, 2.5, -.155, .36); k.caja(0, .18, .22, 1.5, .1, .5, 'piedra'); reja(k, -.72, .72, .28, 1.18, .44, 13); maceta(k, .5, .24, .3, r); maceta(k, -.48, .24, .3, r); },
    k => { hueco(k, -.5, .25, .5, 2.35); marco(k, -.5, .25, .5, 2.35, -.1, .08, 'maderaO', 2, 3); k.caja(0, .14, .4, 2.7, .16, .85, 'maderaO'); for (const x of [-1.28, 0, 1.28]) k.caja(x, 1.6, .74, .11, 2.9, .11, 'madera'); for (let i = 0; i < 17; i++) k.caja(-1.2 + i * .15, .72, .74, .05, .9, .05, 'madera'); for (const y of [.28, 1.18]) k.caja(0, y, .74, 2.66, .09, .1, 'madera'); const q = k.caja(0, 2.92, .42, 2.9, .06, 1.05, 'barro'); q.rotation.x = .3; for (let i = 0; i < 18; i++) { const c = k.cil(-1.38 + i * .163, 2.95, .45, .055, 1.05, 'barro', 'z'); c.rotation.x = Math.PI / 2 + .3; } },
    k => { hueco(k, -.38, 1.2, .38, 2.2); marco(k, -.38, 1.2, .38, 2.2, -.1, .06, 'madera', 2, 1); for (const [x, y, w, h] of [[-.47, 1.7, .17, 1.3], [.47, 1.7, .17, 1.3], [0, 2.32, 1.1, .2], [0, 1.1, 1.2, .16]]) k.caja(x, y, .02, w, h, .06, 'piedra'); reja(k, -.36, .36, 1.22, 2.18, .02, 6); },
    k => { k.caja(0, H / 2, -.15, W, H, .3, 'muro'); k.cil(1.3, H / 2, .06, .05, H, 'blanco'); k.caja(1.3, 1, .04, .16, .04, .1, 'hierro'); },
    (k, r) => { hueco(k, -.95, .95, .95, 2.45); marco(k, -.95, .95, .95, 2.45, -.1, .07, 'blanco', 4, 1); visillos(k, -.88, 1, .88, 2.4, -.155, .22); k.caja(0, .9, .06, 2.1, .09, .22, 'piedra'); for (let i = 0; i < 3; i++) maceta(k, -.6 + i * .6, .94, .08, r); },
    k => { k.caja(0, H / 2, -.15, W, H, .3, 'muro'); },
  ], [ // pisos modernos
    k => { hueco(k, -.8, .95, .8, 2.45); marco(k, -.8, .95, .8, 2.45, -.1, .06, 'alu', 2); persiana(k, -.75, 1.75, .75, 2.4, -.075); visillos(k, -.75, 1, .75, 1.75, -.155, .25); k.caja(0, .92, .03, 1.75, .05, .12, 'alu'); },
    k => { hueco(k, -1.3, .12, 1.3, 2.7, .28); marco(k, -1.0, .12, .7, 2.5, -.24, .07, 'antracita', 2); visillos(k, -.95, .2, .65, 2.45, -.275, .3); k.caja(0, .08, .28, 3.0, .16, .8, 'blanco'); k.caja(0, .66, .66, 2.95, .95, .02, 'cristal2'); k.caja(0, 1.16, .66, 3.0, .045, .05, 'alu'); },
    k => { hueco(k, -.7, 1.0, .7, 2.4); marco(k, -.7, 1.0, .7, 2.4, -.1, .06, 'blanco', 2); visillos(k, -.65, 1.05, .65, 2.35, -.155, .5); k.caja(.95, .55, .2, .85, .55, .32, 'blanco'); k.cil(.85, .55, .37, .2, .02, 'antracita', 'z'); },
    k => { hueco(k, -.8, .95, .8, 2.45); marco(k, -.8, .95, .8, 2.45, -.1, .06, 'alu', 2); persiana(k, -.75, 1.0, .75, 2.4, -.075); k.caja(0, .92, .03, 1.75, .05, .12, 'alu'); },
    (k, r) => { hueco(k, -1.35, .12, 1.35, 2.75, .29); marco(k, -.5, .12, 1.2, 2.5, -.25, .07, 'blanco', 2); k.caja(0, .08, .24, 3.1, .16, .7, 'muro'); k.caja(0, .62, .56, 3.1, .92, .1, 'muro'); k.caja(0, 1.1, .56, 3.14, .05, .16, 'blanco'); for (let i = 0; i < 4; i++) maceta(k, -1.1 + i * .3, 1.0, .45, r); },
    k => { hueco(k, -.35, .3, .35, 2.7); marco(k, -.35, .3, .35, 2.7, -.1, .06, 'antracita', 1, 1); k.caja(0, 2.76, .05, .9, .05, .16, 'antracita'); },
    k => { k.caja(0, H / 2, -.15, W - .03, H, .3, 'muro'); k.caja(0, .03, 0, W, .06, .03, 'zocalo'); },
    k => { hueco(k, -1.25, .9, 1.25, 2.4); marco(k, -1.25, .9, 1.25, 2.4, -.1, .06, 'antracita', 3); visillos(k, -1.2, .95, 1.2, 2.35, -.155, .18); k.caja(0, .86, .04, 2.7, .05, .14, 'alu'); },
  ], Array.from({ length: 8 }, (_, i) => (k, r) => { // oficinas
    k.caja(0, H / 2, -.2, W, H, .1, i % 3 ? 'cristal' : 'cristal2'); k.caja(0, .36, -.08, W, .72, .1, i % 4 === 3 ? 'antracita' : 'alu'); for (let q = 0; q <= 3; q++) k.caja(-W / 2 + q * W / 3, H / 2, .02, .07, H, .22, 'alu'); for (const y of [.74, 3.16]) k.caja(0, y, 0, W, .07, .16, 'alu');
    for (let q = 0; q < 3; q++) if (r() < .55) { const h = .3 + r() * 1.7; k.caja(-W / 2 + (q + .5) * W / 3, 3.12 - h / 2, -.145, W / 3 - .08, h, .005, 'visillo'); }
  }), [ // bajos comerciales (se estiran a 4 m)
    k => { hueco(k, -1.4, .3, .35, 2.5, .2); k.forma(rec(.55, .02, 1.4, 2.5), -.12, .02, 'cristal2'); marco(k, -1.4, .3, .35, 2.5, -.12, .07, 'antracita', 2); marco(k, .5, .02, 1.42, 2.5, -.0, .08, 'antracita', 1, 0); k.caja(-.5, .75, -.19, 1.6, .7, .01, 'interior'); k.caja(0, .15, .02, W, .3, .06, 'piedra'); k.caja(0, 2.85, .06, 3.1, .5, .1, 'blanco'); },
    k => { hueco(k, -1.4, .02, 1.4, 2.45, .24); marco(k, -1.4, .02, 1.4, 2.45, -.16, .08, 'madera', 4, 1); k.caja(0, .6, -.23, 2.6, 1, .01, 'interior'); toldo(k, -1.6, 1.6, 2.95, 'toldo'); },
    k => { hueco(k, -1.3, 0, 1.3, 2.7, .12); persiana(k, -1.3, 0, 1.3, 2.7, -.08, 'chapa'); k.caja(0, 2.78, .03, 2.8, .14, .1, 'piedra'); },
    k => { const a = Array.from({ length: 25 }, (_, i) => [Math.cos(i / 24 * Math.PI) * .85, 1.9 + Math.sin(i / 24 * Math.PI) * .85]), h = [[-.85, 0], [.85, 0], ...a]; k.forma(rec(-W / 2, 0, W / 2, H), -.3, .3, 'muro', h); k.forma([[-1.08, 0], [1.08, 0], ...a.map(([x, y]) => [x * 1.27, 1.9 + (y - 1.9) * 1.27])], 0, .05, 'piedra', h); k.forma(h, -.2, .06, 'madera'); for (const s of [-1, 1]) for (let j = 0; j < 3; j++) k.caja(s * .41, .45 + j * .75, -.12, .58, .58, .04, 'maderaO'); k.caja(0, 1.3, -.1, .04, 2.6, .05, 'oscuro'); },
    k => { hueco(k, -1.45, .02, 1.45, 2.5, .26); k.caja(0, 1.2, -.255, 2.8, 2.4, .01, 'interior'); for (let i = 0; i < 4; i++) marco(k, -1.42 + i * .72, .02, -.74 + i * .72, 2.45, -.14 + (i % 2) * .08, .07, 'verde', 1, 2); toldo(k, -1.6, 1.6, 2.95, 'toldo3', 1.1); },
    k => { hueco(k, -.6, 1.0, .6, 2.4); marco(k, -.6, 1.0, .6, 2.4, -.1, .06, 'madera', 2, 1); reja(k, -.62, .62, .98, 2.42, .06, 9); for (const y of [1.45, 1.95]) k.caja(0, y, .06, 1.24, .025, .025, 'hierro'); k.caja(0, .35, .02, W, .7, .05, 'piedra'); },
    k => { k.caja(0, H / 2, -.15, W, H, .3, 'muro'); k.caja(0, .35, .02, W, .7, .05, 'piedra'); },
    k => { hueco(k, -.7, 0, .7, 2.5, .22); for (const s of [-1, 1]) { k.caja(s * .34, 1.2, -.12, .66, 2.4, .05, 'maderaO'); for (let j = 0; j < 4; j++) k.caja(s * .34, .33 + j * .58, -.085, .48, .44, .03, 'madera'); } for (const s of [-1, 1]) k.caja(s * .82, 1.3, .03, .24, 2.6, .08, 'piedra'); k.caja(0, 2.65, .04, 1.95, .28, .1, 'piedra'); toldo(k, -1.1, 1.1, 3.1, 'toldo2', .6); },
  ],
];
globalThis.fachadas = async () => {
  const e = new T.Scene(), r = azar(404), grupos = [];
  MOD.forEach((fila, f) => fila.forEach((fn, c) => { const k = mundo(); fn(k, r); k.g.position.set((c + .5) * W, (FIL - 1 - f) * H, 0); e.add(k.g); grupos.push(k.g); }));
  const cam = new T.OrthographicCamera(0, W * COL, H * FIL, 0, -5, 20), AW = PX * COL, AH = PX * FIL, mallas = []; e.traverse(o => o.isMesh && mallas.push(o));
  // Cada módulo se recorta a su casilla
  const recorta = `varying vec3 vW; varying float vC; void casilla(){ if (abs(vW.x - vC) > ${(W / 2 - .0005).toFixed(4)}) discard; }`;
  const vs = 'varying vec3 vW; varying float vC; varying vec3 vN; uniform float uC; void main(){ vec4 p = modelMatrix * vec4(position,1.); vW = p.xyz; vC = uC; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * p; }';
  const pasada = (fs, ss) => { for (const m of mallas) { const q = M[m.userData.m]; m.material = new T.ShaderMaterial({ vertexShader: vs, fragmentShader: `${recorta} varying vec3 vN; uniform vec3 uCol; uniform float uR; void main(){ casilla(); ${fs} }`, uniforms: { uCol: { value: new T.Vector3(...q.c) }, uR: { value: q.r }, uC: { value: m.parent.position.x } } }); } return foto(e, cam, AW, AH, ss); };
  const color = pasada('gl_FragColor = vec4(uCol, 1.);', 2), normal = pasada('gl_FragColor = vec4(vN.xy * .5 + .5, uR, 1.);', 2);
  for (const m of mallas) m.userData.p = M[m.userData.m].pared || 0; const mk = pasada('gl_FragColor = vec4(uCol.r > .999 || abs(uCol.r - .72) < .001 && uCol.b < .69 ? 1. : 0.);'.replace('vec4(', 'vec4(vec3(').replace('0.);', '0.), 1.);'), 2);
  // Oclusión: media de muchas luces con sombra repartidas por la semiesfera visible
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; const L = new T.DirectionalLight(0xffffff, Math.PI); L.castShadow = true; L.shadow.mapSize.set(2048, 1024); Object.assign(L.shadow.camera, { left: -14.5, right: 14.5, top: 8.5, bottom: -8.5, near: 1, far: 60 }); L.shadow.bias = -.0012; L.shadow.normalBias = .012; e.add(L, L.target); L.target.position.set(W * COL / 2, H * FIL / 2, 0);
  const gris = new T.MeshLambertMaterial({ color: 0xffffff }); for (const m of mallas) { m.material = gris; m.castShadow = m.receiveShadow = true; }
  const ao = new Float32Array(AW * AH), N = 30; let w = 0;
  for (let i = 0; i < N; i++) { const z = 1 - (i + .5) / N * .93, a = i * 2.39996, s = Math.sqrt(1 - z * z), d = [s * Math.cos(a), s * Math.sin(a), z], pe = .75 + .5 * Math.max(0, d[1]) - .25 * Math.max(0, -d[1]); L.position.set(L.target.position.x + d[0] * 30, L.target.position.y + d[1] * 30, d[2] * 30); const f = foto(e, cam, AW, AH, 1); for (let k = 0; k < ao.length; k++) ao[k] += f[k * 4] / 255 * pe; w += z * pe; }
  const o = new Atlas(AW, AH), n = new Atlas(AW, AH), sr = v => v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055;
  for (let k = 0; k < ao.length; k++) { const q = Math.min(1.08, (ao[k] / w) ** .85); for (let c = 0; c < 3; c++) { o.d[k * 4 + c] = sr(Math.min(1, color[k * 4 + c] / 255 * q * (mk[k * 4] > 127 ? .94 : 1))) * 255; n.d[k * 4 + c] = normal[k * 4 + c]; } o.d[k * 4 + 3] = mk[k * 4]; n.d[k * 4 + 3] = 255; }
  void b64; return { color: o.bytes(), normal: n.bytes(), tam: [AW, AH] };
};
