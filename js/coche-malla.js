// Coches: carrocería, cristales, interior y ruedas a partir de las mallas de recursos/coches.
import { AddEquation, BufferAttribute, CanvasTexture, Color, CustomBlending, Group, Mesh, MeshBasicMaterial, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, SrcAlphaFactor, SRGBColorSpace, ZeroFactor } from './three.min.js';
import { material, uniformes } from './materiales.js';
import { aGeometria, pieza } from './recursos.js';
import { lienzo, texturaContacto, texturaNeon } from './texturas.js';
import { llanta } from './llantas.js';
import { GLSL_VINILO, TIPOS, VINILO } from './vinilos.js';
import { GLSL_CIUDAD } from './fachadas.js';

export const PINTURAS = {
  brasa: { base: '#b01c06', perla: '#ff6a1c', metal: .25 }, jable: { base: '#c98a1e', perla: '#ffd27a', metal: .35 }, marea: { base: '#045a66', perla: '#2fd0c0', metal: .45 },
  basalto: { base: '#15171b', perla: '#6b7686', metal: .5 }, tajinaste: { base: '#7a0a26', perla: '#ff3d6e', metal: .35 }, salitre: { base: '#c9cac6', perla: '#ffffff', metal: .12 },
  retama: { base: '#d8a406', perla: '#fff08a', metal: .15 }, laurel: { base: '#0b3b22', perla: '#4fae5a', metal: .4 }, noche: { base: '#0a1c4a', perla: '#3f7bff', metal: .45 }, tierra: { base: '#7c5a3a', perla: '#d8a878', metal: .3 }, plata: { base: '#8d9399', perla: '#dfe7ee', metal: .75 },
};
// Llanta, color de la llanta, color de la pinza y luz bajo el chasis de cada modelo
const RUEDA = { guirre: ['aspa', 'grafito', 0xd8a012], perenquen: ['cuenco', 'blanco', 0xd8580c], malpais: ['cuenco', 'bronce', 0xb8240c], cernicalo: ['malla', 'bronce', 0x1c5f8a], tabaiba: ['campo', 'grafito', 0xc06a10], alisio: ['disco', 'negro', 0xe8b21c], jameo: ['estrella', 'plata', 0xb8240c], mencey: ['estrella', 'bronce', 0x0c0d0f] };
const METAL = { grafito: [0x3a3d43, .28, .9], bronce: [0x7a5024, .30, .9], blanco: [0xc9c8c2, .34, .1], negro: [0x121316, .24, .6], plata: [0x9a9ea5, .20, .95] };
export const NEON = { guirre: '#ff5a1a', perenquen: '#19e0c4', malpais: '#ff7a10', cernicalo: '#ffc21a', tabaiba: '#ff9a2a', alisio: '#2aa8ff', jameo: '#ff2f78', mencey: '#3dff8a' };
const cache = new Map();
function geometrias(B, id) {
  if (cache.has(id)) return cache.get(id);
  const saca = b => { const o = {}; for (const [k, d] of Object.entries(b.info.partes)) if (d.ni) o[k] = aGeometria(pieza(b, d, 4)); return o; };
  const g = { p: saca(B[id]), info: B[id].info }; g.p.placa0?.setAttribute('uv', new BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2)); if (!cache.has('rueda')) cache.set('rueda', saca(B.rueda)); cache.set(id, g); return g;
}
const matriculas = new Map();
function matricula(texto) {
  if (matriculas.has(texto)) return matriculas.get(texto);
  const [c, g] = lienzo(512, 128); g.fillStyle = '#e9e6dc'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#0c5f66'; g.fillRect(0, 0, 54, 128); g.fillStyle = '#e8a33c'; g.beginPath(); g.moveTo(8, 98); g.lineTo(23, 40); g.lineTo(31, 40); g.lineTo(46, 98); g.fill();
  g.strokeStyle = '#22252a'; g.lineWidth = 6; g.strokeRect(3, 3, 506, 122); g.fillStyle = '#17191d'; g.font = '700 92px "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texto, 284, 70, 420);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; matriculas.set(texto, t); return t;
}

// Reflejo del mundo sobre la chapa: horizonte con siluetas que corren con el coche y copas de árboles en el monte
const REFLEJO = `{
    vec3 M = cameraPosition + vCalima; float ro = roughness, a = atan(R.z, R.x);
    float per = texture2D(uRuido, vec2(a * .55 + dot(M.xz, vec2(.004,.0031)), .37)).r * .55 + texture2D(uRuido, vec2(a * 2.1 + dot(M.xz, vec2(.011,-.009)), .71)).g * .45;
    float alt = .02 + per * mix(.20, .62, uBosque), bor = .015 + ro * .5, sil = smoothstep(alt + bor, alt - bor, R.y) * smoothstep(-.06 - bor, .02, R.y);
    vec2 pc = M.xz * .05 + R.xz / max(R.y, .15) * .22; float copa = smoothstep(.40,.60, texture2D(uRuido, pc * .33).g) * uBosque * smoothstep(.10,.42, R.y) * (1. - ro * .6);
    vec3 cs = mix(vec3(.16,.15,.13), vec3(.050,.060,.026), uBosque) * (.6 + per); C = mix(C, cs, sil * .85); C = mix(C, cs * 1.3, copa * .72);
    C *= 1. - uTunel * .96; if (uTunel > .01) { float av = dot(M.xz, uFaroDir.xz); vec3 lu = vec3(3.4,2.4,1.35) * smoothstep(.86,.97, R.y) * step(.45, fract((av + dot(R.xz, uFaroDir.xz) / max(R.y,.2) * 5.) / 12.)); C += (vec3(.10,.085,.065) * smoothstep(-.2,.6,R.y) + lu * (1. - ro)) * uTunel; }
    if (uUrbe > .01) { vec3 Rk = normalize(R + vec3(sin(M.z * .021 + M.x * .013), 0., cos(M.x * .019 - M.z * .011)) * .55 * (1. - abs(R.y))); float ne = texture2D(uRuido, vec2(atan(Rk.z, Rk.x) * .8 + dot(M.xz, vec2(.006, .0047)), R.y * .35 + .2)).r; C += uUrbe * (1. - uTunel) * (ciudadReflejada(Rk, ro * .35) * 1.15 + mix(vec3(1.,.22,.42), vec3(.15,.75,1.), smoothstep(.44,.56, ne)) * smoothstep(.55,.72, texture2D(uRuido, vec2(atan(Rk.z, Rk.x) * 1.7 - dot(M.xz, vec2(.009, -.007)), .63)).g) * smoothstep(-.04,.06, R.y) * smoothstep(.62,.18, R.y) * 1.5); }
    // Farolas: puntos de luz que recorren la chapa
    if (uFarolas > .01) for (int i = 0; i < 3; i++) { vec3 q = uLamp[i].xyz - M; float dq = length(q); C += vec3(1.,.68,.38) * uLamp[i].w * smoothstep(1. - .10 / (dq + 4.) - ro * ro * .22, 1., dot(R, q / dq)) * (11. - 10. * min(1., ro * 1.6)); }
  }`;
const LAMP = 'uniform vec4 uLamp[3];' + GLSL_CIUDAD, LUZ = 'if (uTunel > .01) { vec3 nt = transpose(mat3(viewMatrix)) * normal; totalEmissiveRadiance += diffuseColor.rgb * vec3(1.,.72,.42) * uTunel * (.30 + .85 * max(nt.y, 0.) + .25 * abs(nt.x)); } if (uFarolas > .01) { vec3 M = cameraPosition + vCalima, nm = transpose(mat3(viewMatrix)) * normal; for (int i = 0; i < 3; i++) { vec3 q = uLamp[i].xyz - M; float d2 = dot(q, q); totalEmissiveRadiance += diffuseColor.rgb * vec3(1.,.68,.38) * uLamp[i].w * (.12 + .88 * max(dot(nm, q) / sqrt(d2), 0.)) * 88. / (d2 + 26.); } }';
const faros = { faros: false, sol: false };
const O = { vPars: 'attribute float aO; varying float vO2; varying vec3 vPos;', vFin: 'vO2 = aO; vPos = position;' }, OF = 'varying float vO2; varying vec3 vPos; uniform sampler2D uRuido; ' + LAMP;
let comunes;
export const materialesCoche = () => materiales();
function materiales() {
  if (comunes) return comunes;
  const def = (op, clave, extra = '', luz = '') => material(op, { ...faros, clave, parches: { ...O, fPars: OF, reflejo: REFLEJO, emision: LUZ + luz, albedo: `gAO *= vO2; gSol *= 1. - uTunel; ${extra}` } });
  comunes = {
    carbono: def({ color: 0x0c0d0f, roughness: .34, metalness: .1 }, 'carbono', 'vec2 tr = vPos.xz * 95. + vPos.y * 60.; float te = step(.5, fract((floor(tr.x) + floor(tr.y)) * .5)); diffuseColor.rgb *= .7 + .9 * te;'),
    negro: def({ color: 0x0b0b0c, roughness: .62 }, 'negro'), interior: def({ color: 0x17181a, roughness: .8 }, 'negro'), cuero: def({ color: 0x3a2016, roughness: .6 }, 'negro'),
    cromo: def({ color: 0xc9ccd0, roughness: .14, metalness: 1 }, 'negro'), faro: def({ color: 0xd6dade, roughness: .10, metalness: .75, emissive: 0xfff2df, emissiveIntensity: .55 }, 'faro', '', ' totalEmissiveRadiance *= 1. + uFaros * 3.2;'), ambar: def({ color: 0xb35408, roughness: .25, emissive: 0xff7a10, emissiveIntensity: .10 }, 'negro'),
    cristal: material({ color: 0x0a0d0d, roughness: .03, metalness: 0, transparent: true, opacity: .62, envMapIntensity: 1.25 }, { ...faros, clave: 'cristal', parches: { ...O, fPars: OF, reflejo: REFLEJO, emision: LUZ, albedo: 'gSol *= 1. - uTunel;', fin: '{ float l = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b)); gl_FragColor.a = clamp(diffuseColor.a + l * .5, 0., 1.); }' } }),
    goma: def({ color: 0x131314, roughness: .88 }, 'goma', 'float rr = length(vPos.yz); diffuseColor.rgb *= rr > .355 ? 1.25 : 1.; diffuseColor.rgb += vec3(.03,.024,.016) * smoothstep(.36,.38,rr);'),
    llanta: def({ color: 0x5b5f66, roughness: .26, metalness: .92 }, 'negro'), disco: def({ color: 0x8c8a86, roughness: .34, metalness: .95 }, 'negro'), pinza: def({ color: 0xb8240c, roughness: .4 }, 'negro'),
  };
  comunes.aparcado = def({ color: 0xffffff, roughness: .22, metalness: .35, envMapIntensity: 1.1 }, 'negro'); comunes.lunaOscura = def({ color: 0x07090a, roughness: .05 }, 'negro'); comunes.pilotoApagado = def({ color: 0x4a0705, roughness: .2 }, 'negro');
  comunes.llantas = Object.fromEntries(Object.entries(METAL).map(([k, [color, roughness, metalness]]) => [k, def({ color, roughness, metalness }, 'negro')])); comunes.pinzas = {};
  comunes.pinzaDe = c => comunes.pinzas[c] ||= def({ color: c, roughness: .4 }, 'negro');
  return comunes;
}

let serie = 0;
export function crearCocheMalla(R, id, pintura, { calidad = 2 } = {}) {
  const G = geometrias(R.B, id), P = PINTURAS[pintura], I = G.info, M = materiales(), raiz = new Group(), chasis = new Group(), Ru = cache.get('rueda');
  const V = VINILO[id], neonC = new Color(NEON[id]), uNeon = { value: 0 };
  const pint = material({ color: P.base, metalness: P.metal, roughness: .38, envMapIntensity: 1.1, ...(calidad ? { clearcoat: 1, clearcoatRoughness: .025 } : {}) }, {
    tipo: calidad ? 'fis' : 'std', ...faros, clave: 'pintura', uniforms: { uPerla: { value: new Color(P.perla) }, uVin: { value: V ? TIPOS.indexOf(V.tipo) : 0 }, uAncho: { value: I.medio - .035 }, uV1: { value: new Color(V?.a) }, uV2: { value: new Color(V?.b) }, uNeonC: { value: neonC }, uNeon },
    parches: {
      ...O, fPars: OF + ' uniform vec3 uPerla, uNeonC; uniform float uNeon;' + GLSL_VINILO, reflejo: REFLEJO, emision: LUZ + ' if (uNeon > .01) totalEmissiveRadiance += uNeonC * uNeon * (.03 + diffuseColor.rgb) * .9 * smoothstep(.42, .12, vPos.y);', albedo: 'if (uVin > .5) { vec2 vi = vinilo(vPos); diffuseColor.rgb = mix(mix(diffuseColor.rgb, uV1, vi.x), uV2, vi.y); } gAO *= vO2; gSol *= 1. - uTunel; float polvo = smoothstep(.62,.18, vPos.y) * (.35 + .65 * texture2D(uRuido, vPos.zy * .9).g) * smoothstep(-.2,.6, abs(vPos.z));',
      rugosidad: `roughnessFactor = mix(${calidad ? '.38' : '.16'}, .8, polvo * .45);`,
      // Escamas metálicas y tono perlado de refilón
      normal: 'float ref2 = 1. - abs(dot(normalize(vViewPosition), normal)); vec3 es = texture2D(uRuido, vPos.xz * 9. + vPos.y * 7.).rgb; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * .35 + uPerla * .42, pow(ref2, 2.2) * .65 + smoothstep(.72,1.,es.b) * .10); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.30,.225,.15), polvo * .22);',
    },
  });
  const luzT = material({ color: 0x5a0503, roughness: .16, emissive: 0xff0a03, emissiveIntensity: .35 }, { ...faros, clave: 'negro', parches: { ...O, fPars: OF, reflejo: REFLEJO, emision: LUZ, albedo: 'gAO *= vO2; gSol *= 1. - uTunel;' } });
  const mp = { pintura: pint, carbono: M.carbono, cristal: M.cristal, negro: M.negro, interior: M.interior, cuero: M.cuero, piloto: luzT, ambar: M.ambar, faro: M.faro, cromo: M.cromo };
  const niveles = [0, 1, 2].map(l => {
    const g = new Group();
    for (const [k, m] of Object.entries(mp)) { const geo = G.p[k + l]; if (!geo) continue; const o = new Mesh(geo, m); o.castShadow = k === 'pintura' || k === 'negro' || k === 'carbono'; o.receiveShadow = l === 0 && k !== 'cristal'; if (k === 'cristal') o.renderOrder = 4; g.add(o); }
    g.visible = l === 0; chasis.add(g); return g;
  });
  if (G.p.placa0) { const q = serie++ % 12, mt = material({ map: matricula(`${1200 + (q * 737) % 8000} ${['CLM', 'JBL', 'TGS'][q % 3]}`), roughness: .5 }, { ...faros, clave: 'placa', parches: { fPars: LAMP, emision: LUZ, albedo: 'gSol *= 1. - uTunel;' } }); for (const k of [0, 1]) niveles[k].add(new Mesh(G.p.placa0, mt)); }
  raiz.add(chasis);
  const ruedas = [], esc = I.radio / .38, [dis, metal, pz] = RUEDA[id], Mll = M.llantas[metal], Mpz = M.pinzaDe(pz);
  for (const [e, z] of I.ejes.entries()) for (const s of [1, -1]) {
    const giro = new Group(), eje = new Group(), lado = new Group(), fijo = new Group(), cerca = [], lejos = [];
    const pon = (k, m, donde, l) => { const o = new Mesh(k.startsWith('llanta') ? llanta(dis, k === 'llanta1') : Ru[k], m); o.castShadow = k.startsWith('goma'); donde.add(o); l.push(o); };
    pon('goma0', M.goma, lado, cerca); pon('llanta0', Mll, lado, cerca); pon('disco0', M.disco, lado, cerca); pon('pinza0', Mpz, fijo, cerca); pon('goma1', M.goma, lado, lejos); pon('llanta1', Mll, lado, lejos); pon('disco1', M.disco, lado, lejos);
    for (const o of lejos) o.visible = false; for (const q of [lado, fijo]) { q.scale.set(esc * (e ? 1.12 : 1.04), esc, esc); if (s < 0) q.rotation.y = Math.PI; }
    eje.add(lado); giro.add(eje, fijo); giro.position.set(s * I.via[e], I.radio, z); if (id !== 'tabaiba') giro.rotation.z = s * (e ? .030 : .018); // caída: apoyo abierto y rueda metida arriba
    raiz.add(giro); ruedas.push({ giro, eje, delante: e === 0, lado: s, cerca, lejos });
  }
  const plano = (w, l, col, op, sumar) => {
    const m = new Mesh(new PlaneGeometry(w, l).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: G.contacto ||= texturaContacto(I.ejes, I.largo), color: col, opacity: op, transparent: true, depthWrite: false, fog: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: SrcAlphaFactor, blendDst: sumar ? OneFactor : OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.renderOrder = 2; raiz.add(m); return m;
  };
  plano(2.35, I.largo * 1.16, 0x05060a, .92, false).position.y = .02; // contacto con el suelo
  // Luz bajo el chasis: solo se enciende con poca luz
  const neon = new Mesh(new PlaneGeometry(4.3, I.largo * 1.52).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: G.neon ||= texturaNeon(), color: neonC, transparent: true, depthWrite: false, fog: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: SrcAlphaFactor, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); neon.position.set(0, .03, (I.zMin + I.zMax) / 2); neon.renderOrder = 2; neon.visible = false; raiz.add(neon);
  let nivel = 0;
  return {
    alumbrar(f) { neon.visible = f > .01; neon.material.opacity = f; uNeon.value = f; },
    raiz, chasis, ruedas, luzT, pint, spec: I, radio: I.radio, escapes: I.escapes,
    detalle(d, sinBase) { const n = Math.max(d < (calidad ? 16 : 9) ? 0 : d < (calidad ? 55 : 32) ? 1 : 2, sinBase ? 1 : 0); if (n === nivel) return; nivel = n; niveles.forEach((g, i) => { g.visible = i === n; }); for (const r of ruedas) { for (const o of r.cerca) o.visible = n === 0; for (const o of r.lejos) o.visible = n > 0; } },
    liberar() { pint.dispose(); luzT.dispose(); raiz.traverse(o => { if (o.renderOrder === 2 && o.geometry) { o.geometry.dispose(); o.material.dispose(); } }); },
  };
}
