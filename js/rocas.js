// Peñascos sueltos: formas escaneadas con la roca del suelo de cada circuito proyectada encima.
import { BufferAttribute, BufferGeometry, Mesh } from './three.min.js';
import { material } from './materiales.js';
import { pieza } from './recursos.js';
import { sortearRocas } from './obras.js';

const NS = 28;
export function crearRocas(t, suelo, sol, luces, R, cabe, ligero = false, sectores = NS, lista = sortearRocas(t, suelo.altura, cabe)) {
  const F = R.B.rocas.info.rocas.map(f => ({ cerca: pieza(R.B.rocas, f.cerca, 3, 8), lejos: pieza(R.B.rocas, f.lejos, 3, 8) })), S = Array.from({ length: sectores }, () => ({ p: [], n: [], o: [], c: [], i: [] }));
  for (const { x: X, y, z: Z, T, e, f: cual, giro: a, al, i, tono: to } of lista) {
    const f = F[Math.floor(cual * F.length)][T / (e + 6) > (ligero ? .08 : .045) || e < (ligero ? 5 : 26) ? 'cerca' : 'lejos'] /* entera la que se ve grande desde la carretera: con noventa caras era una pirámide */, c = Math.cos(a), s = Math.sin(a), G = S[Math.floor(i / t.n * sectores)], b = G.p.length / 3;
    for (let v = 0; v < f.p.length; v += 3) { const x = f.p[v], z = f.p[v + 2], nx = f.n[v], nz = f.n[v + 2]; G.p.push(X + (x * c + z * s) * T, y - al * .16 + f.p[v + 1] * al, Z + (z * c - x * s) * T); G.n.push(nx * c + nz * s, f.n[v + 1], nz * c - nx * s); G.o.push(f.o[v / 3] / 255); G.c.push(to, to, to); }
    for (const v of f.i) G.i.push(b + v);
  }
  const mat = material({ vertexColors: true, roughness: .9 }, { clave: 'roca' + t.ficha.paisaje, luz: true, uniforms: { tR: { value: R.T.roca.c }, tRn: { value: R.T.roca.n }, tB: { value: R.T.bosque.c } }, parches: {
    vPars: 'varying vec3 vMundo; varying vec3 vNorM;', vFin: 'vMundo = position; vNorM = normal;',
    fPars: 'varying vec3 vMundo; varying vec3 vNorM; uniform sampler2D tR, tRn, tB, uRuido; vec3 gN; float gRug;',
    // Dos escalas de la misma roca: la de cerca y otra cinco veces mayor, que parte los peñascos grandes en grietas y resaltes
    albedo: `vec3 Nm = normalize(vNorM), q = vMundo / 2.6; vec4 m = texture2D(uRuido, vMundo.xz * .09 + vMundo.y * vec2(.05,.07)); vec3 an = abs(Nm) + (m.rgb - .5) * .3, qx = dFdx(q), qy = dFdy(q); bool ex = an.x > max(an.y, an.z), ey = !ex && an.y > an.z;
      vec2 u = ex ? q.zy : ey ? q.xz : q.xy; float nr = nivelDe(dot(qx, qx), dot(qy, qy)) + ladoDe(tR); vec3 c2 = textureLod(tR, u * .19 + .3, nr - 2.4).rgb, a = textureLod(tRn, u, nr).rgb, b = textureLod(tRn, u * .19 + .3, nr - 2.4).rgb;
      diffuseColor.rgb *= textureLod(tR, u, nr).rgb * vec3(${t.ficha.ciudad ? '.84,.97,1.12' : '1.,1.,1.'}) * mix(1., dot(c2, vec3(${t.ficha.paisaje === 'malpais' ? '6.7' : '4.6'})), .9); vec2 dn = (a.xy - .5) * 1.1 + (b.xy - .5) * 2.4;
      gRug = mix(a.z, .4, uMojado * .5); gN = ex ? vec3(0., dn.y, dn.x) : ey ? vec3(dn.x, 0., dn.y) : vec3(dn.x, dn.y, 0.);
      if (uDetalle > .5) {
        vec3 grano = texture2D(uArido, q.xz * 1.8 + q.y * vec2(.8,1.3)).rgb;
        diffuseColor.rgb *= (1. + .73 * (grano.b - .5)) * (1. - .28 * uMojado);
        gN += vec3(grano.x - .5, grano.y - .5, grano.x - .5) * .22;
      }
      diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(tB, vMundo.xz / 2.1).rgb, smoothstep(.62,.98, Nm.y + (m.g - .5) * .8) * .5);`,
    rugosidad: 'roughnessFactor = gRug;', normal: 'normal = normalize(normal + (viewMatrix * vec4(gN * 2., 0.)).xyz);',
  } });
  return S.filter(G => G.i.length).map(G => {
    const g = new BufferGeometry(), p = new Float32Array(G.p), n = new Float32Array(G.n); g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('normal', new BufferAttribute(n, 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(G.c), 3));
    g.setAttribute('aSol', new BufferAttribute(sol.hornear(p, n, { extra: i => G.o[i] }), 4, true)); g.setAttribute('aLuz', new BufferAttribute(luces.hornear(p, n), 3, true)); g.setIndex(G.i); g.computeBoundingSphere();
    const m = new Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; return m;
  });
}
