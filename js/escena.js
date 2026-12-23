// Une el mundo, los coches, los efectos y el posproceso. Solo dibuja: la partida vive en carrera.js.
import {
  Color, DirectionalLight, FogExp2, HemisphereLight, Mesh, MeshBasicMaterial, NoToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, SphereGeometry, SpotLight, ShaderMaterial, BackSide, Vector3, WebGLRenderer, LinearSRGBColorSpace,
} from './three.min.js';
import { GLSL_CIELO, uniformes } from './materiales.js';
import { texturaFaros, texturaRuido } from './texturas.js';
import { crearRelieve } from './terreno.js';
import { crearCalzada, crearSuelo, materialCalzada, materialRoca } from './carretera.js';
import { crearCielo, crearEntorno, crearMar, crearVolcan } from './entorno.js';
import { Luces } from './luces.js';
import { crearCocheMalla } from './coche-malla.js';
import { crearEfectos, crearLlama } from './efectos.js';
import { crearPosproceso } from './posproceso.js';
import { crearCamara } from './camara.js';
import { valor, ZONAS } from './trazado.js';

export const CALIDADES = {
  baja: { px: .75, muestras: 0, reflejos: false, movimiento: false, bloom: 4, sombra: 0, farolas: false },
  media: { px: 1, muestras: 2, reflejos: false, movimiento: true, bloom: 5, sombra: 1024, farolas: true },
  alta: { px: 1.5, muestras: 4, reflejos: true, movimiento: true, bloom: 6, sombra: 2048, farolas: true },
};
const LUNA = new Vector3(.93, .20, .31).normalize();
const DENSIDAD = .00036;
uniformes.uLuna = { value: LUNA }; uniformes.uDens = { value: DENSIDAD };
const respiro = () => new Promise(r => setTimeout(r));

export async function crearEscena(lienzo, t, { calidad = 'alta', calma = false, progreso = () => {} } = {}) {
  const renderer = new WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false });
  renderer.toneMapping = NoToneMapping; renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.info.autoReset = false;
  const escena = new Scene(), camara = new PerspectiveCamera(60, 1.6, .25, 9000);
  escena.fog = new FogExp2(0xffffff, DENSIDAD); escena.background = null;
  let Q = CALIDADES[calidad];

  progreso(.05, 'Levantando la isla'); await respiro();
  const ruido = texturaRuido(), relieve = crearRelieve(t, ZONAS), luces = new Luces();
  const entorno = crearEntorno(t, relieve, luces);
  progreso(.35, 'Asfaltando'); await respiro();
  const mats = { calzada: materialCalzada(ruido, { brillo: Q.farolas }), roca: materialRoca(ruido) };
  escena.add(...crearCalzada(t, luces, mats.calzada));
  progreso(.45, 'Moldeando la lava'); await respiro();
  escena.add(...crearSuelo(t, relieve, luces, mats.roca));
  progreso(.7, 'Encendiendo el puerto'); await respiro();
  escena.add(...entorno.construir(ruido));
  const cielo = crearCielo(ruido); escena.add(cielo, crearMar(ruido), ...crearVolcan(ruido));

  // Haz del faro
  const haz = new Mesh(new PlaneGeometry(420, 26).translate(210, 0, 0), new ShaderMaterial({
    transparent: true, depthWrite: false, blending: 2, side: 2,
    vertexShader: 'varying vec2 v; void main(){ v = uv; vec4 p = modelViewMatrix * vec4(position * vec3(1., .06 + uv.x * .94, 1.), 1.); gl_Position = projectionMatrix * p; }',
    fragmentShader: 'varying vec2 v; void main(){ gl_FragColor = vec4(vec3(1.,.8,.55) * .55, pow(1. - v.x, 1.6) * smoothstep(.5,.0,abs(v.y - .5)) * .5); }',
  }));
  haz.position.set(...entorno.faro); escena.add(haz);

  // Entorno para reflejos: cielo, horizonte encendido y tiras de luz de calle
  const env = new Scene();
  env.add(new Mesh(new SphereGeometry(50, 32, 16), new ShaderMaterial({ side: BackSide, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: `varying vec3 d; ${GLSL_CIELO} void main(){ vec3 n = normalize(d); vec3 c = cieloBase(n) * 1.5; c = mix(c, vec3(.022,.015,.017), smoothstep(.02,-.06,n.y)); gl_FragColor = vec4(c,1.); }` })));
  const tira = (x, y, z, w, h, c, k) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(...c).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  for (let k = -3; k <= 3; k++) { tira(-9, 8, k * 11, 1.2, 4.5, [1, .52, .22], 7); tira(10, 9, k * 11 + 5, 1.1, 4.5, [1, .55, .26], 6); }
  tira(26, 2, 0, 34, 1.6, [.5, .45, .8], .35); tira(-26, 2, 4, 40, 2, [1, .35, .2], .5);
  const pm = new PMREMGenerator(renderer); escena.environment = pm.fromScene(env, .012).texture; escena.environmentIntensity = .62; pm.dispose();

  // Luz de luna con sombra, resplandor de poniente y cielo
  const luna = new DirectionalLight(new Color(.95, .66, .62), .95), poniente = new DirectionalLight(new Color(1, .42, .20), .55), hemi = new HemisphereLight(new Color(.34, .27, .50), new Color(.17, .085, .06), 1.05);
  poniente.position.set(-.94, .16, .34);
  escena.add(luna, luna.target, poniente, hemi);
  Object.assign(luna.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 120 }); luna.shadow.bias = -.0006; luna.shadow.normalBias = .03; luna.shadow.radius = 3;
  const faros = new SpotLight(new Color(1, .93, .82), 3200, 130, .62, .7, 1.7); faros.map = texturaFaros(); escena.add(faros, faros.target);

  progreso(.88, 'Calentando motores'); await respiro();
  const pos = crearPosproceso(renderer, ruido), efectos = crearEfectos(escena, calidad === 'baja' ? { humo: 110, ceniza: 160, huellas: 400 } : {});
  const camaraJuego = crearCamara(camara, { calma });
  let coches = [], W = 1, H = 1, escala = 1, tiempo = 0, rueda = new Map();

  function tamano() {
    const w = lienzo.clientWidth || innerWidth, h = lienzo.clientHeight || innerHeight, dpr = Math.min(devicePixelRatio || 1, Q.px) * escala;
    W = Math.max(2, Math.round(w * dpr)); H = Math.max(2, Math.round(h * dpr));
    renderer.setPixelRatio(1); renderer.setSize(W, H, false);
    camara.aspect = w / h; camara.updateProjectionMatrix();
    pos.tamano(W, H, { muestras: Q.muestras, reflejos: Q.reflejos, movimiento: Q.movimiento && !calma, bloom: Q.bloom });
  }
  function ponerCalidad(id) {
    Q = CALIDADES[id]; calidad = id; escala = 1;
    renderer.shadowMap.enabled = Q.sombra > 0; renderer.shadowMap.type = PCFShadowMap; luna.castShadow = Q.sombra > 0;
    if (Q.sombra) { luna.shadow.mapSize.set(Q.sombra, Q.sombra); luna.shadow.map?.dispose(); luna.shadow.map = null; }
    const nueva = materialCalzada(ruido, { brillo: Q.farolas }), vieja = mats.calzada;
    escena.traverse(o => { if (o.material === vieja) o.material = nueva; }); mats.calzada = nueva; vieja.dispose();
    tamano();
  }

  function ponerCoches(carrera, pinturas) {
    for (const c of coches) { escena.remove(c.m.raiz); c.m.raiz.traverse(o => { if (o.material) { o.material.map && o.material === c.m.pint && o.material.map.dispose(); o.material.dispose(); } }); }
    coches = carrera.coches.map((c, i) => {
      const m = crearCocheMalla(c.modelo.id, pinturas[i], { calidad: Q.sombra ? 2 : 0 });
      const llamas = m.escapes.map(p => { const l = crearLlama(); l.position.set(...p); m.chasis.add(l); return l; });
      m.haz.material.opacity = c.esJugador ? .62 : .5; escena.add(m.raiz);
      return { c, m, llamas, giro: 0, balanceo: 0, cabeceo: 0, vb: 0, vc: 0, hunde: 0, vh: 0, pos: { x: 0, y: 0, z: 0, rumbo: 0, pend: 0 } };
    });
    rueda = new Map(); efectos.limpiar(); pos.olvidar();
  }

  const env2 = a => Math.atan2(Math.sin(a), Math.cos(a)), HUMO = [.17, .135, .15], POLVO = [.20, .13, .10];
  function moverCoche(k, alfa, dt) {
    const { c, m, pos: p } = k, E = m.spec;
    p.x = c.xa + (c.x - c.xa) * alfa; p.y = c.ya + (c.y - c.ya) * alfa; p.z = c.za + (c.z - c.za) * alfa; p.rumbo = c.ra + env2(c.rumbo - c.ra) * alfa;
    const s = Math.sin(p.rumbo), q = Math.cos(p.rumbo), tx = valor(t, 'tx', c.s), tz = valor(t, 'tz', c.s), pe = valor(t, 'pend', c.s), ba = Math.tan(valor(t, 'peralte', c.s));
    // Pendiente en ejes del coche: gradiente del plano de la calzada
    const gx = pe * tx + ba * tz, gz = pe * tz - ba * tx, av = gx * s + gz * q, de = -gx * q + gz * s;
    p.pend = av;
    const r = m.raiz; r.position.set(p.x, p.y, p.z); r.rotation.set(-Math.atan(av), p.rumbo, -Math.atan(de), 'YXZ');
    // Suspensión: muelles amortiguados de balanceo, cabeceo y altura
    const h = Math.min(dt, .033), objB = Math.max(-.075, Math.min(.075, -c.aLat * .0036)), objC = Math.max(-.05, Math.min(.045, -c.aLong * .0030));
    k.vb += ((objB - k.balanceo) * 150 - k.vb * 15) * h; k.balanceo += k.vb * h;
    k.vc += ((objC - k.cabeceo) * 130 - k.vc * 13) * h; k.cabeceo += k.vc * h;
    if (c.aterriza > 1) k.vh -= Math.min(1.2, c.aterriza * .16);
    k.vh += (-k.hunde * 190 - k.vh * 13) * h; k.hunde = Math.max(-.07, Math.min(.05, k.hunde + k.vh * h));
    const bache = c.vel > 5 ? Math.sin(c.s * 1.9) * Math.sin(c.s * .53) * .0035 : 0;
    m.chasis.rotation.set(k.cabeceo, 0, k.balanceo); m.chasis.position.y = k.hunde + bache;
    k.giro += c.vF * dt / m.radio;
    for (const w of m.ruedas) { w.eje.rotation.x = !w.delante && c.mano ? w.eje.rotation.x : k.giro; if (w.delante) w.giro.rotation.y = -(c.volante * .42 * (1 - Math.min(.65, c.vel / 110)) - (c.derrapando ? c.angulo * .8 : 0)); }
    const frena = c.freno > .05 || c.mano ? 1 : 0;
    m.luzT.color.setScalar(3.2 + frena * 13); m.roja.material.opacity = .20 + frena * .45;
    for (const l of k.llamas) { l.visible = c.usandoNitro || c.corte > .06; l.material.uniforms.uF.value = c.usandoNitro ? 1 : .55; }
    // Humo, huellas y chispas
    if (dt > 0 && camara.position.distanceToSquared(r.position) < 200 * 200) {
      const desliza = c.enSuelo ? Math.max(0, Math.min(1, (Math.abs(c.vL) - 2.2) / 7)) * (c.vel > 8 ? 1 : 0) : 0, quema = c.enSuelo && c.mano && c.vel > 8 ? .5 : (c.enSuelo && c.gas > .9 && c.vel < 9 && c.vF > .3 ? .5 : 0), f = Math.max(desliza, quema);
      for (const lado of [-1, 1]) {
        const z = E.ejes[1], x = lado * .80, wx = p.x + s * z - q * x, wz = p.z + q * z + s * x, clave = (c.puestoSalida ||= Math.random()) + ',' + lado;
        const P = { x: wx, y: p.y + av * z + de * x, z: wz, lx: -q, lz: s, op: Math.min(.62, f * .8) }, a = rueda.get(clave);
        if (f > .05) { if (a && a.op > .02) { if (Math.hypot(a.x - wx, a.z - wz) > .55) { if (Math.hypot(a.x - wx, a.z - wz) < 5) efectos.huella(a, P, [a.op, P.op]); rueda.set(clave, P); } } else rueda.set(clave, P); } else if (a) a.op = 0;
        if (f > .12 && Math.random() < f * dt * (calidad === 'baja' ? 22 : 46)) efectos.echarHumo(wx + (Math.random() - .5) * .3, P.y + .22, wz + (Math.random() - .5) * .3, c.vx * .24 + (Math.random() - .5) * 1.6, .5 + Math.random() * .8, c.vz * .24 + (Math.random() - .5) * 1.6, .85 + Math.random() * .7, .20 + f * .30, 1.1 + Math.random() * .9, HUMO);
      }
      const zona = t.zona[c.i]; if (zona >= 3 && zona !== 4 && c.vel > 32 && Math.random() < dt * 12) efectos.echarHumo(p.x - s * 2, p.y + .15, p.z - q * 2, c.vx * .3, .6, c.vz * .3, 1.2, .10, 1.4, POLVO);
      if (c.roce > .5 && c.vel > 9) for (let n = 0; n < 2; n++) if (Math.random() < dt * 60) chispazo(c, p, s, q, 1);
    }
  }
  function chispazo(c, p, s, q, n) {
    const l = c.golpeLado;
    for (let i = 0; i < n; i++) { const z = (Math.random() - .3) * 3; efectos.echarChispa(p.x + s * z - q * .98 * l, p.y + .25 + Math.random() * .4, p.z + q * z + s * .98 * l, c.vx * .55 + q * l * Math.random() * 4 + (Math.random() - .5) * 3, 1 + Math.random() * 3.6, c.vz * .55 - s * l * Math.random() * 4 + (Math.random() - .5) * 3); }
  }

  const v3 = new Vector3();
  const api = {
    renderer, camara, escena, camaraJuego, pos, luces, tamano, ponerCalidad, ponerCoches, efectos,
    get calidad() { return calidad; }, get escala() { return escala; }, get coches() { return coches; },
    reescalar(e) { escala = e; tamano(); },
    suceso(x) {
      if (x.tipo === 'muro') { const k = coches.find(o => o.c === x.coche); if (k) chispazo(x.coche, k.pos, Math.sin(k.pos.rumbo), Math.cos(k.pos.rumbo), Math.min(26, 5 + x.fuerza * 2)); if (x.coche.esJugador) { camaraJuego.golpear(Math.min(.9, x.fuerza * .06)); pos.u.uGolpe.value = Math.min(1, x.fuerza * .08); } }
      if (x.tipo === 'choque' && (x.a.esJugador || x.b.esJugador)) camaraJuego.golpear(Math.min(.6, x.fuerza * .05));
      if (x.tipo === 'aterriza' && x.coche.esJugador) camaraJuego.golpear(Math.min(.5, x.fuerza * .05));
    },
    dibujar(carrera, dt, { presentacion = false, movimiento = true } = {}) {
      tiempo += dt; uniformes.uTiempo.value = tiempo;
      for (const k of coches) moverCoche(k, movimiento ? carrera.alfa || 0 : 1, movimiento ? dt : 0);
      const yo = coches.find(k => k.c === carrera.jugador), p = yo.pos, c = yo.c;
      if (api.camaraLibre) api.camaraLibre(camara, p); else if (presentacion) camaraJuego.presentar(p, dt); else if (dt > 0 || !camaraJuego.y) camaraJuego.seguir(p, c, t, dt);
      const capo = !presentacion && camaraJuego.vista === 2; yo.m.raiz.visible = true; yo.m.chasis.visible = !capo; for (const w of yo.m.ruedas) w.giro.visible = !capo;
      camara.updateMatrixWorld();
      const s = Math.sin(p.rumbo), q = Math.cos(p.rumbo);
      faros.position.set(p.x + s * 2.1, p.y + .72, p.z + q * 2.1); faros.target.position.set(p.x + s * 22, p.y + .30 + p.pend * 20, p.z + q * 22); faros.target.updateMatrixWorld();
      luna.target.position.set(p.x, p.y, p.z); luna.target.updateMatrixWorld(); luna.position.set(p.x, p.y, p.z).addScaledVector(LUNA, 60); luna.position.y += 22;
      luces.actualizar(p.x, p.y, p.z);
      // En el túnel no llega ni la luna ni el cielo
      const dentro = t.zona[c.i] === 4 ? 1 : 0, tu = uniformes.uTunel; tu.value += (dentro - tu.value) * Math.min(1, dt * 4);
      luna.intensity = .95 * (1 - tu.value); poniente.intensity = .55 * (1 - tu.value); hemi.intensity = 1.05 - .72 * tu.value; escena.environmentIntensity = .62 - .28 * tu.value;
      haz.rotation.y = tiempo * .5; efectos.actualizar(dt, [c.vx, c.vy, c.vz]);
      const u = pos.u; u.uVel.value = Math.min(1, c.vel / 80) * (presentacion ? 0 : 1); u.uNitro.value += ((c.usandoNitro && !presentacion ? 1 : 0) - u.uNitro.value) * Math.min(1, dt * 6); u.uGolpe.value = Math.max(0, u.uGolpe.value - dt * 2.5);
      v3.set(p.x, p.y + .6, p.z).applyMatrix4(camara.matrixWorldInverse); u.uCoche.value.copy(v3); if (capo) u.uCoche.value.set(0, 0, 9999);
      renderer.info.reset(); pos.dibujar(escena, camara, tiempo, dt);
    },
  };
  ponerCalidad(calidad);
  return api;
}
