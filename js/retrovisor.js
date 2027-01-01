// Retrovisor superior en 3D y sensor trasero de coches y obstáculos.
import {
  HalfFloatType, LinearFilter, Mesh, OrthographicCamera, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Vector4, WebGLRenderTarget,
} from './three.min.js';
import { localizar } from './trazado.js';
import { hipo } from './hipo.js';

export const RETROVISOR = {
  siempre: { nombre: 'Siempre', texto: 'Retrovisor arriba durante toda la conducción con sensor trasero.' },
  auto: { nombre: 'Al dar marcha atrás', texto: 'Retrovisor arriba al recular y sensor si se acerca un coche o un muro detrás.' },
  sensor: { nombre: 'Solo sensor', texto: 'Sin imagen extra: solo avisos de proximidad cuando hay algo detrás.' },
  no: { nombre: 'No', texto: 'Sin retrovisor ni sensor trasero.' },
};

const NADA = [], LOC = {}, SONDAS = [.9, 2.0, 3.3, 4.8, 6.6, 8.8], CARRILES = [[-1.15, 0], [0, 1], [1.15, 2]];
const acotar = (v, a, b) => Math.min(b, Math.max(a, v));

function tocaCaja(px, pz, cy, altoCoche, P, b, alto) {
  if (b.suelto) return false;
  if (b.top !== undefined && cy > P.altura(px, pz) + b.top - .42) return false;
  if (b.tab ? cy + altoCoche < b.ya || cy > b.yb - .3 : alto) return false;
  const dx = px - b.x, dz = pz - b.z;
  const lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c;
  const ux = lx - acotar(lx, -b.hx, b.hx), uz = lz - acotar(lz, -b.hz, b.hz);
  return ux * ux + uz * uz < .74 * .74;
}

/**
 * Mide proximidad trasera en tres sectores (izq, centro, der: 0..1) y distancia mínima en metros.
 * Detecta coches acercándose por detrás en todo momento, y muros/bordes/aparcados al recular.
 */
export function sensorTrasero(c, coches = NADA, t = null) {
  if (!c) return { izq: 0, centro: 0, der: 0, dist: Infinity, coche: false, obstaculo: false, nivel: 0, atrasando: false };
  const s = Math.sin(c.rumbo), q = Math.cos(c.rumbo), cola = (c.modelo?.largo || 4.4) * .5;
  const atrasando = !!(c.reversa || (c.vF || 0) < -.35 || ((c.vel || 0) < 2.2 && (c.freno || 0) > .35));
  const sec = [0, 0, 0];
  let dist = Infinity, coche = false, obstaculo = false;

  // 1. Coches detrás (rivales, tráfico o compañero)
  for (const o of coches) {
    if (!o || o === c || o.fuera) continue;
    const dx = o.x - c.x, dz = o.z - c.z;
    const atras = -(dx * s + dz * q) - cola - (o.modelo?.largo || 4.4) * .5;
    const lat = -dx * q + dz * s; // positivo = derecha del jugador
    if (atras < -1.4 || atras > 28 || Math.abs(lat) > 7.5) continue;
    const rel = ((o.vx || 0) - (c.vx || 0)) * s + ((o.vz || 0) - (c.vz || 0)) * q; // positivo = se acerca por detrás
    const alcance = atrasando ? 22 : rel > 2.5 ? 24 : 15;
    if (atras > alcance) continue;
    if (!atrasando && atras > 11 && rel < 1.2) continue;
    const kDist = acotar(1 - Math.max(0, atras) / alcance, 0, 1);
    const kLat = acotar(1 - Math.max(0, Math.abs(lat) - 1.7) / 5.5, 0, 1);
    const p = Math.min(1, (kDist * .76 + (atras < 4.5 ? .34 : 0) + (rel > 4 ? .16 : 0)) * kLat);
    if (p <= .08) continue;
    coche = true;
    dist = Math.min(dist, Math.max(0, atras));
    if (Math.abs(lat) < 1.55) sec[1] = Math.max(sec[1], p);
    if (lat <= -.65) sec[0] = Math.max(sec[0], p);
    if (lat >= .65) sec[2] = Math.max(sec[2], p);
  }

  // 2. Obstáculos fijos detrás (muros, edificios, coches aparcados, árboles o quitamiedos) al maniobrar marcha atrás
  if (atrasando && t) {
    const P = t.plano, cy = c.y || 0, altoCoche = c.modelo?.alto || 1.3;
    const alto = !!(P && c.tabla && Math.abs(cy - P.altura(c.x, c.z)) > 2.2);
    for (const [lat, idx] of CARRILES) {
      for (const r of SONDAS) {
        const px = c.x - s * (cola + r) - q * lat;
        const pz = c.z - q * (cola + r) + s * lat;
        let choca = false;
        if (P?.cerca) {
          const unas = P.cerca(px, pz) || NADA, otras = t.cerca ? (t.cerca(px, pz) || NADA) : NADA;
          for (let i = 0; i < unas.length && !choca; i++) choca = tocaCaja(px, pz, cy, altoCoche, P, unas[i], alto);
          for (let i = 0; i < otras.length && !choca; i++) choca = tocaCaja(px, pz, cy, altoCoche, P, otras[i], alto);
        } else if (t.n > 0 && t.ancho && !c.via) {
          localizar(t, px, pz, c.i ?? -1, LOC);
          if (Math.abs(LOC.d) > t.ancho[LOC.i] * .5 - .45) choca = true;
        }
        if (choca) {
          const p = r < 2.2 ? 1 : acotar(1 - r / 10.5, .2, .95);
          sec[idx] = Math.max(sec[idx], p);
          obstaculo = true;
          dist = Math.min(dist, r);
          break;
        }
      }
    }
  }

  return { izq: sec[0], centro: sec[1], der: sec[2], dist, coche, obstaculo, nivel: Math.max(sec[0], sec[1], sec[2]), atrasando };
}

const VS = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const FS = `uniform sampler2D t; uniform float uExp; varying vec2 vU;
  void main(){
    vec2 u = vec2(1. - vU.x, vU.y);
    vec3 c = max(texture2D(t, u).rgb, 0.) * uExp;
    c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14);
    c = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
    vec2 d = (vU - .5) * vec2(1.1, 1.55);
    float vig = 1. - dot(d, d) * .34;
    gl_FragColor = vec4(c * vig * vec3(.95, .99, 1.04), 1.);
  }`;

/**
 * Dibuja el retrovisor real en el hueco transparente del DOM (#retrovisor .cristal)
 * en un objetivo compacto (256×80). Se pone al día en cada imagen, así que solo lleva lo que se distingue a ese
 * tamaño: ni molduras, ni hierba, ni trastos (`userData.menuda`), ni nada a más de ALCANCE metros. Sin sombras ni asignaciones por fotograma.
 */
const ALCANCE = 150;
export function crearRetrovisor(renderer) {
  const W = 256, H = 80;
  const rt = new WebGLRenderTarget(W, H, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter });
  const cam = new PerspectiveCamera(62, W / H, .35, ALCANCE);
  const quadCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const mat = new ShaderMaterial({ uniforms: { t: { value: rt.texture }, uExp: { value: 1 } }, vertexShader: VS, fragmentShader: FS, depthTest: false, depthWrite: false });
  const plano = new Scene(), hoja = new Mesh(new PlaneGeometry(2, 2), mat); hoja.frustumCulled = false; plano.add(hoja);
  const VP = new Vector4();
  const cochesVis = [];
  let medidas = null, tMide = 0, mascaras = new Int32Array(0), deUrbe = null, fijas = null, eran = -1;
  const atras = [];
  /** Lo de la ciudad que puede salir en el espejo: lo fijo sin adornos, y las mallas que quedan detrás y cerca */
  function detras(urbe, x, z, s, q) {
    const M = urbe.tapados.mallas, hijos = urbe.grupo.children;
    if (deUrbe !== urbe || eran !== hijos.length) { deUrbe = urbe; eran = hijos.length; const de = new Set(M.map(m => m.malla)); fijas = hijos.filter(o => !de.has(o) && !o.userData.menuda); }
    let n = 0; for (const o of fijas) atras[n++] = o;
    for (let i = 0; i < M.length; i++) { const o = M[i].malla; if (!o.visible) continue; const e = o.isInstancedMesh ? o.boundingSphere : o.geometry.boundingSphere; if (e) { const dx = e.center.x - x, dz = e.center.z - z; if (-(dx * s + dz * q) < -e.radius - 2 || dx * dx + dz * dz > ((o.userData.menuda ? 30 : ALCANCE) + e.radius) ** 2) continue; } atras[n++] = o; }
    atras.length = n; return atras;
  }

  return {
    olvidar() { tMide = 0; },
    /** Durante la carga: la primera vez que asoma no tiene que compilar nada */
    preparar() { renderer.compile(plano, quadCam); },
    dibujar(escena, hueco, dt, alto) {
      if (!hueco || !escena) return;
      if ((tMide -= dt) <= 0 || !medidas) {
        tMide = .35;
        const r = hueco.getBoundingClientRect();
        medidas = r.width > 12 && r.height > 10 ? r : null;
      }
      if (!medidas) return;
      const yo = escena.coches.find(k => k.c.esJugador);
      if (!yo) return;

      {
        const p = yo.pos, s = Math.sin(p.rumbo), q = Math.cos(p.rumbo);
        const h = (yo.m.spec?.alto || 1.35) + .26;
        const asp = medidas.width / medidas.height;
        if (Math.abs(cam.aspect - asp) > .01) {
          cam.aspect = asp;
          cam.updateProjectionMatrix();
        }
        cam.position.set(p.x - s * .35, p.y + h, p.z - q * .35);
        cam.lookAt(p.x - s * 28, p.y + h - .32 - p.pend * 28, p.z - q * 28);
        cam.updateMatrixWorld();

        // Guardar estado y asegurar que rivales y ciudad detrás del coche se dibujan sin sobrecarga
        const eraYo = yo.m.raiz.visible;
        const eraSombraAuto = renderer.shadowMap.autoUpdate;
        const eraSombraOn = renderer.shadowMap.enabled;
        yo.m.raiz.visible = false;
        let nVis = 0;
        for (const k of escena.coches) {
          if (k === yo) continue;
          cochesVis[nVis++] = k.m.raiz.visible;
          if (!k.c.fuera) {
            const d = hipo(cam.position.x - k.pos.x, cam.position.y - k.pos.y, cam.position.z - k.pos.z);
            if (d < ALCANCE) {
              k.m.raiz.visible = true;
              k.m.detalle(Math.max(40, d * 3), true, cam.position); // en un dedo de ancho basta el modelo de lejos
            }
          }
        }
        const tap = escena.urbe?.tapados?.mallas;
        if (tap) {
          if (mascaras.length < tap.length) mascaras = new Int32Array(tap.length);
          for (let i = 0; i < tap.length; i++) { mascaras[i] = tap[i].malla.layers.mask; tap[i].malla.layers.mask = 1; }
        }

        const eraPliega = escena.uniformes?.uPliega?.value ?? 0;
        if (escena.uniformes?.uPliega) escena.uniformes.uPliega.value = 0;
        renderer.shadowMap.autoUpdate = false;
        renderer.shadowMap.enabled = false;
        const previo = renderer.getRenderTarget();
        renderer.setRenderTarget(rt);
        renderer.clear(true, true, false);
        const G = escena.urbe?.grupo, eran2 = G?.vistas; if (G && tap) G.vistas = detras(escena.urbe, cam.position.x, cam.position.z, s, q);
        renderer.render(escena.escena, cam);
        if (G && tap) G.vistas = eran2;
        renderer.setRenderTarget(previo);
        renderer.shadowMap.enabled = eraSombraOn;
        renderer.shadowMap.autoUpdate = eraSombraAuto;
        if (escena.uniformes?.uPliega) escena.uniformes.uPliega.value = eraPliega;

        // Restaurar visibilidad y oclusión originales
        yo.m.raiz.visible = eraYo;
        let j = 0;
        for (const k of escena.coches) {
          if (k === yo) continue;
          k.m.raiz.visible = cochesVis[j++];
        }
        if (tap) for (let i = 0; i < tap.length; i++) tap[i].malla.layers.mask = mascaras[i];
      }

      // Copiar el retrovisor en su hueco con mapeo de tono y volteo horizontal de espejo
      mat.uniforms.uExp.value = escena.pos.u.uExp.value || 1;
      const escala = renderer.domElement.height / renderer.getPixelRatio() / alto;
      const auto = renderer.autoClear;
      renderer.autoClear = false;
      renderer.setRenderTarget(null);
      renderer.getViewport(VP);
      const x = medidas.left * escala, y = (alto - medidas.bottom) * escala, w = medidas.width * escala, h2 = medidas.height * escala;
      renderer.setViewport(x, y, w, h2);
      renderer.setScissor(x, y, w, h2);
      renderer.setScissorTest(true);
      renderer.render(plano, quadCam);
      renderer.setScissorTest(false);
      renderer.setViewport(VP);
      renderer.autoClear = auto;
    },
  };
}
