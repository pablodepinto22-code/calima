// Une el mundo, los coches, los efectos y el posproceso. Solo dibuja: la partida vive en carrera.js.
import { crearArcos } from './arcos.js';
import {
  DirectionalLight, FogExp2, Group, LinearSRGBColorSpace, Matrix4, Mesh, NoToneMapping, PCFShadowMap, PerspectiveCamera, Scene, Vector3, WebGLRenderer, WebGLRenderTarget,
} from './three.min.js';
import { ponerAmbiente, SOL, uniformes } from './materiales.js';
import { AMBIENTES, mezclar } from './ambientes.js';
import { cargarCoche, cargarComunes, cargarCielo, cargarPaisaje } from './recursos.js';
import { ponerFiltro } from './filtro.js';
import { texturaRuido } from './texturas.js';
import { crearRelieve } from './terreno.js';
import { crearCalzada, materialAtajo, materialCalzada, materialSuelo, prepararSuelo } from './carretera.js';
import { crearCielo, crearEntorno, crearMar, crearVolcan } from './entorno.js';
import { crearVegetacion, plantar } from './vegetacion.js';
import { ESPECIES } from './arbolado.js';
import { crearRocas } from './rocas.js';
import { crearSol } from './sol.js';
import { Luces } from './luces.js';
import { CAPA_SOMBRA, crearCocheMalla } from './coche-malla.js';
import { crearGuia } from './guia.js';
import { crearEfectos, crearEstela, crearLlama } from './efectos.js';
import { crearPosproceso } from './posproceso.js';
import { crearCamara } from './camara.js';
import { crearDestrozosMalla } from './destrozos-malla.js';
import { postesDe, repartir, repartirCiudad } from './destruccion.js';
import { arbolesDeOrilla } from './orilla.js';
import { crearPostes } from './postes.js';
import { respiro } from './ceder.js';
import { crearUrbe } from './urbe.js';
import { crearSitios } from './sitios-malla.js';
import { crearAparcados, MODELOS as APARCADOS } from './aparcados.js';
import { crearLluvia } from './lluvia.js';
import { alturaEn, crearTrazada, valor, ZONAS } from './trazado.js';

// px: tope de densidad de pantalla; mp: millones de píxeles que se dibujan como mucho. muestras: suavizado de bordes. cerca: metros con árboles completos. hierba: parte de las matas y hasta dónde.
export const CALIDADES = {
  baja: { ligero: true, lejos: .55, px: 1.2, mp: .66, muestras: 0, movimiento: 0, bloom: 4, sombra: 1024, zona: 34, cerca: 0, hierba: { hierba: .3, lejos: 38 }, trastos: 95 },
  media: { ligero: true, lejos: .75, px: 1.7, mp: 1.15, muestras: 0, movimiento: 0, bloom: 5, sombra: 1536, zona: 44, cerca: 22, hierba: { hierba: .6, lejos: 55 }, trastos: 120 },
  alta: { ligero: false, lejos: 1, px: 2, mp: 1.8, muestras: 4, movimiento: 4, bloom: 6, sombra: 2048, zona: 56, cerca: 40, hierba: { hierba: 1, lejos: 80 }, trastos: 150 },
  maxima: { ligero: false, lejos: 1, nombre: 'Máxima', px: 2.5, mp: 3.4, muestras: 4, movimiento: 4, bloom: 6, sombra: 4096, zona: 80, cerca: 70, hierba: { hierba: 1, lejos: 120 }, trastos: 210 },
};
const MONTE = [.25, .35, 0, 1, .2, .15, .05]; // cuánto bosque se refleja en la chapa, por zona

export async function crearEscena(lienzo, { calidad = 'alta', calma = false, reducidas = false, progreso = () => {} } = {}) {
  const marco = { alpha: false, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false }, renderer = new WebGLRenderer({ canvas: lienzo, context: lienzo.getContext('webgl2', marco) || undefined, ...marco }); // lienzo opaco: el sistema no lo mezcla con lo de detrás
  renderer.toneMapping = NoToneMapping; renderer.outputColorSpace = LinearSRGBColorSpace; renderer.info.autoReset = false;
  const escena = new Scene(), camara = new PerspectiveCamera(60, 1.6, .25, 9000);
  escena.fog = new FogExp2(0xffffff, .0002); escena.background = null;
  let Q = CALIDADES[calidad], t = null, A = AMBIENTES.tarde, mundo = null, paisaje = null, vegetacion = null, lamparas = [], mats = {}, trastos = null, postes = null, aparcados = null, entorno = null, urbe = null;
  const R = await cargarComunes(f => progreso(f * .30, 'Pintando la isla'), { reducidas });
  uniformes.uRuido.value = texturaRuido();
  const luzSol = new DirectionalLight(0xffffff, 1); escena.add(luzSol, luzSol.target);

  // Quita el circuito anterior de la memoria y levanta el nuevo
  async function montar(nuevo, avance = progreso, linea = nuevo.plano ? null : crearTrazada(nuevo)) {
    if (nuevo.plano && urbe) { // el mundo ya está en pie: solo cambian la hora y la carrera
      const antes = t.ficha.ambiente; t = nuevo; await traerCielo(AMBIENTES[t.ficha.ambiente].cielo); ambientar(); const r = urbe.ponerRuta(t); if (antes !== t.ficha.ambiente) await rematar(avance); else if (r) calentar([r]); efectos.limpiar(); pos.olvidar(); return;
    }
    urbe = null; for (const c of cielos.values()) { c.dispose(); c.image?.close?.(); } cielos.clear(); if (mundo) { escena.remove(mundo); const m = new Set(); mundo.traverse(o => { o.geometry?.dispose(); if (o.material) m.add(o.material); o.customDepthMaterial?.dispose(); if (o.isInstancedMesh) o.dispose(); }); for (const x of m) { for (const u of Object.values(x.uniforms || {})) if (u?.value?.isDataTexture && u !== uniformes.uRuido) u.value.dispose(); if (x.map && x.map.isCanvasTexture) x.map.dispose(); x.dispose(); } mundo = null; }
    const viejo = paisaje; paisaje = null; viejo?.liberar(); vegetacion = null;
    t = nuevo; const F = t.ficha; A = AMBIENTES[F.ambiente];
    avance(.32, F.nombre); paisaje = await cargarPaisaje(F.paisaje, A.cielo, f => avance(.32 + f * .25, F.nombre));
    const P = { T: { ...R.T, ...paisaje.T }, B: R.B }, T = P.T, g = new Group(); if (t.plano) { await montarCiudad(P, avance); return; } ponerAmbiente(A, T.cielo);
    escena.fog.density = A.dens; luzSol.color.setRGB(...A.color); luzSol.intensity = A.fuerza; luzSol.castShadow = A.noche < 1; /* la luna no llega a echar sombras que se vean */ uniformes.uFaros.value = A.faros; uniformes.uUrbe.value = F.estilo ? 1 : 0; uniformes.uDia.value = 0; uniformes.uLamparas.value = 1;
    avance(.58, 'Levantando el monte'); await respiro();
    const relieve = crearRelieve(t, ZONAS), luces = new Luces(), sol = crearSol(t), suelo = prepararSuelo(t, relieve);
    avance(.66, 'Construyendo casas'); await respiro();
    entorno = crearEntorno(t, suelo, relieve, luces, sol); lamparas = entorno.lamparas;
    avance(.70, 'Plantando árboles'); await respiro();
    const arboles = plantar(t, suelo, relieve, entorno.cabe, { orilla: arbolesDeOrilla(t, postesDe(t)) }), forma = ESPECIES[F.paisaje];
    for (const a of arboles) { const e = forma[a.sp]; sol.arbol(a.x, a.y, a.z, e.medio * a.s * .85, e.alto * a.s * .62); }
    avance(.75, 'Asfaltando'); await respiro();
    mats = { calzada: materialCalzada(T, t), suelo: materialSuelo(T, t) };
    g.add(...crearCalzada(t, sol, luces, mats.calzada));
    for (const a of t.atajos) { const k = 'atajo_' + a.firme; mats[k] ||= materialAtajo(T, t, a.firme); g.add(...crearCalzada(a, sol, luces, mats[k], t)); }
    avance(.80, 'Echando sombras'); await respiro();
    const tierra = suelo.construir(sol, luces, mats.suelo); for (const m of tierra) if (m.material === mats.suelo) m.renderOrder = 2; // después de lo que la tapa
    g.add(...tierra, ...crearRocas(t, suelo, sol, luces, P, entorno.cabe, Q.ligero));
    avance(.87, 'Pintando fachadas'); await respiro();
    g.add(...entorno.construir(P));
    avance(.92, 'Últimos retoques'); await respiro();
    vegetacion = crearVegetacion(t, suelo, sol, arboles, { luces: A.farolas ? luces : null }); g.add(...vegetacion.mallas, crearCielo(), crearMar(suelo)); if (F.volcan) g.add(...crearVolcan(T, F.volcan));
    const reparto = repartir(t, linea); trastos = crearDestrozosMalla(t, reparto, A.farolas ? luces : null); g.add(...trastos.mallas); postes = crearPostes(reparto.piezas.filter(p => p.tipo === 'farola'), lamparas, entorno.matPoste, sol, { luz: A.farolas, brazo: 2, halo: entorno.halo }); g.add(...postes.mallas);
    aparcados = null; if (entorno.ciudad) { await traerCoches(APARCADOS); aparcados = crearAparcados(R, entorno.ciudad.aparcados); if (aparcados) g.add(...aparcados.mallas); }
    vegetacion.calidad(Q.hierba); mundo = g; escena.add(g); await rematar(avance);
  }
  async function rematar(avance) {
    pos.u.uTono.value.set(...A.tono); pos.u.uContraste.value = A.contraste; pos.u.uExp.value = A.expo; efectos.limpiar(); for (const k of coches) k.estela.olvidar(); pos.olvidar(); uniformes.uTunel.value = 0;
    avance(.96, 'Calentando motores'); await respiro();
    // Prepara los materiales antes de correr para que no haya tirones al descubrir zonas
    renderer.setRenderTarget(pos.objetivo); await Promise.race([renderer.compileAsync(escena, camara).catch(() => {}), new Promise(r => setTimeout(r, 9000))]); renderer.setRenderTarget(null); await calentar([escena], avance); avance(1, '');
  }

  // Lo que no se ha visto nunca se sube a la gráfica al aparecer, y eso da un tirón. Se dibuja todo una vez, por tandas y en una esquina de cuatro píxeles
  const rincon = new WebGLRenderTarget(4, 4);
  async function calentar(raices, avance) {
    const cosas = [], recorre = f => { for (const r of raices) r.traverse(f); }; recorre(o => { if (o.isMesh || o.isPoints || o.isLine) cosas.push(o); }); const tandas = avance ? 14 : 1, antes = [], capas = camara.layers.mask; camara.layers.enable(CAPA_SOMBRA);
    const hojas = new Set(cosas); recorre(o => { antes.push([o, o.visible, o.frustumCulled]); o.frustumCulled = false; if (!hojas.has(o)) o.visible = true; }); const sombra = renderer.shadowMap.autoUpdate, previo = renderer.getRenderTarget(), corta = renderer.autoClear;
    try {
      for (let k = 0; k < tandas; k++) {
        const a = Math.floor(cosas.length * k / tandas), b = Math.floor(cosas.length * (k + 1) / tandas); cosas.forEach((o, i) => { o.visible = i >= a && i < b; });
        renderer.setRenderTarget(rincon); renderer.render(escena, camara); renderer.setRenderTarget(previo); if (avance) { avance(.965 + .034 * (k + 1) / tandas, 'Calentando motores'); await respiro(); }
      }
    } finally { for (const [o, v, f] of antes) { o.visible = v; o.frustumCulled = f; } camara.layers.mask = capas; renderer.shadowMap.autoUpdate = sombra; renderer.autoClear = corta; renderer.setRenderTarget(previo); }
  }

  // La ciudad abierta: se levanta una vez y sirve para todas sus carreras y para pasear
  function ambientar() {
    A = AMBIENTES[t.ficha.ambiente]; const dia = A.noche < 1; ponerAmbiente(A, cielos.get(A.cielo) || paisaje.T.cielo); escena.fog.density = A.dens; luzSol.color.setRGB(...A.color); luzSol.intensity = A.fuerza; luzSol.castShadow = dia && A.disco > 0; uniformes.uFaros.value = A.faros; uniformes.uUrbe.value = A.noche; uniformes.uDia.value = dia ? 1 : 0; uniformes.uLamparas.value = Math.min(1, A.farolas * 1.2); urbe?.solear(dia); uniformes.uTunel.value = 0; base = A; campo = -1;
    pos.u.uTono.value.set(...A.tono); pos.u.uContraste.value = A.contraste; pos.u.uExp.value = A.expo;
  }
  // Al salir de la ciudad el aire se limpia, el asfalto se seca y manda la luna
  let base = null, campo = -1; const mezcla = {};
  function airear() {
    if (base.noche < 1) return; const L = t.plano.limites, { x, z } = camara.position, d = Math.hypot(Math.max(L.X0 - x, 0, x - L.X1), Math.max(L.Z0 - z, 0)), q = Math.min(1, Math.max(0, (d - 20) / 380)), k = Math.round(q * q * (3 - 2 * q) * 100) / 100; if (k === campo) return; campo = k;
    A = k ? mezclar(base, AMBIENTES.sierra, k, mezcla) : base; ponerAmbiente(A, cielos.get(A.cielo) || paisaje.T.cielo); escena.fog.density = A.dens; luzSol.color.setRGB(...A.color); luzSol.intensity = A.fuerza; uniformes.uUrbe.value = 1 - .7 * k; pos.u.uTono.value.set(...A.tono); pos.u.uContraste.value = A.contraste;
  }
  // Cada hora del día tiene su cielo: se trae la primera vez que hace falta
  const cielos = new Map(); async function traerCielo(k) { if (k !== paisaje.cielo && !cielos.has(k)) cielos.set(k, await cargarCielo(k)); }
  async function montarCiudad(P, avance) {
    ambientar(); avance(.58, 'Levantando la ciudad'); await respiro();
    const u = await crearUrbe(t.plano, P, Q, f => avance(.58 + f * .32, 'Levantando la ciudad')); avance(.92, 'Últimos retoques'); await respiro();
    vegetacion = null; entorno = null; postes = null; lamparas = u.lamparas; mats = {}; trastos = crearDestrozosMalla(t, repartirCiudad(t.plano), u.luces); u.grupo.add(...trastos.mallas, crearCielo());
    await traerCoches(APARCADOS); aparcados = crearAparcados(R, u.aparcados); if (aparcados) u.grupo.add(...aparcados.mallas);
    u.ponerRuta(t); u.calidad(Q); mundo = u.grupo; escena.add(mundo); urbe = u; u.solear(A.noche < 1); await rematar(avance);
  }

  const pos = crearPosproceso(renderer), lluvia = crearLluvia(calidad === 'baja' ? 500 : 1500), efectos = crearEfectos(escena, calidad === 'baja' ? { humo: 70, motas: 90, huellas: 400 } : {});
  const guia = crearGuia(); escena.add(lluvia.malla, guia.malla); const camaraJuego = crearCamara(camara, { calma });
  let coches = [], W = 1, H = 1, escala = 1, ahorro = 0, tiempo = 0;

  function tamano() {
    // El lienzo va al tamaño justo de la pantalla; lo que se limita es la resolución a la que se dibuja la escena
    const w = lienzo.clientWidth || innerWidth, h = lienzo.clientHeight || innerHeight, tope = mp => Math.min(devicePixelRatio || 1, Q.px, Math.sqrt(mp * 1e6 / (w * h))), fuera = tope(Math.max(4, Q.mp)), dentro = tope(Q.mp);
    W = Math.max(8, Math.round(w * dentro)); H = Math.max(8, Math.round(h * dentro));
    renderer.setPixelRatio(1); renderer.setSize(Math.max(8, Math.round(w * fuera)), Math.max(8, Math.round(h * fuera)), false);
    camara.aspect = w / h; camara.updateProjectionMatrix();
    // Con ahorro se quita lo que menos se nota en movimiento
    pos.tamano(W, H, { muestras: ahorro ? 0 : Q.muestras, movimiento: calma ? 0 : ahorro ? 0 : Q.movimiento, bloom: Q.bloom, ligero: Q.ligero }, escala);
  }
  // Los coches echan la sombra de una silueta sencilla. Está en una capa que la cámara solo mira mientras se dibuja el mapa de sombras
  const deSombra = Object.getPrototypeOf(luzSol.shadow).updateMatrices, actualizaSombra = function (luz) { camara.layers.enable(CAPA_SOMBRA); deSombra.call(this, luz); };
  function ponerCalidad(id) {
    Q = CALIDADES[id]; calidad = id; ponerFiltro(renderer, id);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; luzSol.castShadow = A.noche < 1 && A.disco > 0;
    const S = luzSol.shadow, z = Q.zona; Object.assign(S.camera, { left: -z, right: z, top: z, bottom: -z, near: 1, far: 190 }); S.camera.updateProjectionMatrix(); S.mapSize.set(Q.sombra, Q.sombra); S.map?.dispose(); S.map = null; S.bias = -.0004; S.normalBias = z / Q.sombra * 2.2; S.radius = 1.5; S.updateMatrices = actualizaSombra;
    vegetacion?.calidad(Q.hierba); urbe?.calidad(Q); tamano();
  }

  // Descarga las mallas que falten; las que ya están no se repiten
  const traerCoches = ids => Promise.all([...new Set(ids)].map(async id => { R.B[id] ||= await cargarCoche(id); }));
  function ponerCoches(carrera, estilos) {
    arcos.poner(carrera); for (const k of coches) soltarCoche(k); coches = carrera.coches.map((c, i) => vestirse(c, estilos[i]));
    calentar(coches.map(k => k.m.raiz)); efectos.limpiar(); hogueras.length = 0; pos.olvidar();
  }
  const soltarCoche = c => { escena.remove(c.m.raiz); c.m.liberar(); c.estela.quitar(); for (const l of c.llamas) { l.geometry.dispose(); l.material.dispose(); } };
  function vestirse(c, estilo) {
      const m = crearCocheMalla(R, c.modelo.id, estilo, { yo: c.esJugador }), llamas = m.escapes.map(p => { const l = crearLlama(); l.position.set(...p); m.chasis.add(l); return l; });
      m.raiz.traverse(o => { if (o.isMesh && !o.renderOrder) o.renderOrder = -2; }); escena.add(m.raiz); return { c, m, llamas, estela: crearEstela(escena), salida: 0, huellas: [{}, {}], pos: { x: 0, y: 0, z: 0, rumbo: 0, pend: 0 }, caja: { raiz: m.raiz, antes: null, medio: new Vector3(m.spec.medio + .10, m.spec.alto / 2 + .02, m.spec.largo / 2 + .14) } };
  }
  // Coches que entran y salen con la partida en marcha: quien te espera, quien te acompaña
  const sumar = (c, estilo) => { if (!coches.some(k => k.c === c)) coches.push(vestirse(c, estilo)); }, restar = c => { const i = coches.findIndex(k => k.c === c); if (i >= 0) soltarCoche(coches.splice(i, 1)[0]); };

  const env2 = a => Math.atan2(Math.sin(a), Math.cos(a)), HUMO = [.88, .87, .86], TERRON = [.40, .29, .18], POLVO = [.70, .54, .36], AGUA = [.70, .86, .98], HOJAS = [.36, .56, .28];
  // Cambia el aspecto del coche del jugador sin tocar lo demás
  function vestir(estilo, id = null) {
    const k = coches.find(o => o.c.esJugador); if (!k) return; const m = crearCocheMalla(R, id || k.c.modelo.id, estilo, { yo: true }); m.raiz.traverse(o => { if (o.isMesh && !o.renderOrder) o.renderOrder = -2; });
    m.raiz.position.copy(k.m.raiz.position); m.raiz.rotation.copy(k.m.raiz.rotation); k.llamas.forEach((l, i) => { const q = m.escapes[i % m.escapes.length]; if (q) l.position.set(...q); m.chasis.add(l); }); escena.remove(k.m.raiz); k.m.liberar(); k.m = m; k.dano = null; k.caja.raiz = m.raiz; escena.add(m.raiz);
  }
  function moverCoche(k, alfa, dt, movimiento) {
    const { c, m, pos: p } = k, E = m.spec, D = c.dano; if (k.dano !== D || k.version !== D.version) { k.dano = D; k.version = D.version; m.abollar(D); } m.alumbrar(Math.max(c.enSuelo ? (A.neon || 0) * .73 : 0, api.luzTaller));
    p.x = c.xa + (c.x - c.xa) * alfa; p.y = c.ya + (c.y - c.ya) * alfa; p.z = c.za + (c.z - c.za) * alfa; p.rumbo = c.ra + env2(c.rumbo - c.ra) * alfa;
    const V = c.via || t, W = t.plano, sv = c.via ? c.sv : c.s, s = Math.sin(p.rumbo), q = Math.cos(p.rumbo), tx = W ? 0 : valor(V, 'tx', sv), tz = W ? 0 : valor(V, 'tz', sv), pe = W ? 0 : valor(V, 'pend', sv), ba = W ? 0 : Math.tan(valor(V, 'peralte', sv));
    // Pendiente en ejes del coche: gradiente del plano de la calzada
    const gx = W ? c.gx : pe * tx + ba * tz, gz = W ? c.gz : pe * tz - ba * tx, av = gx * s + gz * q, de = -gx * q + gz * s;
    p.pend = av; p.gx = gx; p.gz = gz;
    p.suelo = c.enSuelo ? p.y : W ? W.altura(p.x, p.z) + c.alto * .15 : alturaEn(V, sv, c.via ? c.dv : c.d);
    const r = m.raiz; r.position.set(p.x, p.y, p.z); r.rotation.set(-Math.atan(av), p.rumbo, -Math.atan(de), 'YXZ');
    m.chasis.rotation.set(c.cabeceo, 0, c.balanceo); m.chasis.position.y = c.hunde + m.altura;
    // Cada rueda gira según su lado de la curva y lo que patina; las de delante, con dirección Ackermann
    m.rodar(c, c.volante * .42 * (1 - Math.min(.65, c.vel / 110)) - (c.derrapando ? c.angulo * .8 : 0), dt);
    const frena = c.freno > .05 || c.mano ? 1 : 0;
    m.frenar(.3 + frena * 5 + uniformes.uFaros.value * 1.2);
    for (const l of k.llamas) { l.visible = c.usandoNitro || c.corte > .06; l.material.uniforms.uF.value = c.usandoNitro ? 1 : .55; }
    { const z = E.zMin + .12, a = l => [p.x + s * z - q * l, p.y + .68 + av * z + de * l, p.z + q * z + s * l]; k.estela.seguir(movimiento && c.usandoNitro && c.vel > 14, a(E.medio * .72), a(-E.medio * .72), dt); }
    // Humo, huellas y chispas. El humo solo sale al derrapar de verdad, con el freno de mano y, un instante, al arrancar: rodando recto no sale nada
    if (dt > 0 && camara.position.distanceToSquared(r.position) < 200 * 200) {
      const desliza = c.enSuelo && c.vel > 8 ? Math.max(0, Math.min(1, (Math.abs(c.vL) - 2.6) / 7)) : 0, quema = c.enSuelo && c.mano && c.vel > 8 ? .5 : 0, f = c.enSuelo ? Math.max(desliza, quema, c.patina * .65) * (1 - c.agua * .9) : 0, menos = (calidad === 'baja' ? .5 : 1) * (c.esJugador ? 1 : .5);
      if (c.vel < 1) k.salida = .45; else if (c.gas > .8 && c.enSuelo) k.salida -= dt;
      const sale = c.gas > .8 && c.vel >= 1 && k.salida > 0 && !c.via ? .7 : 0, humea = Math.max(sale, f > .3 ? f : 0), moja = c.enSuelo && c.agua > .25 && c.vel > 16 ? c.agua : 0;
      for (const lado of [-1, 1]) {
        const z = E.ejes[1], x = lado * m.via[1], wx = p.x + s * z - q * x, wz = p.z + q * z + s * x, clave = k.huellas[lado > 0 ? 1 : 0], azar = v => (Math.random() - .5) * v;
        const P = { x: wx, y: p.y + av * z + de * x, z: wz, lx: -q, lz: s, op: Math.min(.62, f * .8) }, a = clave.ultima;
        if (f > .05) { if (a && a.op > .02) { if (Math.hypot(a.x - wx, a.z - wz) > .55) { if (Math.hypot(a.x - wx, a.z - wz) < 5) efectos.huella(a, P, [a.op, P.op]); clave.ultima = P; } } else clave.ultima = P; } else if (a) a.op = 0;
        // Gotas que saltan de la rueda: pequeñas, bajas y pocas
        if (moja && Math.random() < dt * 13 * moja * menos) efectos.bolita(wx, P.y + .12, wz, c.vx * .55 - q * lado * (1.2 + Math.random() * 2), 1.4 + Math.random() * 1.6, c.vz * .55 + s * lado * (1.2 + Math.random() * 2), .13 + Math.random() * .10, .34, AGUA, { peso: 9, suelo: P.y });
        if (humea && Math.random() < dt * 13 * humea * menos) efectos.bolita(wx - s * .3 + azar(.3), P.y + .2, wz - q * .3 + azar(.3), c.vx * .16 + azar(1.6), .5 + Math.random() * .7, c.vz * .16 + azar(1.6), .42 + humea * .34 + Math.random() * .22, .38 + Math.random() * .24, HUMO, { suelo: P.y });
      }
      // Polvo solo al pisar tierra
      const tierra = c.enSuelo && !A.mojado && (c.via ? c.via.tierra : (c.campo || 0) > .5); if (tierra && (c.derrapando || c.patina > .4) && c.vel > 5) for (const l of [-1, 1]) if (Math.random() < dt * 12 * menos) efectos.bolita(p.x - s * 1.3 + q * l * .75, p.y + .15, p.z - q * 1.3 - s * l * .75, c.vx * .1 - q * Math.sign(c.vL) * 2.2 - s * 2, 1.6 + Math.random() * 1.8, c.vz * .1 + s * Math.sign(c.vL) * 2.2 - q * 2, .16 + Math.random() * .2, .55, TERRON, { peso: 9, suelo: p.y }); /* terrones */ if (tierra && c.vel > 9 && Math.random() < dt * 11 * menos) efectos.bolita(p.x - s * 1.6 + q * (Math.random() - .5) * 1.8, p.y + .2, p.z - q * 1.6 - s * (Math.random() - .5) * 1.8, c.vx * .2, .8 + Math.random(), c.vz * .2, .5 + Math.random() * .4, .6, POLVO, { suelo: p.y });
      // Humo del motor: claro cuando va tocado, negro y con brasas cuando se rompe
      const mal = D.roto ? 1 : Math.max(0, (D.total - .55) * 1.6); if (mal > 0 && Math.random() < dt * 9 * menos * (.35 + mal)) { const z = (E.ejes[0] || 1.2) + .25, x = (Math.random() - .5) * .8, g = D.roto ? .13 : .66 - mal * .38; efectos.bolita(p.x + s * z + q * x, p.y + .82, p.z + q * z - s * x, c.vx * .6, 1.3 + Math.random(), c.vz * .6, D.roto ? .75 : .28 + mal * .22, .7, [g, g * .98, g * 1.04]); if (D.roto && Math.random() < .6) efectos.echarChispa(p.x + s * z, p.y + .8, p.z + q * z, c.vx * .5 + (Math.random() - .5) * 3, 2 + Math.random() * 2.5, c.vz * .5 + (Math.random() - .5) * 3); }
      if (c.roce > .5 && c.vel > 9) for (let n = 0; n < 2; n++) if (Math.random() < dt * 60) chispazo(c, p, s, q, 1);
    }
  }
  function chispazo(c, p, s, q, n) {
    const l = c.golpeLado;
    for (let i = 0; i < n; i++) { const z = (Math.random() - .3) * 3; efectos.echarChispa(p.x + s * z - q * .98 * l, p.y + .25 + Math.random() * .4, p.z + q * z + s * .98 * l, c.vx * .55 + q * l * Math.random() * 4 + (Math.random() - .5) * 3, 1 + Math.random() * 3.6, c.vz * .55 - s * l * Math.random() * 4 + (Math.random() - .5) * 3); }
  }

  // Astillas, polvo o agua en el punto del golpe
  const COLOR = { chapa: [.42, .43, .45], madera: [.52, .40, .27], paja: [.74, .60, .30], piedra: [.24, .20, .18], tela: [.72, .68, .60], goma: [.45, .42, .38], metal: [.50, .48, .45], fruta: [.70, .42, .12], cristal: [.62, .76, .80] };
  function romper(x) {
    const c = x.coche, D = x.tipo === 'derrumbe', col = D ? [.60, .54, .46] : COLOR[x.clase], a = () => Math.random() - .5, pocos = calidad === 'baja' ? .5 : 1;
    if (c.esJugador) camaraJuego.golpear(D ? .85 : Math.min(.45, .08 + x.fuerza * .004 + x.piezas * .012));
    for (let n = (D ? 13 : 3) * pocos; n > 0; n--) efectos.bolita(x.x + a() * (D ? 5 : 1), x.y + Math.random() * (D ? 3 : .8), x.z + a() * (D ? 5 : 1), c.vx * (D ? .1 : .35) + a() * 4, 1 + Math.random() * 2.4, c.vz * (D ? .1 : .35) + a() * 4, D ? 1.5 : .5, D ? 1 : .5, x.agua && n % 2 ? AGUA : col);
    if (x.agua) for (let n = 22 * pocos; n > 0; n--) efectos.bolita(x.x + a() * 3, x.y + 3 + Math.random() * 2, x.z + a() * 3, a() * 8, a() * 3, a() * 8, .25 + Math.random() * .35, .9, AGUA, { peso: 9 });
    if (x.clase === 'metal' || x.clase === 'chapa' || D) for (let n = (D ? 30 : 8) * pocos; n > 0; n--) efectos.echarChispa(x.x + a(), x.y + Math.random() * (D ? 3 : .6), x.z + a(), c.vx * .6 + a() * 9, 1.5 + Math.random() * 5, c.vz * .6 + a() * 9);
  }

  const cercaDe = (x, d) => (camara.position.x - x.x) ** 2 + (camara.position.z - x.z) ** 2 < d * d;
  // Fuegos: lenguas de tebeo que se consumen solas. `quien`: el coche al que van pegados
  const hogueras = [], IBA = { x: 0, y: 0, z: 0 };
  const prender = (x, y, z, dura, ancho, quien = null) => { if (hogueras.length > 7) hogueras.shift(); hogueras.push({ x, y, z, t: dura, dura, ancho, quien, sale: 0 }); };
  function arder(dt) {
    for (let i = hogueras.length; i--;) {
      const h = hogueras[i]; if ((h.t -= dt) <= 0) { hogueras.splice(i, 1); continue; }
      const k = h.quien, p = k?.pos, s = p ? Math.sin(p.rumbo) : 0, q = p ? Math.cos(p.rumbo) : 0, z = k ? (k.m.spec.ejes[0] || 1.2) + .15 : 0; if (k && !k.c.dano.roto) { hogueras.splice(i, 1); continue; }
      IBA.x = k ? p.x + s * z : h.x; IBA.y = k ? p.y + .72 : h.y; IBA.z = k ? p.z + q * z : h.z; if (!cercaDe(IBA, 120)) continue; const vive = Math.min(1, h.t / (h.dura * .45)), a = () => Math.random() - .5;
      for (h.sale += dt * (calidad === 'baja' ? 9 : 20); h.sale > 1; h.sale--) { const l = h.ancho * vive; efectos.llama(IBA.x + a() * l, IBA.y, IBA.z + a() * l, k ? k.c.vx * .55 : 0, 1 + Math.random() * 1.2, k ? k.c.vz * .55 : 0, (.45 + Math.random() * .5) * (.5 + h.ancho * .42) * (.45 + .55 * vive), .30 + Math.random() * .22); }
    }
  }
  // Corona de polvo que se abre a ras de suelo
  function corona(x, y, z, r, n, col = POLVO, tam = .7) { for (let i = 0; i < n; i++) { const a = (i + Math.random() * .6) / n * 6.283; efectos.bolita(x + Math.sin(a) * r * .25, y + .25, z + Math.cos(a) * r * .25, Math.sin(a) * r * 2.1, .5 + Math.random() * .6, Math.cos(a) * r * 2.1, tam * (.7 + Math.random() * .6), .42 + Math.random() * .22, col, { suelo: y }); } }
  // Un árbol que llega al suelo: polvo a lo largo del tronco y hojas en la copa
  function tumbado(x) { const n = calidad === 'baja' ? 4 : 9; for (let i = 0; i < n; i++) { const f = (i / (n - 1) * 2 - 1) * x.medio, l = i % 2 ? 1 : -1, a = Math.random(); efectos.bolita(x.x + x.ux * f, x.y + .25, x.z + x.uz * f, x.uz * l * (1.6 + a * 2), .5 + a * .7, -x.ux * l * (1.6 + a * 2), .5 + a * .45, .40 + a * .22, i > n * .55 ? HOJAS : POLVO, { suelo: x.y }); } const yo = coches.find(k => k.c.esJugador), d = yo ? Math.hypot(yo.c.x - x.x, yo.c.z - x.z) : 99; if (d < 26) camaraJuego.golpear(.34 * (1 - d / 26)); }
  // Bombona: fogonazo de tebeo, bolas de fuego que duran un suspiro, chispas y un tiznajo en el suelo
  function reventar(x) {
    const a = () => Math.random() - .5, pocos = calidad === 'baja' ? .5 : 1; efectos.estallar(x.x, x.y + 1.3, x.z, 8.5); efectos.estallar(x.x + a() * 3, x.y + 2.4 + a(), x.z + a() * 3, 4); efectos.marcar(x.x, x.y - .27, x.z, 0, 1, 0, 5, 1);
    for (let n = 14 * pocos; n > 0; n--) { const v = 7 * Math.sqrt(Math.random()), g = Math.random() * 6.283; efectos.llama(x.x + a() * 1.4, x.y + .2, x.z + a() * 1.4, Math.sin(g) * v, 2.5 + Math.random() * 5.5, Math.cos(g) * v, 1.2 + Math.random() * 1.3, .38 + Math.random() * .30); }
    for (let n = 4 * pocos; n > 0; n--) efectos.bolita(x.x + a() * 2, x.y + 1.6 + Math.random(), x.z + a() * 2, a() * 5, 3 + Math.random() * 2, a() * 5, .9 + Math.random() * .6, .55 + Math.random() * .3, [.20, .17, .20]);
    corona(x.x, x.y - .27, x.z, 4.5, 14 * pocos); prender(x.x, x.y - .25, x.z, 3.4, 1.7);
    for (let n = 30 * pocos; n > 0; n--) efectos.echarChispa(x.x, x.y + .6, x.z, a() * 26, 4 + Math.random() * 11, a() * 26);
    const yo = coches.find(k => k.c.esJugador), d = yo ? Math.hypot(yo.c.x - x.x, yo.c.z - x.z) : 99; if (d < 45) { camaraJuego.golpear(Math.min(1, 1.1 - d / 45)); if (d < 14) pos.u.uGolpe.value = Math.min(1, 1.2 - d / 14); }
  }
  // Bocas de riego rotas: un chorro de gotas gordas
  const CHORRO = [.30, .68, .98]; let gotea = 0, deQuien = null;
  function regar(E, dt) {
    if (E !== deQuien) { deQuien = E; efectos.borrar(); } if (!E?.chorros.length || dt <= 0) return; gotea += dt * (calidad === 'baja' ? 18 : 44); const n = Math.min(4, Math.floor(gotea)); gotea -= Math.floor(gotea);
    for (const q of E.chorros) if (cercaDe(q, 90)) for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, f = Math.min(1, q.t / 2), v = .4 + Math.random() * 1.1; efectos.bolita(q.x, q.y + .3, q.z, Math.cos(a) * v, (9 + Math.random() * 2.5) * f, Math.sin(a) * v, .26 + Math.random() * .34, 1.3, CHORRO, { peso: 11, suelo: q.y }); }
  }

  const v3 = new Vector3(), m3 = new Matrix4(), cerca3 = [null, null, null], lejos3 = [0, 0, 0];
  // Si una esfera entra en lo que ve la cámara
  const ve = (x, y, z, r) => { v3.set(x, y, z).applyMatrix4(camara.matrixWorldInverse); const E = camara.projectionMatrix.elements, d = -v3.z; return d > -r && Math.abs(v3.x) * E[0] < Math.max(d, 0) + r * 1.5 * Math.max(1, E[0]) && Math.abs(v3.y) * E[5] < Math.max(d, 0) + r * 1.5 * Math.max(1, E[5]); };
  // Las tres farolas más cercanas, sin crear listas en cada fotograma
  function alumbrarCon(p) {
    lejos3.fill(1e12); for (const q of lamparas) { const d = (q[0] - p.x) ** 2 + (q[2] - p.z) ** 2; if (d >= lejos3[2] || q[3]) continue; let i = 2; while (i > 0 && d < lejos3[i - 1]) { lejos3[i] = lejos3[i - 1]; cerca3[i] = cerca3[i - 1]; i--; } lejos3[i] = d; cerca3[i] = q; }
    uniformes.uLamp.value.forEach((v, i) => { if (lejos3[i] < 1e12) v.set(...cerca3[i], A.farolas * Math.max(0, 1 - lejos3[i] / 4900)); else v.w = 0; });
  }
  const cajas = [], arcos = crearArcos(escena), sitios = crearSitios(escena);
  const api = {
    ponerSitios: l => sitios.poner(l, t.plano), romperSitio: id => sitios.romper(id), sumar, restar, renderer, camara, escena, despeja: 4.1, camaraJuego, pos, uniformes, tamano, ponerCalidad, ponerCoches, vestir, luzTaller: 0, traerCoches, montar, efectos,
    get circuito() { return t; }, get urbe() { return urbe; }, get ambiente() { return A; },
    get calidad() { return calidad; }, get escala() { return escala; }, get coches() { return coches; },
    reescalar(e) { escala = e; pos.region(escala); }, ahorrar(n) { if (n !== ahorro) { ahorro = n; tamano(); } }, get medidas() { return pos.medidas; },
    suceso(x) {
      if (x.tipo === 'radar' && x.coche.esJugador) arcos.flash(x.n); if (x.tipo === 'puerta') arcos.flash(x.n - 1);
      if (x.tipo === 'agua') { const a = () => Math.random() - .5; for (let n = calidad === 'baja' ? 14 : 28; n > 0; n--) efectos.bolita(x.x + a() * 4, x.y + .4, x.z + a() * 4, a() * 6, 4 + Math.random() * 6, a() * 6, .3 + Math.random() * .6, 1.1, AGUA, { peso: 10 }); if (x.coche.esJugador) { camaraJuego.saltar(x.coche); pos.olvidar(); } }
      if (x.tipo === 'muro') { const k = coches.find(o => o.c === x.coche); if (k) { chispazo(x.coche, k.pos, Math.sin(k.pos.rumbo), Math.cos(k.pos.rumbo), Math.min(26, 5 + x.fuerza * 2)); if (x.fuerza > 5) efectos.estallar(k.pos.x + Math.cos(k.pos.rumbo) * x.lado * -1, k.pos.y + 1, k.pos.z - Math.sin(k.pos.rumbo) * x.lado * -1, Math.min(3, 1 + x.fuerza * .09)); } if (x.coche.esJugador) { camaraJuego.golpear(Math.min(.9, x.fuerza * .06)); pos.u.uGolpe.value = Math.min(1, x.fuerza * .08); } }
      if ((x.tipo === 'rompe' || x.tipo === 'derrumbe') && (camara.position.x - x.x) ** 2 + (camara.position.z - x.z) ** 2 < 120 ** 2) romper(x);
      if (x.tipo === 'empuja' && (camara.position.x - x.x) ** 2 + (camara.position.z - x.z) ** 2 < 120 ** 2) romper({ ...x, clase: x.arbol ? 'madera' : 'chapa', piezas: 6 });
      if (x.tipo === 'pared' && cercaDe(x, 110)) { efectos.marcar(x.x + x.nx * .05, x.y + .15, x.z + x.nz * .05, x.nx, 0, x.nz, Math.min(2.6, 1 + x.fuerza * .05)); romper({ ...x, clase: x.casa ? 'cristal' : 'piedra', piezas: 3, fuerza: x.fuerza * .3 }); }
      if (x.tipo === 'explota' && cercaDe(x, 190)) reventar(x);
      if (x.tipo === 'cae' && cercaDe(x, 110)) tumbado(x);
      if (x.tipo === 'choque' && x.fuerza > 4 && (camara.position.x - x.a.x) ** 2 + (camara.position.z - x.a.z) ** 2 < 90 ** 2) efectos.estallar((x.a.x + x.b.x) / 2, Math.max(x.a.y, x.b.y) + 1, (x.a.z + x.b.z) / 2, Math.min(3, 1 + x.fuerza * .1));
      if (x.tipo === 'choque' && (x.a.esJugador || x.b.esJugador)) camaraJuego.golpear(Math.min(.6, x.fuerza * .05));
      if (x.tipo === 'roto') { const c = x.coche, a = () => Math.random() - .5, pocos = calidad === 'baja' ? .5 : 1; if ((camara.position.x - c.x) ** 2 + (camara.position.z - c.z) ** 2 < 150 ** 2) { for (let n = 34 * pocos; n > 0; n--) efectos.echarChispa(c.x + a() * 1.6, c.y + .3 + Math.random() * .8, c.z + a() * 1.6, c.vx * .6 + a() * 12, 2 + Math.random() * 6, c.vz * .6 + a() * 12); for (let n = 8 * pocos; n > 0; n--) efectos.bolita(c.x + a() * 2, c.y + .6, c.z + a() * 2, c.vx * .3 + a() * 6, 1.5 + Math.random() * 2.5, c.vz * .3 + a() * 6, .9, .8, [.16, .15, .17]); } const k = coches.find(o => o.c === c); if (k) prender(0, 0, 0, 5, .9, k); if (c.esJugador) { camaraJuego.golpear(1); pos.u.uGolpe.value = 1; } }
      if (x.tipo === 'aterriza' && x.coche.esJugador) camaraJuego.golpear(Math.min(.5, x.fuerza * .05));
    },
    dibujar(carrera, dt, { presentacion = false, movimiento = true, hueco, guia: trazada = null, foco = null } = {}) {
      tiempo += dt; uniformes.uTiempo.value = tiempo;
      for (const k of coches) moverCoche(k, movimiento ? carrera.alfa || 0 : 1, movimiento ? dt : 0, movimiento);
      const yo = coches.find(k => k.c === carrera.jugador), p = yo.pos, c = yo.c;
      if (api.camaraLibre) api.camaraLibre(camara, p); else if (presentacion) { const k = foco && coches.find(o => o.c === foco) || yo; camaraJuego.presentar(k.pos, dt, hueco, k.m.spec.largo); } else if (dt > 0 || !camaraJuego.y) camaraJuego.seguir(p, c, t, dt);
      const capo = !presentacion && camaraJuego.vista === 2; camara.layers.disable(CAPA_SOMBRA);
      camara.updateMatrixWorld();
      for (const k of coches) { const q = k.pos; k.m.raiz.visible = !(k.c.fuera && carrera.tiempo - k.c.fuera > 3 && k !== yo) && !(api.camaraLibre && Math.hypot(camara.position.x - q.x, camara.position.z - q.z) < api.despeja); /* en las tomas de cine, nadie tapa la cámara */ k.m.detalle(Math.hypot(camara.position.x - q.x, camara.position.y - q.y, camara.position.z - q.z) + (Q.ligero && !presentacion && !api.camaraLibre && camaraJuego.vista < 2 ? 24 : 0), !(capo && k === yo) && ve(q.x, q.y + .6, q.z, 3.4)); }
      if (urbe && base) airear(); arcos.actualizar(carrera, dt); sitios.actualizar(carrera, camara, dt);
      const s = Math.sin(p.rumbo), q = Math.cos(p.rumbo);
      uniformes.uCuenta.value = presentacion ? -4 : carrera.reloj;
      uniformes.uFreno.value = presentacion ? 0 : c.mano ? 1 : c.freno;
      uniformes.uFaroPos.value.set(p.x + s * 1.2, p.y + .75, p.z + q * 1.2); uniformes.uFaroDir.value.set(s, p.pend - .035, q).normalize(); uniformes.uYo.value.set(p.x, p.y, p.z);
      // La zona de sombras se adelanta al coche y se ancla a los téxeles para que no tiemble
      const S = Q.zona, paso = S * 2 / Q.sombra; camara.getWorldDirection(v3); const cx = camara.position.x + v3.x * S * .62, cz = camara.position.z + v3.z * S * .62;
      luzSol.target.position.set(cx, p.y, cz); luzSol.position.copy(luzSol.target.position).addScaledVector(SOL, 95); luzSol.updateMatrixWorld(); luzSol.target.updateMatrixWorld();
      m3.lookAt(luzSol.position, luzSol.target.position, luzSol.up).invert(); v3.copy(luzSol.target.position).applyMatrix4(m3); const ax = Math.round(v3.x / paso) * paso - v3.x, ay = Math.round(v3.y / paso) * paso - v3.y; m3.invert(); v3.set(ax, ay, 0).applyMatrix4(m3); luzSol.position.add(v3); luzSol.target.position.add(v3); luzSol.updateMatrixWorld(); luzSol.target.updateMatrixWorld();
      uniformes.uSombra.value.set(cx, p.y, cz, S * .98);
      const dentro = t.zona[c.i] === 4 ? 1 : 0, tu = uniformes.uTunel, bo = uniformes.uBosque, f = Math.min(1, dt * 4); tu.value += (dentro - tu.value) * f; uniformes.uFaros.value = Math.max(tu.value, A.faros); bo.value += (MONTE[t.zona[c.i]] * (t.ficha.paisaje === 'malpais' ? .15 : 1) - bo.value) * f * .5;
      alumbrarCon(p); uniformes.uCoches.value.forEach((v, i) => { const k = cajas[i]?.raiz; if (k) v.set(k.position.x, k.position.y, k.position.z, k.rotation.y); else v.set(0, -1e4, 0, 0); });
      regar(carrera.destrozos, movimiento ? dt : 0); arder(movimiento ? dt : 0); trastos.actualizar(carrera.destrozos, camara, Q.trastos); postes?.actualizar(carrera.destrozos); aparcados?.actualizar(camara, Q.trastos * .68, ve, carrera.destrozos); entorno?.actualizar(tiempo); lluvia.actualizar(tiempo, v3.set(c.vx, 0, c.vz).multiplyScalar(presentacion ? 0 : 1), p, (A.polvo || A.lluvia || 0) * (1 - tu.value), A.polvo || 0); if (urbe) { urbe.actualizar(camara, carrera.destrozos, Q); urbe.mover(tiempo); } else { vegetacion.tumbar(carrera.destrozos, carrera.destrozos?.arrancados); vegetacion.actualizar(camara, Q.cerca); vegetacion.visibles(camara); } efectos.actualizar(dt, [c.vx, c.vy, c.vz]);
      guia.actualizar(c, p, t, api.sinGuia ? null : trazada, carrera.alfa || 0, A.noche ? .8 : 1.5, dt);
      const u = pos.u; u.uExp.value += (A.expo * (1 + (A.noche ? .1 : .55) * tu.value) - u.uExp.value) * Math.min(1, dt * 1.6 + (dt ? 0 : 1)); u.uVel.value = Math.min(1, c.vel / 80) * (presentacion ? 0 : 1); u.uRafaga.value += ((presentacion || api.camaraLibre ? 0 : Math.min(1, Math.max(0, (c.vel - 52) / 26) * .7 + (c.usandoNitro ? .55 : 0))) - u.uRafaga.value) * Math.min(1, dt * 5); u.uNitro.value += ((c.usandoNitro && !presentacion ? 1 : 0) - u.uNitro.value) * Math.min(1, dt * 6); u.uGolpe.value = Math.max(0, u.uGolpe.value - dt * 2.5);
      renderer.info.reset(); cajas.length = 0; for (const k of coches) if (k.m.raiz.visible) { cajas.push(k.caja); k.caja.yo = k === yo && !capo; } else k.caja.antes = null;
      cajas.sort((a, b) => b.yo - a.yo || a.raiz.position.distanceToSquared(camara.position) - b.raiz.position.distanceToSquared(camara.position)); pos.dibujar(escena, camara, tiempo, dt, cajas);
    },
  };
  ponerCalidad(calidad);
  return api;
}
