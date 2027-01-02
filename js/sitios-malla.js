// Cómo se ve cada sitio de la calle: la parrilla pintada, la barrera, el semáforo, el arco, el toldo de cada tienda… Un dibujo distinto por maniobra.
// Las formas y los ejes están en sitios-formas.js.
import { BufferAttribute, BufferGeometry, Group, Mesh, MeshBasicMaterial, Vector4 } from './three.min.js';
import { crearFaro } from './urbe.js';
import { BLANCO, brilla, caja, obra, obraDe, ROJO, sitioDeRotulo, VERDE } from './sitios-formas.js';
import { colgar } from './sueltas.js';
import { GLSL_PBR } from './pbr.js';
import { material } from './materiales.js';
import { lienzo, textura } from './texturas.js';
import { hipo } from './hipo.js';
import { pintarEmblema } from './logos.js';

// Rótulos: todos los nombres en una hoja. Celdas de 512 x 64. Caben 64: en la calle hay unos cuarenta y pico distintos
const ROTULOS = new Map(); let hoja = null, pincel = null;
function celda(txt, color, banda = null) { // banda: su emblema va delante del nombre
  if (!hoja) { const [c, g] = lienzo(1024, 2048); hoja = textura(c, { aniso: 4 }); pincel = g; }
  const k = txt + color + (banda || ''); let n = ROTULOS.get(k); if (n !== undefined) return n; n = ROTULOS.size % 64; ROTULOS.set(k, n); const x = n % 2 * 512, y = Math.floor(n / 2) * 64, g = pincel;
  g.fillStyle = '#17131f'; g.fillRect(x, y, 512, 64); g.fillStyle = color; g.fillRect(x, y + 56, 512, 8); g.fillStyle = '#fff4e2'; g.font = 'italic 800 50px "Saira Extra Condensed", "Arial Narrow", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt.toUpperCase(), x + (banda ? 286 : 256), y + 30, banda ? 430 : 490); if (banda) pintarEmblema(g, banda, x + 34, y + 29, 50); hoja.needsUpdate = true; return n;
}
function rotulo(n, w, x, y, z) {
  const h = w / 8, u0 = n % 2 * .5 + .002, u1 = u0 + .496, v1 = 1 - Math.floor(n / 2) / 32 - .0005, v0 = v1 - .03025, g = new BufferGeometry(), p = [], uv = [], ix = [];
  for (const l of [-1, 1]) { const b = p.length / 3; for (const [a, c] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { p.push(x + a * l * w / 2, y + c * h, z + l * .06); uv.push(a < 0 ? u0 : u1, c ? v1 : v0); } ix.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(ix); return g;
}
const cerrar = o => { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(o.p), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(o.c), 3)); g.setIndex(o.i); g.computeVertexNormals(); g.computeBoundingSphere(); return g; };
const VISTA = 260; // metros a los que se levantan

const VISTO = { value: new Vector4() };
export function crearSitios(escena) {
  const pinta = material({ vertexColors: true, roughness: .55, metalness: .15 }, { sol: false, clave: 'sitios', uniforms: { uVista: VISTO }, parches: { // chapa pintada con roña abajo; lo que pasa de blanco es luz
    vPars: 'varying vec3 vP, vO;', vFin: 'vP = (modelMatrix * vec4(position, 1.)).xyz; vO = position;', fPars: 'varying vec3 vP, vO; uniform sampler2D uRuido; uniform vec4 uVista; float gLuz = 0., gRo; vec2 gUv; vec4 gPn;' + GLSL_PBR,
    albedo: 'if (uVista.w > 0. && vO.y > .2 && dot(vP - cameraPosition, normalize(uVista.xyz - cameraPosition)) < distance(uVista.xyz, cameraPosition) - 2.3) discard; /* en la tienda, lo que queda delante del coche no se dibuja */ float mx = max(vColor.r, max(vColor.g, vColor.b)); gLuz = step(1.12, mx); vec3 r1 = texture2D(uRuido, vec2(vP.x + vP.z, vP.y) * .23).rgb, r2 = texture2D(uRuido, vec2(vP.x + vP.z, vP.y * .35) * .9).rgb; gRo = smoothstep(.50, .74, r1.r * .6 + r2.g * .5 + .14 * smoothstep(1.2, 0., vO.y)); gUv = pbCara(vO, cross(dFdx(vO), dFdy(vO))) * PB_M[1]; vec4 pc = pbC(gUv, 1.); gPn = pbN(gUv, 1.); gRo = clamp(gRo + (1. - pc.a) * .4, 0., 1.); vec3 pin = pc.rgb * mix(vec3(dot(vColor.rgb, vec3(.333))), vColor.rgb, .82) * .60 * (.80 + .4 * r2.r); diffuseColor.rgb = mix(mix(pin, vec3(.060, .040, .028), gRo * .72), vec3(.02), gLuz);',
    rugosidad: 'roughnessFactor = mix(.18 + .55 * gPn.b, .92, gRo);', metal: 'metalnessFactor = .18 * (1. - gRo);', normal: 'normal = pbNormal(normal, -vViewPosition, gUv, (gPn.xy * 2. - 1.) * 1.2);', emision: 'totalEmissiveRadiance += vColor.rgb * gLuz * 1.5 + diffuseColor.rgb * uFarolas * .16 * smoothstep(-.5, 4., vO.y);' } }); let letra = null, grupo = null, L = [], faro = null, meta = null;
  // La obra se levanta la primera vez que te acercas: casi todas quedan lejos
  function levantar(q) {
    const s = q.s, tienda = s.clase === 'tienda', { o, a, partes } = obraDe(s), g = q.g;
    letra ||= new MeshBasicMaterial({ color: 0xffffff }); const n = celda(tienda ? s.nombre : s.que, s.color, s.banda), [W, x, y, z] = sitioDeRotulo(s, a), cuerpo = new Mesh(cerrar(o), pinta), cartel = new Mesh(rotulo(n, W, x, y, z), letra); letra.map = hoja; g.add(cuerpo, cartel); g.updateMatrixWorld(true);
    // El rótulo se cae con lo que lo sujeta: la viga de debajo o su poste
    const sujeta = partes.filter(p => p.p).sort((p, q) => hipo(p.x - x, p.y + p.h / 2 - y, p.z - z) - hipo(q.x - x, q.y + q.h / 2 - y, q.z - z))[0]; for (const p of partes) if (p.p) { p.p.dibujo = null; colgar(cuerpo, p.tramos.map(([a, b]) => ({ p: p.p, a, b }))); } if (sujeta) colgar(cartel, [{ p: sujeta.p, a: 0, b: cartel.geometry.index.count }]);
    if (s.gesto === 'hilo') { const m = obra(); caja(m, 0, -.05, 0, a * 2, .1, .03, brilla(BLANCO, 1.6)); q.movil = new Mesh(cerrar(m), pinta); q.movil.position.y = 1.15; }
    if (s.gesto === 'semaforo') { q.luces = [ROJO, VERDE].map((r, i) => { const m = obra(); caja(m, 0, 4.95 - i * .95, 4.72, .62, .62, .12, brilla(r, 3)); const n = new Mesh(cerrar(m), pinta); n.visible = !i; g.add(n); return n; }); }
    if (q.movil) g.add(q.movil); q.hecho = true;
  }
  const quitar = () => { if (grupo) { escena.remove(grupo); grupo.traverse(o => o.geometry?.dispose()); } if (faro) { escena.remove(faro); faro.geometry.dispose(); faro.material.dispose(); } grupo = faro = meta = null; L = []; };
  return {
    poner(lista, P) {
      quitar(); ROTULOS.clear(); if (!lista?.length) return; grupo = new Group(); L = lista.map(s => { const g = new Group(), y = P.altura(s.x, s.z), sn = Math.sin(s.rumbo) * 5, c = Math.cos(s.rumbo) * 5; g.position.set(s.x, y, s.z); g.rotation.set(-Math.atan((P.altura(s.x + sn, s.z + c) - P.altura(s.x - sn, s.z - c)) / 10), s.rumbo, 0, 'YXZ'); g.visible = false; grupo.add(g); return { s, g, hecho: false, movil: null, vuela: 0 }; }); escena.add(grupo);
      for (const { s } of L) celda(s.clase === 'tienda' ? s.nombre : s.que, s.color, s.banda); // todos los rótulos de una vez: si no, la hoja entera (ocho megas) se volvía a subir cada vez que aparecía uno
    },
    /** Un poste con rótulo y un haz que nunca se ven: con ellos se preparan los sombreadores durante la carga */
    muestra() { celda('REBUFO', '#ffffff'); letra ||= new MeshBasicMaterial({ color: 0xffffff }); letra.map = hoja; const m = obra(), g = new Group(); caja(m, 0, 0, 0, 1, 1, 1, BLANCO); g.add(new Mesh(cerrar(m), pinta), new Mesh(rotulo(0, 1, 0, 0, 0), letra), crearFaro('#ffffff')); return g; },
    /** El hilo se suelta al pasar */
    romper(id) { const q = L.find(o => o.s.id === id); if (q?.movil) q.vuela = .001; },
    /** El coche que se está enseñando, o null */
    enseñar(p) { if (p) VISTO.value.set(p.x, p.y + .6, p.z, 1); else VISTO.value.w = 0; },
    actualizar(e, camara, dt) {
      if (!grupo) return; const { x, z } = camara.position, d = e.destino || null; let nuevas = 0;
      for (const q of L) { const l = (q.s.x - x) ** 2 + (q.s.z - z) ** 2, ve = l < VISTA * VISTA; if (ve && !q.hecho && nuevas < 1) { nuevas++; levantar(q); } q.g.visible = ve && q.hecho; const roto = q.hecho && (q.luces || q.movil) && obraDe(q.s).partes.some(p => p.p?.g.roto); if (q.luces && roto !== q.apagado) { q.apagado = roto; q.luces[0].visible = !roto; q.luces[1].visible = false; } if (q.movil && roto && !q.vuela) { q.vuela = .001; q.cayo = true; } else if (q.cayo && !roto) { q.cayo = false; q.vuela = 0; q.movil.visible = true; q.movil.scale.x = 1; } /* sin poste no hay luz ni hilo */ if (q.vuela) { q.vuela += dt; const v = q.vuela, m = q.movil; m.scale.x = Math.max(.02, 1 - v * 4); if (v > 1.6) m.visible = false; } }
      const s = e.trato?.sitio; if (s?.gesto === 'semaforo') { const q = L.find(o => o.s === s); if (q?.luces && !q.apagado) { const v = e.trato.avance >= .6; q.luces[0].visible = !v; q.luces[1].visible = v; } }
      if (d !== meta) { if (faro) { escena.remove(faro); faro.geometry.dispose(); faro.material.dispose(); faro = null; } meta = d; if (d) { faro = crearFaro(d.color, { alto: 90, radio: 2.2 }); faro.position.set(d.x, L.find(q => q.s === d)?.g.position.y || 0, d.z); escena.add(faro); } } if (faro) faro.visible = e.abierto !== false; // ya has llegado: no hace falta. El haz solo señala adónde vas
    },
  };
}
