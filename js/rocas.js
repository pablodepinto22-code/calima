// Peñascos sueltos: formas escaneadas con la roca del suelo de cada circuito proyectada encima.
import { BufferAttribute, BufferGeometry, Mesh } from './three.min.js';
import { material } from './materiales.js';
import { pieza } from './recursos.js';
import { azar, ruido } from './ruido.js';
import { punto, zonaEn } from './carretera.js';

const NS = 16;
// Rocas por cada 2 m de orilla y zona, y tamaño
const CUANTAS = { pinar: { montana: .16, costa: .10, tunel: .1 }, niebla: { montana: .22, ciudad: .05 }, malpais: { lava: .62, montana: .50, costa: .30, ciudad: .04, tunel: .3 } };
export function crearRocas(t, suelo, sol, luces, R, cabe, ligero = false, sectores = NS) {
  const F = R.B.rocas.info.rocas.map(f => ({ cerca: pieza(R.B.rocas, f.cerca, 3, 8), lejos: pieza(R.B.rocas, f.lejos, 3, 8) })), r = azar(555), K = CUANTAS[t.ficha.paisaje], S = Array.from({ length: sectores }, () => ({ p: [], n: [], o: [], c: [], i: [] }));
  for (let i = 0; i < t.n; i++) for (const lado of [-1, 1]) {
    const q = K[zonaEn(t, i)] || 0; if (r() > q) continue;
    const cerca = r() < .5, e = cerca ? 2.6 + r() * 9 : 10 + r() ** 1.6 * 90, P = punto(t, i, lado * (t.ancho[i] / 2 + e)), T = (cerca ? .35 + r() ** 3 * 1.5 : .7 + r() ** 2.4 * 3.4) * (.6 + ruido(P[0] / 40, P[2] / 40) * .9); if (e < T * 2.1 + 1.6 || (T > .9 && zonaEn(t, i) === 'ciudad') || !cabe(P[0], P[2], T, 1.2)) continue;
    const y = suelo.altura(P[0], P[2]); if (y < -.5) continue; const f = F[Math.floor(r() * F.length)][e < (ligero ? 7 : 26) ? 'cerca' : 'lejos'], a = r() * 6.283, c = Math.cos(a), s = Math.sin(a), al = T * (.7 + r() * .5), G = S[Math.floor(i / t.n * sectores)], b = G.p.length / 3, to = .78 + r() * .4;
    for (let v = 0; v < f.p.length; v += 3) { const x = f.p[v], z = f.p[v + 2], nx = f.n[v], nz = f.n[v + 2]; G.p.push(P[0] + (x * c + z * s) * T, y - al * .16 + f.p[v + 1] * al, P[2] + (z * c - x * s) * T); G.n.push(nx * c + nz * s, f.n[v + 1], nz * c - nx * s); G.o.push(f.o[v / 3] / 255); G.c.push(to, to, to); }
    for (const v of f.i) G.i.push(b + v);
  }
  const mat = material({ vertexColors: true, roughness: .9 }, { clave: 'roca' + t.ficha.paisaje, luz: true, uniforms: { tR: { value: R.T.roca.c }, tRn: { value: R.T.roca.n }, tB: { value: R.T.bosque.c } }, parches: {
    vPars: 'varying vec3 vMundo; varying vec3 vNorM;', vFin: 'vMundo = position; vNorM = normal;',
    fPars: 'varying vec3 vMundo; varying vec3 vNorM; uniform sampler2D tR, tRn, tB, uRuido; vec3 gN; float gRug;',
    albedo: `vec3 Nm = normalize(vNorM), w = pow(abs(Nm), vec3(4.)); w /= w.x + w.y + w.z; vec3 q = vMundo / 2.6; vec4 m = texture2D(uRuido, vMundo.xz * .09);
      diffuseColor.rgb *= texture2D(tR, q.zy).rgb * w.x + texture2D(tR, q.xz).rgb * w.y + texture2D(tR, q.xy).rgb * w.z; vec3 a = texture2D(tRn, q.zy).rgb, b = texture2D(tRn, q.xz).rgb, c = texture2D(tRn, q.xy).rgb;
      gRug = mix(a.z * w.x + b.z * w.y + c.z * w.z, .4, uMojado * .5); gN = vec3(0., a.y - .5, a.x - .5) * w.x + vec3(b.x - .5, 0., b.y - .5) * w.y + vec3(c.x - .5, c.y - .5, 0.) * w.z;
      if (uDetalle > .5) {
        vec3 grano = texture2D(uArido, q.xz * 1.8 + q.y * vec2(.8,1.3)).rgb;
        diffuseColor.rgb *= (1. + .73 * (grano.b - .5)) * (1. - .28 * uMojado);
        gN += vec3(grano.x - .5, grano.y - .5, grano.x - .5) * .22;
      }
      diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(tB, vMundo.xz / 2.1).rgb, smoothstep(.55,.95, Nm.y + (m.g - .5) * .7) * .55);`,
    dibujo: { albedo: 'vec3 Nm = normalize(vNorM), w = abs(Nm); vec2 uq = (w.y > max(w.x, w.z) ? vMundo.xz : w.x > w.z ? vMundo.zy : vMundo.xy) / 4.; diffuseColor.rgb *= texture2D(tR, uq).rgb; diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(tB, vMundo.xz / 2.1).rgb, smoothstep(.70, .76, Nm.y + (texture2D(uRuido, vMundo.xz * .09).g - .5) * .5) * .8);' },
    rugosidad: 'roughnessFactor = gRug;', normal: 'normal = normalize(normal + (viewMatrix * vec4(gN * 2., 0.)).xyz);',
  } });
  return S.filter(G => G.i.length).map(G => {
    const g = new BufferGeometry(), p = new Float32Array(G.p), n = new Float32Array(G.n); g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('normal', new BufferAttribute(n, 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(G.c), 3));
    g.setAttribute('aSol', new BufferAttribute(sol.hornear(p, n, { extra: i => G.o[i] }), 4, true)); g.setAttribute('aLuz', new BufferAttribute(luces.hornear(p, n), 3, true)); g.setIndex(G.i); g.computeBoundingSphere();
    const m = new Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; return m;
  });
}
