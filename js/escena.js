// Une el mundo, los coches, los efectos y el posproceso. Solo dibuja: la partida vive en carrera.js.
import {
  DirectionalLight, FogExp2, LinearSRGBColorSpace, Matrix4, Mesh, NoToneMapping, PCFShadowMap, PerspectiveCamera, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry, BackSide, Vector3, WebGLRenderer,
} from './three.min.js';
import { COLOR_SOL, FUERZA_SOL, GLSL_CIELO, GLSL_FOTO, SOL, uniformes } from './materiales.js';
import { cargarRecursos } from './recursos.js';
import { texturaRuido } from './texturas.js';
import { crearRelieve } from './terreno.js';
import { crearCalzada, materialCalzada, materialSuelo, prepararSuelo } from './carretera.js';
import { crearCielo, crearEntorno, crearMar, crearVolcan } from './entorno.js';
import { crearVegetacion, plantar } from './vegetacion.js';
import { crearSol } from './sol.js';
import { Luces } from './luces.js';
import { crearCocheMalla } from './coche-malla.js';
import { crearEfectos, crearLlama } from './efectos.js';
import { crearPosproceso } from './posproceso.js';
import { crearCamara } from './camara.js';
import { valor, ZONAS } from './trazado.js';

// px: tope de densidad de pantalla. cerca: metros con árboles completos. hierba: parte de las matas y hasta dónde.
export const CALIDADES = {
  baja: { px: 1, muestras: 0, movimiento: false, bloom: 3, sombra: 1024, zona: 34, cerca: 0, hierba: { hierba: .3, lejos: 38 }, detalle: false, coche: 0 },
  media: { px: 1.4, muestras: 2, movimiento: false, bloom: 4, sombra: 1536, zona: 44, cerca: 22, hierba: { hierba: .6, lejos: 55 }, detalle: true, coche: 1 },
  alta: { px: 2, muestras: 4, movimiento: true, bloom: 5, sombra: 2048, zona: 56, cerca: 44, hierba: { hierba: 1, lejos: 85 }, detalle: true, coche: 2 },
};
const EXPO = 1.35, MONTE = [.25, .35, 0, 1, .2, .15]; // cuánto bosque se refleja en la chapa, por zona
const respiro = () => new Promise(r => setTimeout(r));

export async function crearEscena(lienzo, t, { calidad = 'alta', calma = false, reducidas = false, progreso = () => {} } = {}) {
  const renderer = new WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false });
  renderer.toneMapping = NoToneMapping; renderer.outputColorSpace = LinearSRGBColorSpace; renderer.info.autoReset = false;
  const escena = new Scene(), camara = new PerspectiveCamera(60, 1.6, .25, 9000);
  escena.fog = new FogExp2(0xffffff, uniformes.uDens.value); escena.background = null;
  let Q = CALIDADES[calidad];

  progreso(.02, 'Cargando la isla');
  const R = await cargarRecursos(f => progreso(.02 + f * .5, 'Cargando la isla'), { reducidas }), T = R.T;
  progreso(.54, 'Levantando el monte'); await respiro();
  const ruido = texturaRuido(); uniformes.uRuido.value = ruido; uniformes.uCielo.value = T.cielo;
  const relieve = crearRelieve(t, ZONAS), luces = new Luces(), sol = crearSol(t), suelo = prepararSuelo(t, relieve);
  progreso(.62, 'Construyendo el pueblo'); await respiro();
  const entorno = crearEntorno(t, suelo, relieve, luces, sol);
  progreso(.68, 'Plantando pinos'); await respiro();
  const arboles = plantar(t, suelo, relieve, entorno.cabe), forma = R.B.arboles.info.arboles;
  for (const a of arboles) { const e = forma[a.sp]; sol.arbol(a.x, a.y, a.z, e.medio * a.s * .85, e.alto * a.s * .62); }
  progreso(.74, 'Asfaltando'); await respiro();
  const mats = { calzada: materialCalzada(T, Q), suelo: materialSuelo(T, Q) };
  escena.add(...crearCalzada(t, sol, luces, mats.calzada));
  progreso(.80, 'Echando sombras'); await respiro();
  escena.add(...suelo.construir(sol, luces, mats.suelo));
  progreso(.88, 'Pintando fachadas'); await respiro();
  escena.add(...entorno.construir(R));
  progreso(.93, 'Llenando el mar'); await respiro();
  const vegetacion = crearVegetacion(t, suelo, sol, R, arboles); escena.add(...vegetacion.mallas);
  escena.add(crearCielo(), crearMar(suelo), ...crearVolcan(T));

  // El cielo fotografiado ilumina y se refleja; el disco del sol va aparte
  const env = new Scene();
  env.add(new Mesh(new SphereGeometry(50, 48, 24), new ShaderMaterial({ side: BackSide, uniforms: uniformes, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: `varying vec3 d; ${GLSL_CIELO} ${GLSL_FOTO} void main(){ vec3 n = normalize(d); vec3 c = min(cieloFoto(n, 1.), vec3(5.)); c = mix(c, vec3(.27,.235,.175), smoothstep(.015,-.05,n.y)); gl_FragColor = vec4(c,1.); }` })));
  const pm = new PMREMGenerator(renderer); escena.environment = pm.fromScene(env, 0, .1, 100).texture; escena.environmentIntensity = 1; pm.dispose();
  const luzSol = new DirectionalLight(COLOR_SOL, FUERZA_SOL); escena.add(luzSol, luzSol.target);

  progreso(.96, 'Calentando motores'); await respiro();
  const pos = crearPosproceso(renderer), efectos = crearEfectos(escena, calidad === 'baja' ? { humo: 110, motas: 90, huellas: 400 } : {});
  const camaraJuego = crearCamara(camara, { calma });
  let coches = [], W = 1, H = 1, escala = 1, tiempo = 0, rueda = new Map();

  function tamano() {
    const w = lienzo.clientWidth || innerWidth, h = lienzo.clientHeight || innerHeight, dpr = Math.min(devicePixelRatio || 1, Q.px) * escala;
    W = Math.max(2, Math.round(w * dpr)); H = Math.max(2, Math.round(h * dpr));
    renderer.setPixelRatio(1); renderer.setSize(W, H, false);
    camara.aspect = w / h; camara.updateProjectionMatrix();
    pos.tamano(W, H, { muestras: Q.muestras, movimiento: Q.movimiento && !calma, bloom: Q.bloom });
  }
  function ponerCalidad(id) {
    const antes = Q; Q = CALIDADES[id]; calidad = id; escala = 1;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; luzSol.castShadow = true;
    const S = luzSol.shadow, z = Q.zona; Object.assign(S.camera, { left: -z, right: z, top: z, bottom: -z, near: 1, far: 190 }); S.camera.updateProjectionMatrix(); S.mapSize.set(Q.sombra, Q.sombra); S.map?.dispose(); S.map = null; S.bias = -.0004; S.normalBias = z / Q.sombra * 2.2; S.radius = 2.2;
    if (antes.detalle !== Q.detalle) for (const [k, crear] of [['calzada', materialCalzada], ['suelo', materialSuelo]]) { const nueva = crear(T, Q), vieja = mats[k]; escena.traverse(o => { if (o.material === vieja) o.material = nueva; }); mats[k] = nueva; vieja.dispose(); }
    vegetacion.calidad(Q.hierba); tamano();
  }

  function ponerCoches(carrera, pinturas) {
    for (const c of coches) { escena.remove(c.m.raiz); c.m.liberar(); }
    coches = carrera.coches.map((c, i) => {
      const m = crearCocheMalla(R, c.modelo.id, pinturas[i], { calidad: Q.coche }), llamas = m.escapes.map(p => { const l = crearLlama(); l.position.set(...p); m.chasis.add(l); return l; });
      escena.add(m.raiz); return { c, m, llamas, giro: 0, balanceo: 0, cabeceo: 0, vb: 0, vc: 0, hunde: 0, vh: 0, pos: { x: 0, y: 0, z: 0, rumbo: 0, pend: 0 } };
    });
    rueda = new Map(); efectos.limpiar(); pos.olvidar();
  }

  const env2 = a => Math.atan2(Math.sin(a), Math.cos(a)), HUMO = [.80, .79, .77], POLVO = [.62, .50, .36];
  function moverCoche(k, alfa, dt) {
    const { c, m, pos: p } = k, E = m.spec; m.detalle(Math.hypot(camara.position.x - c.x, camara.position.y - c.y, camara.position.z - c.z), Q.coche === 0);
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
    m.luzT.emissiveIntensity = .3 + frena * 5 + uniformes.uTunel.value * 1.2;
    for (const l of k.llamas) { l.visible = c.usandoNitro || c.corte > .06; l.material.uniforms.uF.value = c.usandoNitro ? 1 : .55; }
    // Humo, huellas y chispas
    if (dt > 0 && camara.position.distanceToSquared(r.position) < 200 * 200) {
      const desliza = c.enSuelo ? Math.max(0, Math.min(1, (Math.abs(c.vL) - 2.2) / 7)) * (c.vel > 8 ? 1 : 0) : 0, quema = c.enSuelo && c.mano && c.vel > 8 ? .5 : (c.enSuelo && c.gas > .9 && c.vel < 7 && c.vF > .3 ? .22 : 0), f = Math.max(desliza, quema);
      for (const lado of [-1, 1]) {
        const z = E.ejes[1], x = lado * .80, wx = p.x + s * z - q * x, wz = p.z + q * z + s * x, clave = (c.puestoSalida ||= Math.random()) + ',' + lado;
        const P = { x: wx, y: p.y + av * z + de * x, z: wz, lx: -q, lz: s, op: Math.min(.62, f * .8) }, a = rueda.get(clave);
        if (f > .05) { if (a && a.op > .02) { if (Math.hypot(a.x - wx, a.z - wz) > .55) { if (Math.hypot(a.x - wx, a.z - wz) < 5) efectos.huella(a, P, [a.op, P.op]); rueda.set(clave, P); } } else rueda.set(clave, P); } else if (a) a.op = 0;
        if (f > .12 && Math.random() < f * dt * (calidad === 'baja' ? 22 : 46)) efectos.echarHumo(wx + (Math.random() - .5) * .3, P.y + .22, wz + (Math.random() - .5) * .3, c.vx * .24 + (Math.random() - .5) * 1.6, .5 + Math.random() * .8, c.vz * .24 + (Math.random() - .5) * 1.6, .85 + Math.random() * .7, .06 + f * .30, 1.1 + Math.random() * .9, HUMO);
      }
      const zona = t.zona[c.i]; if (zona >= 3 && zona !== 4 && c.vel > 32 && Math.random() < dt * 12) efectos.echarHumo(p.x - s * 2, p.y + .15, p.z - q * 2, c.vx * .3, .6, c.vz * .3, 1.2, .10, 1.4, POLVO);
      if (c.roce > .5 && c.vel > 9) for (let n = 0; n < 2; n++) if (Math.random() < dt * 60) chispazo(c, p, s, q, 1);
    }
  }
  function chispazo(c, p, s, q, n) {
    const l = c.golpeLado;
    for (let i = 0; i < n; i++) { const z = (Math.random() - .3) * 3; efectos.echarChispa(p.x + s * z - q * .98 * l, p.y + .25 + Math.random() * .4, p.z + q * z + s * .98 * l, c.vx * .55 + q * l * Math.random() * 4 + (Math.random() - .5) * 3, 1 + Math.random() * 3.6, c.vz * .55 - s * l * Math.random() * 4 + (Math.random() - .5) * 3); }
  }

  const v3 = new Vector3(), m3 = new Matrix4();
  const api = {
    renderer, camara, escena, camaraJuego, pos, vegetacion, uniformes, tamano, ponerCalidad, ponerCoches, efectos,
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
      uniformes.uFaroPos.value.set(p.x + s * 1.2, p.y + .75, p.z + q * 1.2); uniformes.uFaroDir.value.set(s, p.pend - .035, q).normalize(); uniformes.uYo.value.set(p.x, p.y, p.z);
      // La zona de sombras se adelanta al coche y se ancla a los téxeles para que no tiemble
      const S = Q.zona, paso = S * 2 / Q.sombra; camara.getWorldDirection(v3); const cx = camara.position.x + v3.x * S * .62, cz = camara.position.z + v3.z * S * .62;
      luzSol.target.position.set(cx, p.y, cz); luzSol.position.copy(luzSol.target.position).addScaledVector(SOL, 95); luzSol.updateMatrixWorld(); luzSol.target.updateMatrixWorld();
      m3.lookAt(luzSol.position, luzSol.target.position, luzSol.up).invert(); v3.copy(luzSol.target.position).applyMatrix4(m3); const ax = Math.round(v3.x / paso) * paso - v3.x, ay = Math.round(v3.y / paso) * paso - v3.y; m3.invert(); v3.set(ax, ay, 0).applyMatrix4(m3); luzSol.position.add(v3); luzSol.target.position.add(v3); luzSol.updateMatrixWorld(); luzSol.target.updateMatrixWorld();
      uniformes.uSombra.value.set(cx, p.y, cz, S * .98);
      const dentro = t.zona[c.i] === 4 ? 1 : 0, tu = uniformes.uTunel, bo = uniformes.uBosque, f = Math.min(1, dt * 4); tu.value += (dentro - tu.value) * f; bo.value += (MONTE[t.zona[c.i]] - bo.value) * f * .5;
      vegetacion.actualizar(camara, Q.cerca); vegetacion.visibles(camara); efectos.actualizar(dt, [c.vx, c.vy, c.vz]);
      const u = pos.u; u.uExp.value += (EXPO * (1 + .55 * tu.value) - u.uExp.value) * Math.min(1, dt * 1.6 + (dt ? 0 : 1)); u.uVel.value = Math.min(1, c.vel / 80) * (presentacion ? 0 : 1); u.uNitro.value += ((c.usandoNitro && !presentacion ? 1 : 0) - u.uNitro.value) * Math.min(1, dt * 6); u.uGolpe.value = Math.max(0, u.uGolpe.value - dt * 2.5);
      v3.set(p.x, p.y + .6, p.z).applyMatrix4(camara.matrixWorldInverse); u.uCoche.value.copy(v3); if (capo) u.uCoche.value.set(0, 0, 9999);
      renderer.info.reset(); pos.dibujar(escena, camara, tiempo, dt);
    },
  };
  ponerCalidad(calidad);
  // Prepara los materiales antes de la primera carrera para que no haya tirones al descubrir zonas
  renderer.setRenderTarget(pos.objetivo); await Promise.race([renderer.compileAsync(escena, camara).catch(() => {}), new Promise(r => setTimeout(r, 9000))]); renderer.setRenderTarget(null);
  return api;
}
