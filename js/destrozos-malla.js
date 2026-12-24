// Aspecto de los objetos que se rompen: una malla por tipo de pieza, dibujada por lotes alrededor de la cámara.
import { BufferGeometry, Color, DynamicDrawUsage, Float32BufferAttribute, InstancedBufferAttribute, InstancedMesh, Matrix4, Quaternion, Vector3 } from './three.min.js';
import { material } from './materiales.js';
import { Malla } from './malla.js';
import { azar } from './ruido.js';
import { lienzo, textura } from './texturas.js';
import { PIEZAS, SUELTA } from './destruccion.js';

// Marca por vértice: [se tiñe con el color de la pieza, lleva veta de madera, eje de la veta (0 x, .5 y, 1 z)]
const T = [1, 0, 0], N = [0, 0, 0], VX = [0, 1, 0], VY = [0, 1, .5], VZ = [0, 1, 1];
const PINO = [.50, .33, .17], VIEJA = [.33, .26, .19], ZINC = [.46, .48, .49, .8], NEGRO = [.035, .036, .04], BLANCO = [.78, .77, .73], AMBAR = [.80, .40, .035], CUERDA = [.55, .42, .20];
const cj = (m, x, y, z, sx, sy, sz, c, e = N, r = 0) => m.caja(x, y - sy / 2, z, sx, sy, sz, r, c, { emi: e, base: true });
const aro = (m, y0, y1, r0, r1, c, e = N, n = 14) => m.tubo([0, y0, 0], [0, y1, 0], r0, r1, n, c, e);
const tapa = (m, y, r, c, e = N, n = 14, arriba = true) => { for (let i = 0; i < n; i += 2) { const p = k => { const a = (arriba ? -k : k) / n * Math.PI * 2; return [Math.cos(a) * r, y, Math.sin(a) * r]; }; m.cara([0, y, 0], p(i), p(i + 1), p(i + 2), c, { emi: e }); } };

const FORMA = {
  cable(m) { aro(m, -.5, .5, .018, .018, [.10, .10, .10, .5], N, 5); },
  ancla(m) { cj(m, 0, 0, 0, .78, .62, .78, [.42, .41, .38]); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { cj(m, -.26 + i * .26, .05, s * .393, .13, .30, .012, i % 2 ? NEGRO : AMBAR); cj(m, s * .393, .05, -.26 + i * .26, .012, .30, .13, i % 2 ? NEGRO : AMBAR); } m.tubo([0, .3, 0], [0, .46, 0], .05, .05, 8, ZINC); },
  cono(m) { cj(m, 0, -.325, 0, .40, .05, .40, NEGRO); aro(m, -.30, -.06, .150, .108, AMBAR); aro(m, -.06, .12, .108, .074, BLANCO); aro(m, .12, .35, .074, .032, AMBAR); tapa(m, .35, .032, NEGRO); },
  bidon(m) { aro(m, -.46, .46, .29, .29, [.9, .9, .9, .35], T, 16); for (const y of [-.45, -.15, .15, .45]) aro(m, y - .022, y + .022, .305, .305, [.7, .7, .7, .45], T, 16); aro(m, -.10, .10, .292, .292, BLANCO, N, 16); tapa(m, .44, .29, [.6, .6, .6, .4], T, 16); tapa(m, -.44, .29, [.5, .5, .5, .4], T, 16, false); cj(m, .15, .46, .05, .07, .04, .07, ZINC); },
  deposito(m) { aro(m, -1.15, .80, 1.32, 1.32, [.92, .92, .92, .25], T, 22); for (const y of [-1.1, -.45, .2, .8]) aro(m, y - .04, y + .04, 1.36, 1.36, ZINC, N, 22); aro(m, .80, 1.15, 1.36, .12, [.75, .75, .75, .3], T, 22); tapa(m, -1.15, 1.32, ZINC, N, 22, false); cj(m, 0, 1.17, 0, .3, .08, .3, ZINC); cj(m, 1.36, -.2, 0, .06, 1.8, .36, ZINC); },
  tronco(m) { aro(m, -2.3, 2.3, .275, .255, [.20, .135, .085], VY, 11); tapa(m, 2.3, .255, [.62, .46, .27], N, 11); tapa(m, -2.3, .275, [.62, .46, .27], N, 11, false); m.tubo([.2, .7, 0], [.42, .95, .05], .06, .045, 6, [.22, .15, .09], N); },
  poste(m) { aro(m, -1.15, 1.15, .052, .048, PINO, VY, 8); }, tubo(m) { aro(m, -1.5, 1.5, .042, .042, ZINC, N, 8); for (const y of [-1.3, 0, 1.3]) aro(m, y - .05, y + .05, .062, .062, AMBAR, N, 8); },
  fruta(m) { const a = 5, b = 7; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const P = (u, v) => { const f = u / a * Math.PI, g = v / b * Math.PI * 2; return [Math.sin(f) * Math.cos(g) * .085, Math.cos(f) * .08, Math.sin(f) * Math.sin(g) * .085]; }; m.cara(P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), [.95, .95, .95], { emi: T }); } },
  sombrilla(m) { const n = 8, P = (k, r, y) => { const a = k / n * Math.PI * 2; return [Math.cos(a) * r, y, Math.sin(a) * r]; }; for (let k = 0; k < n; k++) { const c = k % 2 ? BLANCO : [.95, .95, .95], e = k % 2 ? N : T, A = P(k, 1.25, -.18), B = P(k + 1, 1.25, -.18), C = [0, .24, 0]; m.cara(B, A, C, C, c, { emi: e }); m.cara(A, B, C, C, c.map(v => v * .55), { emi: e }); const D = [A[0], -.34, A[2]], E = [B[0], -.34, B[2]]; m.cara(E, D, A, B, c, { emi: e }); m.cara(D, E, B, A, c, { emi: e }); } aro(m, .2, .34, .03, .02, PINO); },
  tablon(m) { for (let i = 0; i < 8; i++) cj(m, -1.05 + i * .3, 0, 0, .3, .24, .045, i % 2 ? AMBAR : BLANCO, VX); },
  viejo(m) { cj(m, 0, 0, 0, 4.4, .21, .045, VIEJA, VX); for (const x of [-1.9, 0, 1.9]) cj(m, x, 0, .028, .03, .03, .012, ZINC); }, pata(m) { m.tubo([0, -.52, -.27], [0, .52, 0], .035, .035, 6, PINO, VY); m.tubo([0, -.52, .27], [0, .52, 0], .035, .035, 6, PINO, VY); cj(m, 0, -.15, 0, .05, .06, .36, PINO, VZ); },
  caja(m) { cj(m, 0, 0, 0, .76, .66, .76, [.12, .085, .05]); for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { const y = -.27 + i * .18; cj(m, 0, y, s * .39, .82, .15, .03, PINO, VX); cj(m, s * .39, y, 0, .03, .15, .80, PINO, VZ); cj(m, 0, s * .345, -.30 + i * .2, .82, .03, .17, PINO, VX); } for (const x of [-1, 1]) cj(m, x * .37, 0, s * .405, .075, .72, .02, [.42, .27, .13], VY); } cj(m, 0, .06, .408, .30, .14, .012, [.95, .95, .95], T); },
  cesta(m) { cj(m, 0, -.13, 0, .60, .03, .42, [.9, .9, .9], T); for (const s of [-1, 1]) { cj(m, 0, 0, s * .205, .62, .29, .02, [.95, .95, .95], T); cj(m, s * .30, 0, 0, .02, .29, .42, [.85, .85, .85], T); } cj(m, 0, -.02, 0, .56, .16, .38, [.10, .10, .09]); },
  pale(m) { for (let i = 0; i < 5; i++) cj(m, 0, .06, -.42 + i * .21, 1.2, .025, .14, VIEJA, VX); for (const x of [-.5, 0, .5]) { cj(m, x, -.01, 0, .09, .11, 1, VIEJA, VZ); } for (const z of [-.42, 0, .42]) cj(m, 0, -.065, z, 1.2, .02, .1, VIEJA, VX); },
  toldo(m) { const n = 9, w = 2.7 / n; for (let i = 0; i < n; i++) { const c = i % 2 ? BLANCO : [.95, .95, .95], e = i % 2 ? N : T, x0 = -1.35 + i * w, x1 = x0 + w, P = (x, y, z) => [x, y, z]; m.cara(P(x0, .03, 1), P(x1, .03, 1), P(x1, .03, -1), P(x0, .03, -1), c, { emi: e }); m.cara(P(x1, .02, 1), P(x0, .02, 1), P(x0, .02, -1), P(x1, .02, -1), c.map(v => v * .6), { emi: e }); for (const s of [1, -1]) { const a = [P(x0, -.22, s), P(x1, -.22, s), P(x1, .03, s), P(x0, .03, s)]; m.cara(...a, c, { emi: e }); m.cara(...a.reverse(), c.map(v => v * .7), { emi: e }); } } },
  mostrador(m) { cj(m, 0, 0, 0, 2.4, .07, .8, PINO, VX); cj(m, 0, -.32, .36, 2.36, .58, .03, VIEJA, VX); }, mesa(m) { aro(m, .33, .37, .38, .38, [.62, .62, .60, .3], N, 18); tapa(m, .37, .38, [.62, .62, .60, .3], N, 18); aro(m, -.33, .33, .035, .035, ZINC); aro(m, -.37, -.33, .24, .10, NEGRO); },
  silla(m) { const c = [.95, .95, .95]; cj(m, 0, .02, 0, .44, .04, .42, c, T); cj(m, 0, .28, -.20, .44, .30, .03, c, T); for (const x of [-.19, .19]) for (const z of [-.18, .18]) m.tubo([x, -.43, z], [x, z < 0 ? .42 : 0, z], .016, .016, 5, ZINC); },
  fardo(m) { cj(m, 0, 0, 0, 1.24, .60, .60, [.62, .47, .20], VX); for (const x of [-.32, .32]) for (const [y, z, sy, sz] of [[.305, 0, .012, .62], [-.305, 0, .012, .62], [0, .305, .62, .012], [0, -.305, .62, .012]]) cj(m, x, y, z, .03, sy, sz, CUERDA); },
  piedra(m) { const r = azar(31), a = 5, b = 8, R = Array.from({ length: (a + 1) * b }, () => .74 + r() * .36), P = (i, j) => { const k = i % (a + 1) * b + j % b, f = i / a * Math.PI, g = (j % b) / b * Math.PI * 2, q = i === 0 || i === a ? .85 : R[k]; return [Math.sin(f) * Math.cos(g) * .33 * q, Math.cos(f) * .24 * q, Math.sin(f) * Math.sin(g) * .30 * q]; }; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const s = .7 + .4 * R[i * b + j]; m.cara(P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), [.145 * s, .115 * s, .105 * s]); } },
  andamio(m) { for (let i = 0; i < 3; i++) cj(m, 0, 0, -.3 + i * .3, 2.5, .045, .28, [.50, .51, .51, .7]); for (const x of [-1.2, 1.2]) cj(m, x, .0, 0, .05, .07, .9, AMBAR); },
  viga(m) { for (const y of [-.11, .11]) for (const z of [-.06, .06]) m.tubo([-2.8, y, z], [2.8, y, z], .024, .024, 6, AMBAR, N); for (let i = 0; i < 14; i++) { const x = -2.8 + i * .4, s = i % 2 ? 1 : -1; for (const z of [-.06, .06]) m.tubo([x, -.11 * s, z], [x + .4, .11 * s, z], .013, .013, 5, AMBAR, N); } },
  contenedor(m) { cj(m, 0, 0, 0, 2.2, 2.2, 4.5, [.8, .8, .8, .2], T); for (const s of [-1, 1]) { for (let i = 0; i < 17; i++) cj(m, s * 1.11, 0, -2.08 + i * .26, .05, 2.1, .13, [.95, .95, .95, .2], T); for (const x of [-1, 1]) cj(m, x * 1.09, 0, s * 2.24, .14, 2.3, .14, [.55, .55, .55, .3], T); for (const y of [-1, 1]) cj(m, 0, y * 1.09, s * 2.24, 2.3, .12, .12, [.55, .55, .55, .3], T); } for (const x of [-.55, .55]) { cj(m, x, 0, 2.27, .96, 2.0, .03, [.9, .9, .9, .2], T); for (const o of [-.2, .2]) m.tubo([x + o, -1, 2.31], [x + o, 1, 2.31], .022, .022, 6, ZINC); } },
  papelera(m) { aro(m, -.44, .34, .21, .24, [.9, .9, .9, .3], T, 14); aro(m, .34, .40, .26, .26, ZINC, N, 14); tapa(m, .36, .235, [.05, .05, .05], N, 14); tapa(m, -.44, .21, ZINC, N, 14, false); for (const y of [-.2, .06]) aro(m, y - .02, y + .02, .245, .25, ZINC, N, 14); },
  senal(m) { aro(m, -1.25, 1.2, .034, .034, ZINC, N, 8); const n = 20, D = (z, r, c, e, s) => { for (let i = 0; i < n; i += 2) { const p = k => { const a = s * k / n * Math.PI * 2; return [Math.cos(a) * r, .92 + Math.sin(a) * r, z]; }; m.cara([0, .92, z], p(i), p(i + 1), p(i + 2), c, { emi: e }); } }; D(.045, .32, BLANCO, N, 1); D(.052, .275, [.95, .95, .95], T, 1); D(.036, .32, ZINC, N, -1); cj(m, 0, .92, .058, .34, .085, .006, BLANCO); m.cara([.12, .80, .062], [.26, .92, .062], [.12, 1.04, .062], [.12, .92, .062], BLANCO); },
  buzon(m) { cj(m, 0, -.08, 0, .50, .98, .44, [.95, .95, .95, .2], T); m.tubo([-.25, .41, 0], [.25, .41, 0], .22, .22, 14, [.95, .95, .95, .2], T); cj(m, 0, -.59, 0, .54, .08, .48, NEGRO); cj(m, 0, .28, .225, .34, .05, .02, [.02, .02, .02]); cj(m, 0, -.12, .225, .30, .30, .012, BLANCO); },
  macetero(m) { cj(m, 0, -.10, 0, 1.46, .52, .52, [.95, .95, .95], T); cj(m, 0, .15, 0, 1.52, .06, .58, [.8, .8, .8], T); cj(m, 0, .185, 0, 1.38, .02, .44, [.05, .035, .025]); const r = azar(12); for (let i = 0; i < 9; i++) { const x = -.6 + i * .15, z = (r() - .5) * .26, h = .16 + r() * .22; for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28 + r(), P = [x + Math.cos(a) * .15, .18 + h, z + Math.sin(a) * .15], L = [x + Math.cos(a + 1.1) * .07, .19, z + Math.sin(a + 1.1) * .07], c = i % 3 ? [.10, .26, .07] : [.62, .16, .20]; m.cara([x, .19, z], L, P, P, c); m.cara(L, [x, .19, z], P, P, c.map(v => v * .7)); } } },
  pilar(m) { cj(m, 0, 0, .07, .20, 3.4, .03, [.44, .20, .09, .4]); cj(m, 0, 0, -.07, .20, 3.4, .03, [.44, .20, .09, .4]); cj(m, 0, 0, 0, .03, 3.4, .14, [.38, .17, .08, .4]); cj(m, 0, -1.66, 0, .42, .06, .42, ZINC); },
  lona(m) { const a = [[-2.1, -.75, 0], [2.1, -.75, 0], [2.1, .75, 0], [-2.1, .75, 0]]; m.cara(...a, [1, 1, 1], { uv: [0, 0, 1, 1] }); m.cara(a[1], a[0], a[3], a[2], [1, 1, 1], { uv: [0, 0, 1, 1] }); },
};
const APARTE = new Set(['farola', 'coche']); // los dibujan postes.js y aparcados.js
const TINTES = {
  papelera: ['#2f6f5e', '#33475c', '#7a3b22'], buzon: ['#d0a02c', '#a5451f', '#2c6a78'], macetero: ['#b0573a', '#8d8a80', '#4a6a72'], senal: ['#c8402a', '#2a6ab0', '#d49a1e'],
  bidon: ['#2c6a78', '#a5451f', '#c98f1c', '#4c5c45', '#7c3b2a'], deposito: ['#c9bfa6'], caja: ['#a5451f', '#1f5560', '#c98f1c'], cesta: ['#2c6a78', '#c8c3b4', '#a5451f'], fruta: ['#e08a16', '#5f8a26', '#c23a1c', '#e2bd2a'], toldo: ['#a5451f', '#1f6a66', '#c98f1c', '#3c5a80'], sombrilla: ['#a5451f', '#1f6a66', '#d0a02c'],
  silla: ['#c8c3b4', '#1f6a66', '#a5451f'], contenedor: ['#1f5560', '#a5451f', '#b98a1e', '#5a6058'], tronco: ['#ffffff', '#d8cfc4', '#bdb0a2'], piedra: ['#ffffff', '#cdbfb8'],
};

// Lona del andamio: rótulo de la carrera
function telaLona() {
  const [c, g] = lienzo(1024, 366); g.fillStyle = '#12313a'; g.fillRect(0, 0, 1024, 366); g.fillStyle = '#c2501f'; for (let i = -2; i < 9; i++) { g.beginPath(); g.moveTo(i * 150, 366); g.lineTo(i * 150 + 74, 366); g.lineTo(i * 150 + 234, 270); g.lineTo(i * 150 + 160, 270); g.fill(); }
  g.fillStyle = '#f2e6cf'; g.font = '900 178px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.setTransform(1, 0, -.16, 1, 22, 0); g.fillText('CALIMA', 512, 146, 900); g.setTransform(1, 0, 0, 1, 0, 0);
  const r = azar(8); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() < .5 ? '30,24,18' : '240,228,206'},${.03 + r() * .06})`; g.fillRect(r() * 1024, r() * 366, 1 + r() * 3, 10 + r() * 90); }
  return textura(c);
}

export function crearDestrozosMalla(t, D, luces) {
  const VERT = { vPars: 'attribute vec3 aMarca; attribute float aMetal; attribute float aLu; attribute vec3 aTinte; varying vec3 vMarca; varying float vMetal; varying float vLu; varying vec3 vTin; varying vec3 vLoc;', vFin: 'vMarca = aMarca; vMetal = aMetal; vLu = aLu; vTin = aTinte; vLoc = position;' };
  const comun = { fPars: 'varying vec3 vMarca; varying float vMetal; varying float vLu; varying vec3 vTin; varying vec3 vLoc; uniform sampler2D uRuido; float gR = 1.;', emision: 'if (vLu > .001) { vec3 nl = transpose(mat3(viewMatrix)) * normal; totalEmissiveRadiance += diffuseColor.rgb * vec3(1.,.68,.38) * min(vLu, 1.2) * (.16 + .34 * max(nl.y, 0.) + .12 * abs(nl.x)); } gSol *= 1. - uTunel;' };
  const mat = material({ vertexColors: true, roughness: .8, metalness: 0, envMapIntensity: .9 }, { sol: false, clave: 'destrozos', parches: { ...VERT, ...comun,
    albedo: `diffuseColor.rgb *= mix(vec3(1.), vTin, step(.5, vMarca.x)); vec4 sucio = texture2D(uRuido, vLoc.xy * .31 + vLoc.zz * .23 + vTin.xy);
      if (vMarca.y > .5) { vec3 l = vMarca.z < .25 ? vLoc : vMarca.z < .75 ? vLoc.yzx : vLoc.zxy; float ve = texture2D(uRuido, vec2(l.x * .11 + vTin.x, (l.y + l.z) * 1.7)).g, nu = texture2D(uRuido, vec2(l.x * .5, (l.y + l.z) * 3.1)).r; diffuseColor.rgb *= .52 + .75 * ve + .22 * (nu - .5); gR = 1.1; }
      else gR = .55 + .5 * sucio.g; diffuseColor.rgb *= .74 + .46 * sucio.r; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.10,.055,.03), smoothstep(.62,.74, sucio.g) * vMetal * .8);`,
    dibujo: { albedo: `diffuseColor.rgb *= mix(vec3(1.), vTin, step(.5, vMarca.x)); if (vMarca.y > .5) { vec3 l = vMarca.z < .25 ? vLoc : vMarca.z < .75 ? vLoc.yzx : vLoc.zxy; diffuseColor.rgb *= .86 + .26 * smoothstep(.48, .52, texture2D(uRuido, vec2(l.x * .11 + vTin.x, (l.y + l.z) * 1.7)).g); }` },
    rugosidad: 'roughnessFactor = clamp(gR * .8, .25, 1.);', metal: 'metalnessFactor = vMetal * .8;' } });
  const matLona = material({ map: telaLona(), roughness: .8 }, { sol: false, clave: 'lona', parches: { ...VERT, ...comun, emision: comun.emision + ' totalEmissiveRadiance += diffuseColor.rgb * uFarolas * .10;' } });
  const lotes = {}, mallas = [], M = new Matrix4(), P = new Vector3(), Q = new Quaternion(), UNO = new Vector3(1, 1, 1), col = new Color();
  const porTipo = {}; for (const p of D.piezas) if (!APARTE.has(p.tipo)) (porTipo[p.tipo] ||= []).push(p); // las farolas las dibuja la ciudad
  for (const [tipo, l] of Object.entries(porTipo)) {
    const m = new Malla(), g = new BufferGeometry(); FORMA[tipo](m); const A = (n, v, k) => g.setAttribute(n, new Float32BufferAttribute(v, k)); A('position', m.p, 3); A('normal', m.n, 3); A('uv', m.uv, 2); A('color', m.c, 3); A('aMarca', m.e, 3); A('aMetal', m.m, 1); g.setIndex(m.k);
    const tope = Math.min(l.length, 200), lu = new InstancedBufferAttribute(new Float32Array(tope), 1).setUsage(DynamicDrawUsage), ti = new InstancedBufferAttribute(new Float32Array(tope * 3), 3).setUsage(DynamicDrawUsage); g.setAttribute('aLu', lu); g.setAttribute('aTinte', ti);
    const I = new InstancedMesh(g, tipo === 'lona' ? matLona : mat, tope); I.instanceMatrix.setUsage(DynamicDrawUsage); I.count = 0; I.frustumCulled = false; I.castShadow = tipo !== 'fruta'; I.receiveShadow = true; I.matrixAutoUpdate = false; mallas.push(I); lotes[tipo] = { I, lu, ti, tope, n: 0 };
  }
  // Cada pieza guarda su color; la luz de las farolas se recalcula si se mueve. `piezas` puede cambiar de partida sin rehacer las mallas
  const datos = D.piezas.map(p => { const T = TINTES[p.tipo]; col.set(T ? T[Math.floor(p.tinte * .999 * T.length)] : '#ffffff'); return { c: [col.r, col.g, col.b], x: NaN, lu: 0 }; });
  const iluminar = (p, d) => { d.x = p.x + p.z; d.lu = luces ? luces.hornear([p.x, p.y + .3, p.z], [0, 1, 0])[0] / 255 * 8 : 0; };
  const dir = new Vector3();
  return {
    mallas,
    actualizar(E, camara, radio) {
      for (const k in lotes) lotes[k].n = 0; camara.getWorldDirection(dir); const cx = camara.position.x, cz = camara.position.z, R2 = radio * radio;
      for (const p of E.piezas) {
        const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz; if (d2 > R2 || APARTE.has(p.tipo) || p.estado === 2 || dx * dir.x + dz * dir.z < -14 || (d2 > 3600 && p.tipo === 'fruta')) continue;
        const L = lotes[p.tipo]; if (L.n >= L.tope) continue; const d = datos[p.k], i = L.n++; if (d.x !== p.x + p.z && (p.estado !== SUELTA || Number.isNaN(d.x) || i % 3 === 0)) iluminar(p, d);
        M.compose(P.set(p.x, p.y, p.z), Q.set(p.q[0], p.q[1], p.q[2], p.q[3]), UNO.set(1, p.largo || 1, 1)); M.toArray(L.I.instanceMatrix.array, i * 16); L.lu.array[i] = d.lu; L.ti.array.set(d.c, i * 3);
      }
      for (const k in lotes) { const L = lotes[k]; L.I.count = L.n; L.I.visible = L.n > 0; if (L.n) L.I.instanceMatrix.needsUpdate = L.lu.needsUpdate = L.ti.needsUpdate = true; }
    },
  };
}
export const TIPOS_CON_FORMA = Object.keys(FORMA), TIPOS = Object.keys(PIEZAS).filter(k => !APARTE.has(k));
