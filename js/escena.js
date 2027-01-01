// Une el mundo, los coches, los efectos y el posproceso. Solo dibuja: la partida vive en carrera.js.
import { calcasDeAtajos } from './senas.js';
import { crearArcos } from './arcos.js';
import { crearBajocoche } from './bajocoche.js';
import { crearSueltas } from './sueltas.js';
import {
  DirectionalLight, FogExp2, Group, HalfFloatType, NearestFilter, PlaneGeometry, LinearSRGBColorSpace, Matrix4, Mesh, NoToneMapping, PCFShadowMap, PerspectiveCamera, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry, BackSide, Vector3, WebGLRenderer, WebGLRenderTarget, Quaternion,
} from './three.min.js';
import { centroDe } from './vuelco.js';
import { afinarTexturas, GLSL_CIELO, GLSL_FOTO, ponerAmbiente, SOL, uniformes } from './materiales.js';
import { AMBIENTES, mezclar } from './ambientes.js';
import { cargarCoche, olvidarCoche, cargarComunes, cargarDetalle, cargarCielo, cargarPaisaje, usarComprimidas } from './recursos.js';
import { ponerFiltro } from './filtro.js';
import { texturaRuido } from './texturas.js';
import { crearRelieve } from './terreno.js';
import { crearCalzada, punto, materialAtajo, materialCalzada, materialSuelo, prepararSuelo } from './carretera.js';
import { crearCielo, crearEntorno, crearMar, crearVolcan } from './entorno.js';
import { crearVegetacion, plantar } from './vegetacion.js';
import { crearRocas } from './rocas.js';
import { crearSol } from './sol.js';
import { Luces } from './luces.js';
import { CAPA_SOMBRA, crearCocheMalla, prepararPiezas, soltarModelo } from './coche-malla.js';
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
import { apagarRebote } from './rebote.js';
import { aquietar } from './quieto.js';
import { crearSitios } from './sitios-malla.js';
import { crearAparcados, MODELOS as APARCADOS, sinArboles } from './aparcados.js';
import { crearLluvia } from './lluvia.js';
import { alturaEn, crearTrazada, valor, ZONAS } from './trazado.js';
import { hipo } from './hipo.js';
import { levantar, pisar } from './pisadas.js';

// px: tope de densidad de pantalla; mp: millones de píxeles que se dibujan como mucho. cerca: metros con árboles completos. hierba: parte de las matas y hasta dónde.
export const CALIDADES = {
  baja: { ligero: true, piezas: .40, lejos: .55, temporal: .56, px: 1.7, mp: 1.1, muestras: 0, movimiento: 0, bloom: 4, reflejo: 0, oclusion: 0, nitidez: .8, rayos: false, sombra: 1024, zona: 34, cerca: 0, hierba: { hierba: .24, lejos: 38 }, detalle: false, coche: 0, trastos: 95 },
  media: { ligero: true, piezas: .68, lejos: .75, temporal: .62, px: 3, mp: 1.9, muestras: 0, movimiento: 0, bloom: 5, reflejo: 8, oclusion: 4, nitidez: .95, rayos: false, sombra: 1536, zona: 44, cerca: 22, hierba: { hierba: .6, lejos: 55 }, detalle: false, coche: 1, trastos: 120 },
  alta: { ligero: false, lejos: 1, temporal: .66, px: 3, mp: 2.9, muestras: 0, movimiento: 6, bloom: 6, reflejo: 16, oclusion: 8, nitidez: .45, rayos: true, sombra: 2048, zona: 56, cerca: 40, hierba: { hierba: 1, lejos: 80 }, detalle: true, coche: 2, trastos: 150 },
  maxima: { ligero: false, lejos: 1, temporal: .9, nombre: 'Máxima', px: 3, mp: 3.7, muestras: 0, movimiento: 9, bloom: 6, reflejo: 26, oclusion: 16, nitidez: .5, rayos: true, sombra: 4096, zona: 80, cerca: 70, hierba: { hierba: 1, lejos: 120 }, detalle: true, coche: 2, trastos: 210 },
};
// En el móvil no se mezclan imágenes anteriores: con la cámara a 100 km/h lavaban el detalle. Los bordes los suaviza la gráfica con cuatro muestras, que en un móvil salen casi gratis.
// borra: lecturas del desenfoque de movimiento a media resolución. mp: lo más que se llega a dibujar si la gráfica va sobrada. inicio: parte de eso con la que se empieza. salida: puntos del lienzo
const dedo = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
if (dedo) for (const [k, v] of Object.entries({ baja: { mp: 1, salida: 1.62, inicio: .8, nitidez: .75 }, media: { mp: 1.53, salida: 2.3, inicio: .7, nitidez: .75, borra: 7 }, alta: { mp: 2.1, salida: 3.1, inicio: .8, nitidez: .6, borra: 9 }, maxima: { mp: 2.85, salida: 3.7, inicio: .85, nitidez: .6, borra: 11 } })) Object.assign(CALIDADES[k], { px: 3.5, temporal: 0, muestras: 4, movimiento: 0 }, v);
const bajoCalle = (plano, c) => { const q = c.tabla && plano?.altos.en(c.x, c.z); return !!q && q.A.tapado(q.s); }; // en la sala de un atajo: ni lluvia ni cielo
const MONTE = [.25, .35, 0, 1, .2, .15, .05]; // cuánto bosque se refleja en la chapa, por zona

export async function crearEscena(lienzo, { calidad = 'alta', calma = false, reducidas = false, progreso = () => {} } = {}) {
  const marco = { alpha: false, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false }, renderer = new WebGLRenderer({ canvas: lienzo, context: lienzo.getContext('webgl2', marco) || undefined, ...marco }); renderer.debug.checkShaderErrors = !!globalThis.calimaRevisar; /* preguntar si cada programa salió bien obliga a esperar a la gráfica: un tirón por cada material nuevo. Las pruebas sí lo piden */ // lienzo opaco: el sistema no lo mezcla con lo de detrás
  renderer.toneMapping = NoToneMapping; renderer.outputColorSpace = LinearSRGBColorSpace; renderer.info.autoReset = false;
  const escena = new Scene(), camara = new PerspectiveCamera(60, 1.6, .25, 9000);
  escena.matrixAutoUpdate = false; /* la escena no se mueve: si se recolocara, obligaría a recalcular todo lo que cuelga de ella */ escena.fog = new FogExp2(0xffffff, .0002); escena.background = null;
  let Q = CALIDADES[calidad], t = null, A = AMBIENTES.tarde, mundo = null, paisaje = null, vegetacion = null, lamparas = [], mats = {}, reflejos = null, trastos = null, postes = null, aparcados = null, entorno = null, urbe = null;
  usarComprimidas(!!renderer.extensions.get('WEBGL_compressed_texture_astc'));
  const R = await cargarComunes(f => progreso(f * (Q.detalle ? .20 : .30), 'Cargando el juego'), { reducidas });
  uniformes.uRuido.value = texturaRuido();
  let descarga, capas;
  function soltarCapas(mapas) {
    for (const [k, mapa] of Object.entries(mapas)) {
      if (uniformes[k].value === mapa) uniformes[k].value = null;
      mapa.dispose(); mapa.image?.close?.();
    }
  }
  async function detalle(avance) {
    uniformes.uDetalle.value = 0;
    if (!Q.detalle) {
      if (capas) soltarCapas(capas);
      capas = null;
      return;
    }
    // Una sola descarga aunque el jugador cambie de calidad mientras se decodifica.
    if (descarga) return descarga;
    descarga = cargarDetalle((navigator.deviceMemory || 8) <= 3, avance).then(mapas => {
      if (!Q.detalle) { soltarCapas(mapas); return; }
      capas = mapas;
      for (const [k, mapa] of Object.entries(capas)) uniformes[k].value = mapa;
      uniformes.uDetalle.value = 1;
    }).catch(error => console.warn('Se usan las texturas base', error.message))
      .finally(() => { descarga = null; });
    return descarga;
  }
  await detalle(f => progreso(.20 + f * .10, 'Preparando texturas'));
  const env = new Scene(), bola = new Mesh(new SphereGeometry(50, 64, 32), new ShaderMaterial({ side: BackSide, uniforms: uniformes, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: `varying vec3 d; uniform float uNoche, uFarolas; ${GLSL_CIELO} ${GLSL_FOTO} void main(){ vec3 n = normalize(d); vec3 c = min(cieloFoto(n, 1.), vec3(5.)); c = mix(c, uSuelo * .88, smoothstep(.015,-.05,n.y));
    float a = atan(n.z, n.x); c += uNoche * uFarolas * (vec3(5.,3.2,1.7) * smoothstep(.93,.99, cos(a * 7.)) * smoothstep(.07,.0, abs(n.y - .42)) + vec3(.40,.24,.12) * smoothstep(.34,.0, abs(n.y - .06)) * (.5 + .5 * sin(a * 23.) * sin(a * 9.))); gl_FragColor = vec4(c,1.); }` }));
  env.add(bola);
  const luzSol = new DirectionalLight(0xffffff, 1); escena.add(luzSol, luzSol.target);

  // Quita el circuito anterior de la memoria y levanta el nuevo
  async function montar(nuevo, avance = progreso, linea = nuevo.plano ? null : crearTrazada(nuevo)) {
    levantar();
    if (nuevo.plano && urbe) { // el mundo ya está en pie: solo cambian la hora y la carrera
      const antes = t.ficha.ambiente; t = nuevo; await traerCielo(AMBIENTES[t.ficha.ambiente].cielo); ambientar(); if (!t.paseo) urbe.kit.preparar(t.x[0], t.z[0]); const r = urbe.ponerRuta(t); if (antes !== t.ficha.ambiente) await rematar(avance); else if (r) calentar([r]); efectos.limpiar(); pos.olvidar(); return;
    }
    urbe = null; for (const c of cielos.values()) { c.dispose(); c.image?.close?.(); } cielos.clear(); if (mundo) { escena.remove(mundo); const m = new Set(); mundo.traverse(o => { o.geometry?.dispose(); if (o.material) m.add(o.material); o.customDepthMaterial?.dispose(); if (o.isInstancedMesh) o.dispose(); }); for (const x of m) { for (const u of Object.values(x.uniforms || {})) if (u?.value?.isDataTexture && u !== uniformes.uRuido) u.value.dispose(); if (x.map && x.map.isCanvasTexture) x.map.dispose(); x.dispose(); } mundo = null; }
    const viejo = paisaje; paisaje = null; viejo?.liberar(); vegetacion = null;
    t = nuevo; const F = t.ficha; A = AMBIENTES[F.ambiente];
    avance(.32, F.nombre); paisaje = await cargarPaisaje(F.paisaje, A.cielo, f => avance(.32 + f * .25, F.nombre), { reducidas });
    const P = { T: { ...R.T, ...paisaje.T }, B: { ...R.B, ...paisaje.B } }, T = P.T, g = new Group(); if (t.plano) { await montarCiudad(P, avance); return; } ponerAmbiente(A, T.cielo);
    escena.fog.density = A.dens; luzSol.color.setRGB(...A.color); luzSol.intensity = A.fuerza; luzSol.castShadow = A.noche < 1; /* la luna no llega a echar sombras que se vean */ uniformes.uFaros.value = A.faros; uniformes.uUrbe.value = F.estilo ? 1 : 0; apagarRebote(); uniformes.uLamparas.value = 1;
    avance(.58, 'Levantando el monte'); await respiro();
    const relieve = crearRelieve(t, ZONAS), luces = new Luces(), sol = crearSol(t), suelo = prepararSuelo(t, relieve);
    avance(.66, 'Construyendo casas'); await respiro();
    entorno = crearEntorno(t, suelo, relieve, luces, sol, Q.ligero, Q.piezas); lamparas = entorno.lamparas;
    avance(.70, 'Plantando árboles'); await respiro();
    const arboles = plantar(t, suelo, relieve, entorno.cabe, { orilla: arbolesDeOrilla(t, postesDe(t)), especies: P.B.arboles.info.arboles }), forma = P.B.arboles.info.arboles;
    for (const a of arboles) { const e = forma[a.sp]; sol.arbol(a.x, a.y, a.z, e.medio * a.s * .85, e.alto * a.s * .62); }
    avance(.75, 'Asfaltando'); await respiro();
    mats = { calzada: materialCalzada(T, Q, t), suelo: materialSuelo(T, Q, t) }; mats.T = T;
    g.add(...crearCalzada(t, sol, luces, mats.calzada));
    for (const a of t.atajos) { const k = 'atajo_' + a.firme; mats[k] ||= materialAtajo(T, Q, t, a.firme); g.add(...crearCalzada(a, sol, luces, mats[k], t)); } if (t.atajos.length) g.add(calcasDeAtajos(t, punto));
    avance(.80, 'Echando sombras'); await respiro();
    const tierra = suelo.construir(sol, luces, mats.suelo); for (const m of tierra) if (m.material === mats.suelo) m.renderOrder = 2; // después de lo que la tapa
    g.add(...tierra, ...crearRocas(t, suelo, sol, luces, P, entorno.cabe, Q.ligero));
    avance(.87, 'Pintando fachadas'); await respiro();
    g.add(...entorno.construir(P));
    avance(.92, 'Últimos retoques'); await respiro();
    vegetacion = crearVegetacion(t, suelo, sol, P, arboles, { luces: A.farolas ? luces : null }); g.add(...vegetacion.mallas, crearCielo(), crearMar(suelo)); if (F.volcan) g.add(...crearVolcan(T, F.volcan));
    const reparto = repartir(t, linea); trastos = crearDestrozosMalla(t, reparto, A.farolas ? luces : null); g.add(...trastos.mallas); postes = crearPostes(reparto.piezas.filter(p => p.tipo === 'farola'), lamparas, entorno.matPoste, sol, { luz: A.farolas, brazo: 2, halo: entorno.halo }); g.add(...postes.mallas);
    aparcados = null; { const donde = sinArboles(entorno.ciudad.aparcados, arboles); if (donde.length) { await traerCoches(APARCADOS); aparcados = crearAparcados(R, donde, (x, z) => suelo.altura(x, z)); g.add(...aparcados.mallas); } }
    vegetacion.calidad(Q.hierba); mundo = aquietar(g); escena.add(g); await rematar(avance);
  }
  // Los seis colores de `ambiente`: el mapa de reflejos en su nivel más borroso, mirado de frente por cada lado
  const lados = new WebGLRenderTarget(6, 1, { type: HalfFloatType, minFilter: NearestFilter, magFilter: NearestFilter, depthBuffer: false }), caja6 = new Scene(), ojo6 = new PerspectiveCamera(), mLados = new ShaderMaterial({ uniforms: { uE: { value: null } }, depthTest: false, depthWrite: false, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform samplerCube uE; void main(){ int i = int(gl_FragCoord.x); vec3 d = vec3(0.); d[i / 2] = i % 2 == 0 ? 1. : -1.; gl_FragColor = vec4(textureLod(uE, d, 16.).rgb, 1.); }' }), hoja6 = new Mesh(new PlaneGeometry(2, 2), mLados); hoja6.frustumCulled = false; caja6.add(hoja6);
  function promediar() { const gl = renderer.getContext(), v = new Float32Array(24); mLados.uniforms.uE.value = reflejos.texture; renderer.setRenderTarget(lados); renderer.render(caja6, ojo6); gl.readPixels(0, 0, 6, 1, gl.RGBA, gl.FLOAT, v); renderer.setRenderTarget(null); const k = A.relleno || 1; uniformes.uAmb.value.forEach((c, i) => c.set(v[i * 4] * k, v[i * 4 + 1] * k, v[i * 4 + 2] * k)); }
  // El cielo fotografiado ilumina y se refleja; el disco del sol va aparte
  function reflejar() { const pm = new PMREMGenerator(renderer), antes = reflejos; reflejos = pm.fromScene(env, 0, .1, 100); escena.environment = reflejos.texture; promediar(); antes?.dispose(); pm.dispose(); }
  // Android puede quitar la gráfica mientras se usa otra aplicación. Al volver, three.js repone mallas y texturas, pero no lo que se dibujó una sola vez: los reflejos y la tabla de color, sin la que todo sale negro
  lienzo.addEventListener('webglcontextrestored', () => { pos.rehacer(); if (reflejos) { reflejos = null; reflejar(); } });
  // Un coche de muestra que nunca se ve: con él se preparan en la carga los sombreadores de la chapa, los cristales, las ruedas y las piezas sueltas, y no al salir a la calle
  let muestra = null;
  function ponerMuestra() { const id = APARCADOS[0]; if (muestra || !R.B[id]) return; const m = crearCocheMalla(R, id, {}, { calidad: 1, yo: true }), pieza = m.soltar(0); muestra = new Group(); muestra.add(m.raiz); if (pieza) muestra.add(pieza); muestra.add(sitios.muestra()); muestra.visible = false; escena.add(muestra); }
  async function rematar(avance) {
    ponerMuestra(); reflejar();
    pos.u.uTono.value.set(...A.tono); pos.u.uContraste.value = A.contraste; pos.u.uCine.value = A.cine || 0; pos.u.uExp.value = A.expo; pos.u.uClave.value.set(A.clave || 0, A.clave ? A.abre ?? .55 : 0); efectos.limpiar(); pos.olvidar(); uniformes.uTunel.value = 0;
    avance(.96, 'Calentando motores'); await respiro();
    // Prepara los materiales antes de correr para que no haya tirones al descubrir zonas
    renderer.setRenderTarget(pos.objetivo); await Promise.race([renderer.compileAsync(escena, camara).catch(() => {}), new Promise(r => setTimeout(r, 9000))]); renderer.setRenderTarget(null); await calentar([escena], avance); { const era = ahorro; for (const v of [era ? 0 : 1, era]) { ahorro = v; tamano(); pos.preparar(); } } /* con ahorro y sin él: así, contenerse a mitad de carrera no obliga a compilar nada */ avance(1, '');
  }

  // Lo que no se ha visto nunca se sube a la gráfica al aparecer, y eso da un tirón. Se dibuja todo una vez, por tandas y en una esquina de cuatro píxeles
  const rincon = new WebGLRenderTarget(4, 4);
  async function calentar(raices, avance) {
    urbe?.tapados.olvidar(); const cosas = [], recorre = f => { for (const r of raices) r.traverse(f); }; recorre(o => { if (o.isMesh || o.isPoints || o.isLine) cosas.push(o); }); const tandas = avance ? 40 : 1, antes = [], capas = camara.layers.mask; camara.layers.enable(CAPA_SOMBRA);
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
    A = AMBIENTES[t.ficha.ambiente]; const dia = A.noche < 1; ponerAmbiente(A, cielos.get(A.cielo) || paisaje.T.cielo); escena.fog.density = A.dens; luzSol.color.setRGB(...A.color); luzSol.intensity = A.fuerza; luzSol.castShadow = dia && A.disco > 0; uniformes.uFaros.value = A.faros; uniformes.uUrbe.value = A.noche; uniformes.uLamparas.value = Math.min(1, A.farolas * 1.2); urbe?.solear(dia, A); uniformes.uTunel.value = 0; base = A; campo = -1;
    pos.u.uTono.value.set(...A.tono); pos.u.uContraste.value = A.contraste; pos.u.uCine.value = A.cine || 0; pos.u.uExp.value = A.expo; pos.u.uClave.value.set(A.clave || 0, A.clave ? A.abre ?? .55 : 0);
  }
  // Al salir de la ciudad el aire se limpia, el asfalto se seca y manda la luna
  let base = null, campo = -1; const mezcla = {};
  function airear() {
    if (base.noche < 1) return; const { x, z } = camara.position; let d = Infinity; for (const { limites: L } of t.plano.ciudades) d = Math.min(d, hipo(Math.max(L.X0 - x, 0, x - L.X1), Math.max(L.Z0 - z, 0, z - L.Z1))); const q = Math.min(1, Math.max(0, (d - 20) / 380)), k = Math.round(q * q * (3 - 2 * q) * 100) / 100; if (k === campo) return; campo = k;
    A = k ? mezclar(base, AMBIENTES.sierra, k, mezcla) : base; ponerAmbiente(A, cielos.get(A.cielo) || paisaje.T.cielo); escena.fog.density = A.dens; luzSol.color.setRGB(...A.color); luzSol.intensity = A.fuerza; uniformes.uUrbe.value = 1 - .7 * k; pos.u.uTono.value.set(...A.tono); pos.u.uContraste.value = A.contraste; pos.u.uCine.value = A.cine || 0;
  }
  // Cada hora del día tiene su cielo: se trae la primera vez que hace falta
  const cielos = new Map(); async function traerCielo(k) { if (k !== paisaje.cielo && !cielos.has(k)) cielos.set(k, await cargarCielo(k)); }
  async function montarCiudad(P, avance) {
    ambientar(); avance(.58, 'Levantando la ciudad'); await respiro();
    const u = await crearUrbe(t.plano, P, Q, f => avance(.58 + f * .32, 'Levantando la ciudad')); avance(.92, 'Últimos retoques'); await respiro();
    vegetacion = null; entorno = null; postes = null; lamparas = u.lamparas; mats = {}; trastos = crearDestrozosMalla(t, repartirCiudad(t.plano), u.luces); for (const m of trastos.mallas) m.userData.menuda = true; u.grupo.add(...trastos.mallas, crearCielo());
    await traerCoches(APARCADOS); aparcados = crearAparcados(R, u.aparcados, (x, z) => t.plano.altura(x, z)); if (aparcados) { for (const m of aparcados.mallas) m.userData.menuda = true; u.grupo.add(...aparcados.mallas); } /* al retrovisor no van: solo se colocan los que tienes delante */
    if (!t.paseo) u.kit.preparar(t.x[0], t.z[0]); u.ponerRuta(t); u.calidad(Q); mundo = aquietar(u.grupo); escena.add(mundo); urbe = u; u.solear(A.noche < 1, A); await rematar(avance);
  }

  const pos = crearPosproceso(renderer), lluvia = crearLluvia(calidad === 'baja' ? 500 : 1500), efectos = crearEfectos(escena, calidad === 'baja' ? { humo: 110, motas: 90, huellas: 400 } : {}); crearEstela(escena); escena.add(crearLlama()); /* no se ven: están para que sus sombreadores se preparen al cargar y no con el primer turbo */
  const guia = crearGuia(); escena.add(lluvia.malla, guia.malla); const camaraJuego = crearCamara(camara, { calma });
  let coches = [], W = 1, H = 1, escala = 1, ahorro = 0, tiempo = 0, lienzoK = 1;

  // Con acumulación temporal basta dibujar parte de los píxeles: el resto se reconstruye
  const region = () => escala * (Q.temporal || 1);
  const afinar = () => afinarTexturas(pos.medidas[1], renderer.domElement.height, Q.temporal ? .8 : .35);
  function tamano() {
    // El lienzo va al tamaño justo de la pantalla; lo que se limita es la resolución a la que se dibuja la escena
    const w = lienzo.clientWidth || innerWidth, h = lienzo.clientHeight || innerHeight, tope = mp => Math.min(devicePixelRatio || 1, Q.px, Math.sqrt(mp * 1e6 / (w * h))), dentro = tope(Q.mp) * lienzoK, fuera = Q.salida ? tope(Q.salida) * lienzoK : Q.ligero ? dentro : tope(Math.max(4, Q.mp)) * lienzoK; // en el móvil, un punto acumulado es un punto del lienzo: se enfoca justo sobre él y se ahorra media pasada final
    W = Math.max(8, Math.round(w * dentro)); H = Math.max(8, Math.round(h * dentro));
    renderer.setPixelRatio(1); renderer.setSize(Math.max(8, Math.round(w * fuera)), Math.max(8, Math.round(h * fuera)), false);
    camara.aspect = w / h; camara.updateProjectionMatrix();
    // Con ahorro se quita lo que menos se nota en movimiento
    pos.tamano(W, H, { muestras: Q.muestras, movimiento: calma ? 0 : ahorro ? Math.min(5, Q.movimiento) : Q.movimiento, borra: calma || ahorro ? 0 : Q.borra || 0, bloom: ahorro && Q.ligero ? Math.min(3, Q.bloom) : Q.bloom, reflejo: ahorro ? Q.ligero ? 0 : Math.min(12, Q.reflejo) : Q.reflejo, oclusion: ahorro ? 0 : Q.oclusion, nitidez: Q.nitidez, rayos: Q.rayos && !ahorro, temporal: Q.temporal, ligero: Q.ligero }, region()); afinar();
  }
  // Los coches echan la sombra de una silueta sencilla. Está en una capa que la cámara solo mira mientras se dibuja el mapa de sombras
  const deSombra = Object.getPrototypeOf(luzSol.shadow).updateMatrices, actualizaSombra = function (luz) { camara.layers.enable(CAPA_SOMBRA); deSombra.call(this, luz); };
  function ponerCalidad(id) {
    const antes = Q; Q = CALIDADES[id]; calidad = id; ponerFiltro(renderer, id);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; luzSol.castShadow = A.noche < 1 && A.disco > 0;
    const S = luzSol.shadow, z = Q.zona; Object.assign(S.camera, { left: -z, right: z, top: z, bottom: -z, near: 1, far: 190 }); S.camera.updateProjectionMatrix(); S.mapSize.set(Q.sombra, Q.sombra); S.map?.dispose(); S.map = null; S.bias = -.0004; S.normalBias = z / Q.sombra * 2.2; S.radius = Q.temporal ? 3.2 : 2.2; S.updateMatrices = actualizaSombra;
    const asfaltoNuevo = ['detalle', 'temporal', 'oclusion'].some(k => antes[k] !== Q[k]); if (mundo && asfaltoNuevo) for (const [k, crear] of [['calzada', materialCalzada], ['suelo', materialSuelo], ['atajo_tierra', (T, q, t) => materialAtajo(T, q, t, 'tierra')], ['atajo_cemento', (T, q, t) => materialAtajo(T, q, t, 'cemento')]]) if (mats[k]) { const nueva = crear(mats.T, Q, t), vieja = mats[k]; escena.traverse(o => { if (o.material === vieja) o.material = nueva; }); mats[k] = nueva; vieja.dispose(); }
    if (antes.detalle !== Q.detalle) detalle();
    vegetacion?.calidad(Q.hierba); urbe?.calidad(Q, asfaltoNuevo); tamano();
  }

  // Descarga las mallas que falten; las que ya están no se repiten
  const MODELOS_A_MANO = 14, turno = new Map(); let nTurno = 0; // cuándo se pidió cada modelo por última vez
  const traerCoches = ids => { nTurno++; return Promise.all([...new Set(ids)].map(async id => { turno.set(id, nTurno); R.B[id] ||= await cargarCoche(id); })); };
  // Con 37 modelos no pueden quedarse todos en memoria: al empezar algo se sueltan los que hace más que no se ven
  function aliviarModelos() {
    const fijos = new Set([...APARCADOS, ...coches.map(k => k.m.spec.id)]), L = [...turno].filter(([id, n]) => R.B[id] && !fijos.has(id) && n < nTurno).sort((a, b) => a[1] - b[1]); let sobran = [...turno.keys()].filter(id => R.B[id]).length - MODELOS_A_MANO;
    for (const [id] of L) { if (sobran-- <= 0) break; soltarModelo(R, id); olvidarCoche(id); turno.delete(id); }
  }
  function ponerCoches(carrera, estilos) {
    arcos.poner(carrera); recoger(); for (const k of coches) soltarCoche(k); coches = carrera.coches.map((c, i) => vestirse(c, estilos[i])); for (const k of coches) prepararPiezas(R, k.c.modelo.id);
    calentar(coches.map(k => k.m.raiz)); efectos.limpiar(); hogueras.length = 0; pos.olvidar(); aliviarModelos();
  }
  // Primero la chapa de todos los coches y luego lo demás: la gráfica cambia de programa dos veces y no dos por coche
  const porTurnos = raiz => raiz.traverse(o => { if (o.isMesh && !o.renderOrder) { const k = o.material.customProgramCacheKey?.() || ''; o.renderOrder = k.includes('pintura') ? -2.2 : k.includes('conjunto') ? -2.1 : -2; } });
  const soltarCoche = c => { c.luces?.liberar(); escena.remove(c.m.raiz); c.m.liberar(); c.estela.quitar(); for (const l of c.llamas) { l.geometry.dispose(); l.material.dispose(); } };
  function vestirse(c, estilo) {
      const m = crearCocheMalla(R, c.modelo.id, estilo, { calidad: Q.coche, yo: c.esJugador }), llamas = m.escapes.map(p => { const l = crearLlama(); l.position.set(...p); m.chasis.add(l); return l; });
      porTurnos(m.raiz); escena.add(m.raiz); return { c, m, llamas, estela: crearEstela(escena), salida: 0, huellas: [{}, {}], pos: { x: 0, y: 0, z: 0, rumbo: 0, pend: 0 }, caja: { raiz: m.raiz, antes: null, medio: new Vector3(m.spec.medio + .10, m.spec.alto / 2 + .02, m.spec.largo / 2 + .14) } };
  }
  // Coches que entran y salen con la partida en marcha: quien te espera, quien te acompaña
  const sumar = (c, estilo) => { if (coches.some(k => k.c === c)) return; const k = vestirse(c, estilo); coches.push(k); prepararPiezas(R, c.modelo.id); }, restar = c => { const i = coches.findIndex(k => k.c === c); if (i >= 0) soltarCoche(coches.splice(i, 1)[0]); };

  const env2 = a => Math.atan2(Math.sin(a), Math.cos(a)), HUMO = [.80, .79, .77], TERRON = [.40, .29, .18], POLVO = [.70, .54, .36], AGUA = [.70, .86, .98], HOJAS = [.36, .56, .28];
  // Cambia el aspecto del coche del jugador sin tocar lo demás
  function vestir(estilo, id = null) {
    const k = coches.find(o => o.c.esJugador); if (!k) return; const m = crearCocheMalla(R, id || k.c.modelo.id, estilo, { calidad: Q.coche, yo: true }); porTurnos(m.raiz); if (id) queueMicrotask(aliviarModelos); /* en la tienda se pasan de uno en uno los 37 */
    m.raiz.position.copy(k.m.raiz.position); m.raiz.rotation.copy(k.m.raiz.rotation); k.llamas.forEach((l, i) => { const q = m.escapes[i % m.escapes.length]; if (q) l.position.set(...q); m.chasis.add(l); }); escena.remove(k.m.raiz); k.m.liberar(); k.m = m; k.dano = null; k.caja.raiz = m.raiz; escena.add(m.raiz);
  }
  const IDO = { x: 0, z: 0, rumbo: 0, modelo: null, vF: 0 }; let reloj = 0; function moverCoche(k, alfa, dt, movimiento) {
    const { c, m, pos: p } = k, E = m.spec, D = c.dano; if (k.dano !== D || k.version !== D.version) { k.dano = D; k.version = D.version; m.abollar(D); } m.alumbrar(Math.max(c.enSuelo ? (A.neon || 0) * .73 : 0, api.luzTaller), api.luzTaller > 0 ? 0 : uniformes.uFaros.value);
    p.x = c.xa + (c.x - c.xa) * alfa; p.y = c.ya + (c.y - c.ya) * alfa; p.z = c.za + (c.z - c.za) * alfa; p.rumbo = c.ra + env2(c.rumbo - c.ra) * alfa;
    const V = c.via || t, W = t.plano, sv = c.via ? c.sv : c.s, s = Math.sin(p.rumbo), q = Math.cos(p.rumbo), tx = W ? 0 : valor(V, 'tx', sv), tz = W ? 0 : valor(V, 'tz', sv), pe = W ? 0 : valor(V, 'pend', sv), ba = W ? 0 : Math.tan(valor(V, 'peralte', sv));
    // Pendiente en ejes del coche: gradiente del plano de la calzada
    const gx = W ? c.gx : pe * tx + ba * tz, gz = W ? c.gz : pe * tz - ba * tx, av = gx * s + gz * q, de = -gx * q + gz * s;
    p.pend = av; p.gx = gx; p.gz = gz;
    p.suelo = c.enSuelo ? p.y : W ? (c.tabla && W.altos.en(p.x, p.z)?.y || W.altura(p.x, p.z)) + c.alto * .15 : alturaEn(V, sv, c.via ? c.dv : c.d);
    const r = m.raiz, V3 = c.volteo; if (V3) { const h = centroDe(c.modelo); r.quaternion.set(...V3.qa).slerp(QV.set(...V3.q), alfa); r.position.set(0, -h, 0).applyQuaternion(r.quaternion); r.position.x += p.x; r.position.y += p.y + h; r.position.z += p.z; }
    else { r.position.set(p.x, p.y, p.z); r.rotation.set(-Math.atan(av), p.rumbo, -Math.atan(de), 'YXZ'); }
    if (D.piezas.includes(1) || k.cuelgan) k.cuelgan = m.colear(c, dt);
    m.chasis.rotation.set(c.cabeceo, 0, c.balanceo); m.chasis.position.y = c.hunde + m.altura;
    // Cada rueda gira según su lado de la curva y lo que patina; las de delante, con dirección Ackermann
    m.rodar(c, c.volante * .42 * (1 - Math.min(.65, c.vel / 110)) - (c.derrapando ? c.angulo * .8 : 0), dt);
    const frena = c.mano ? 1 : Math.min(1, c.freno * 2.5);
    // El disco acumula energía de frenado y se enfría con la velocidad y el agua.
    const calor = c.enSuelo ? c.freno * Math.max(0, c.vF) * c.modelo.masa / 196000 : 0;
    k.calor = Math.min(1, ((k.calor || 0) + calor * dt) * Math.exp(-dt * (.055 + c.vel * .0016 + c.agua * .24)));
    m.discos(Math.max(0, (k.calor - .43) / .57) ** 2);
    m.frenar(.06 + frena * 4 + uniformes.uFaros.value * 1.3); // de día, apagados: solo el plástico rojo
    for (const l of k.llamas) { l.visible = c.usandoNitro || c.corte > .06; l.material.uniforms.uF.value = c.usandoNitro ? 1 : .55; }
    { const z = E.zMin + .12, a = l => [p.x + s * z - q * l, p.y + .68 + av * z + de * l, p.z + q * z + s * l]; k.estela.seguir(movimiento && c.usandoNitro && c.vel > 14, a(E.medio * .72), a(-E.medio * .72), dt); }
    // Humo, huellas y chispas. El humo solo sale al derrapar de verdad, con el freno de mano y, un instante, al arrancar: rodando recto no sale nada
    if (dt > 0 && camara.position.distanceToSquared(r.position) < 200 * 200) {
      // Rodando por el suelo: raspa, suelta chispas y levanta polvo donde toca
      if (V3?.toca && c.vel + Math.abs(V3.wx) + Math.abs(V3.wz) > 3) { const a = () => Math.random() - .5, blando = c.campo > .5 || c.via?.tierra, menos = calidad === 'baja' ? .5 : 1; if (Math.random() < dt * 26 * menos) efectos.bolita(p.x + a() * 2.2, p.suelo + .2, p.z + a() * 2.2, c.vx * .22 + a() * 3, .8 + Math.random() * 1.4, c.vz * .22 + a() * 3, .5 + Math.random() * .5, .8, blando ? POLVO : HUMO, { suelo: p.suelo }); if (blando) { if (Math.random() < dt * 40 * menos) efectos.bolita(p.x + a() * 2, p.suelo + .2, p.z + a() * 2, c.vx * .4 + a() * 5, 2 + Math.random() * 3, c.vz * .4 + a() * 5, .12 + Math.random() * .2, .7, TERRON, { peso: 9, suelo: p.suelo }); } else if (!A.mojado) for (let n = 0; n < 3; n++) if (Math.random() < dt * 60 * menos) efectos.echarChispa(p.x + a() * 1.8, p.suelo + .08, p.z + a() * 1.8, c.vx * .6 + a() * 5, .8 + Math.random() * 3, c.vz * .6 + a() * 5); }
      const desliza = c.enSuelo && c.vel > 8 ? Math.max(0, Math.min(1, (Math.abs(c.vL) - 2.6) / 7)) : 0, quema = c.enSuelo && c.mano && c.vel > 8 ? .5 : 0, f = c.enSuelo ? Math.max(desliza, quema, c.patina * .65) * (1 - c.agua * .9) : 0, menos = (calidad === 'baja' ? .5 : 1) * (c.esJugador ? 1 : .5);
      if (c.vel < 1) k.salida = .45; else if (c.gas > .8 && c.enSuelo) k.salida -= dt;
      const sale = c.gas > .8 && c.vel >= 1 && k.salida > 0 && !c.via ? .7 : 0, humea = Math.max(sale, f > .3 ? f : 0), pisaFreno = c.enSuelo && c.freno > .85 && c.vel > 14 ? .26 * (1 - c.agua) : 0, moja = c.enSuelo && c.agua > .25 && c.vel > 16 ? c.agua : 0;
      for (const lado of [-1, 1]) {
        const z = E.ejes[1], x = lado * m.via[1], wx = p.x + s * z - q * x, wz = p.z + q * z + s * x, clave = k.huellas[lado > 0 ? 1 : 0], azar = v => (Math.random() - .5) * v;
        const pesa = Math.min(1.5, c.ruedas.carga[lado > 0 ? 2 : 3]), raya = pesa < .12 ? 0 : Math.max(f * (.45 + .55 * pesa), pisaFreno * pesa), P = { x: wx, y: p.y + av * z + de * x, z: wz, lx: -q, lz: s, op: Math.min(.62, raya * .8) }, a = clave.ultima; // la rueda que más peso lleva marca más; la que va en el aire, nada
        if (raya > .05) { if (a && a.op > .02) { if (hipo(a.x - wx, a.z - wz) > .55) { if (hipo(a.x - wx, a.z - wz) < 5) efectos.huella(a, P, [a.op, P.op]); clave.ultima = P; } } else clave.ultima = P; } else if (a) a.op = 0;
        // Gotas que saltan de la rueda: pequeñas, bajas y pocas
        if (moja && Math.random() < dt * 13 * moja * menos) efectos.bolita(wx, P.y + .12, wz, c.vx * .55 - q * lado * (1.2 + Math.random() * 2), 1.4 + Math.random() * 1.6, c.vz * .55 + s * lado * (1.2 + Math.random() * 2), .13 + Math.random() * .10, .34, AGUA, { peso: 9, suelo: P.y });
        if (humea && Math.random() < dt * 13 * humea * menos) efectos.bolita(wx - s * .3 + azar(.3), P.y + .2, wz - q * .3 + azar(.3), c.vx * .16 + azar(1.6), .5 + Math.random() * .7, c.vz * .16 + azar(1.6), .42 + humea * .34 + Math.random() * .22, .38 + Math.random() * .24, HUMO, { suelo: P.y });
      }
      // Lo que crece fuera del asfalto se queda tumbado por donde ha pasado
      if (W && c.enSuelo && !c.tabla && c.campo > .15) { if (k.pisaX === undefined) { k.pisaX = p.x; k.pisaZ = p.z; } if (hipo(p.x - k.pisaX, p.z - k.pisaZ) > .12 || k.pisaR === undefined) { IDO.x = p.x; IDO.z = p.z; IDO.rumbo = p.rumbo; IDO.modelo = c.modelo; IDO.vF = c.vF; pisar(IDO, k.pisaX, k.pisaZ); k.pisaX = p.x; k.pisaZ = p.z; k.pisaR = p.rumbo; } } else k.pisaX = k.pisaR = undefined;
      // Polvo solo al pisar tierra
      const tierra = c.enSuelo && !A.mojado && (c.via ? c.via.tierra : (c.campo || 0) > .5); if (tierra && (c.derrapando || c.patina > .4) && c.vel > 5) for (const l of [-1, 1]) if (Math.random() < dt * 12 * menos) efectos.bolita(p.x - s * 1.3 + q * l * .75, p.y + .15, p.z - q * 1.3 - s * l * .75, c.vx * .1 - q * Math.sign(c.vL) * 2.2 - s * 2, 1.6 + Math.random() * 1.8, c.vz * .1 + s * Math.sign(c.vL) * 2.2 - q * 2, .16 + Math.random() * .2, .55, TERRON, { peso: 9, suelo: p.y }); /* terrones */ if (tierra && c.vel > 9 && Math.random() < dt * 11 * menos) efectos.bolita(p.x - s * 1.6 + q * (Math.random() - .5) * 1.8, p.y + .2, p.z - q * 1.6 - s * (Math.random() - .5) * 1.8, c.vx * .2, .8 + Math.random(), c.vz * .2, .5 + Math.random() * .4, .6, POLVO, { suelo: p.y });
      // Humo del motor: claro cuando va tocado, negro y con brasas cuando se rompe
      const mal = D.roto ? 1 : Math.max(0, (D.total - .55) * 1.6); if (mal > 0 && Math.random() < dt * 9 * menos * (.35 + mal)) { const z = (E.ejes[0] || 1.2) + .25, x = (Math.random() - .5) * .8, g = D.roto ? .13 : .66 - mal * .38; efectos.bolita(p.x + s * z + q * x, p.y + .82, p.z + q * z - s * x, c.vx * .6, 1.3 + Math.random(), c.vz * .6, D.roto ? .75 : .28 + mal * .22, .7, [g, g * .98, g * 1.04]); if (D.roto && Math.random() < .6) efectos.echarChispa(p.x + s * z, p.y + .8, p.z + q * z, c.vx * .5 + (Math.random() - .5) * 3, 2 + Math.random() * 2.5, c.vz * .5 + (Math.random() - .5) * 3); }
      // Los bajos rozan al caer de un salto o al pasar fuerte por un resalte
      if (c.enSuelo && c.vel > 18 && c.hunde < -.074 && !A.mojado && !c.via?.tierra) for (let n = 0; n < 3; n++) if (Math.random() < dt * 60) { const x = (Math.random() - .5) * 1.1, z = -1.2 + Math.random() * .8; efectos.echarChispa(p.x + s * z + q * x, p.y + .06, p.z + q * z - s * x, c.vx * .5 + (Math.random() - .5) * 3, .5 + Math.random() * 1.6, c.vz * .5 + (Math.random() - .5) * 3); }
      if (c.roce > .5 && c.vel > 9) for (let n = 0; n < 2; n++) if (Math.random() < dt * 60) chispazo(c, p, s, q, 1);
    }
  }
  function chispazo(c, p, s, q, n) {
    const l = c.golpeLado;
    for (let i = 0; i < n; i++) { const z = (Math.random() - .3) * 3; efectos.echarChispa(p.x + s * z - q * .98 * l, p.y + .25 + Math.random() * .4, p.z + q * z + s * .98 * l, c.vx * .55 + q * l * Math.random() * 4 + (Math.random() - .5) * 3, 1 + Math.random() * 3.6, c.vz * .55 - s * l * Math.random() * 4 + (Math.random() - .5) * 3); }
  }

  // Piezas de carrocería que van por su cuenta: su dibujo es la chapa del coche que las perdió y su sitio lo lleva destruccion.js
  let carreraDe = null; const caidas = [], VP = new Vector3(), UNA = new Vector3(1, 1, 1), QV = new Quaternion();
  function desprender(x) { const k = coches.find(o => o.c === x.coche); if (!k || !cercaDe(x.coche, 160)) return; const o = k.m.soltar(x.parte); if (!o) return; if (caidas.length > 13) escena.remove(caidas.shift().o); escena.add(o); caidas.push({ o, p: x.p, vez: x.vez }); }
  const recoger = () => { for (const s of caidas) escena.remove(s.o); caidas.length = 0; };
  function moverSueltas() { for (let i = caidas.length; i--;) { const { o, p, vez } = caidas[i]; if (p.vez !== vez || p.estado === 2) { escena.remove(o); caidas.splice(i, 1); continue; } if (o.userData.x === p.x && o.userData.y === p.y && o.userData.q === p.q[1]) continue; o.userData.x = p.x; o.userData.y = p.y; o.userData.q = p.q[1]; o.matrix.compose(VP.set(p.x, p.y, p.z), QV.set(...p.q), UNA); o.matrixWorldNeedsUpdate = true; } }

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
  // Fuegos: lenguas que se consumen solas. `quien`: el coche al que van pegados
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
  function tumbado(x) { const n = calidad === 'baja' ? 4 : 9; for (let i = 0; i < n; i++) { const f = (i / (n - 1) * 2 - 1) * x.medio, l = i % 2 ? 1 : -1, a = Math.random(); efectos.bolita(x.x + x.ux * f, x.y + .25, x.z + x.uz * f, x.uz * l * (1.6 + a * 2), .5 + a * .7, -x.ux * l * (1.6 + a * 2), .5 + a * .45, .40 + a * .22, i > n * .55 ? HOJAS : POLVO, { suelo: x.y }); } const yo = coches.find(k => k.c.esJugador), d = yo ? hipo(yo.c.x - x.x, yo.c.z - x.z) : 99; if (d < 26) camaraJuego.golpear(.34 * (1 - d / 26)); }
  // Bombona: fogonazo, bolas de fuego que duran un suspiro, chispas y un tiznajo en el suelo
  function reventar(x) {
    const a = () => Math.random() - .5, pocos = (calidad === 'baja' ? .5 : 1) * (x.propio ? 1.7 : 1); efectos.marcar(x.x, x.y - .27, x.z, 0, 1, 0, x.propio ? 7 : 5, 1);
    for (let n = 14 * pocos; n > 0; n--) { const v = 7 * Math.sqrt(Math.random()), g = Math.random() * 6.283; efectos.llama(x.x + a() * 1.4, x.y + .2, x.z + a() * 1.4, Math.sin(g) * v, 2.5 + Math.random() * 5.5, Math.cos(g) * v, 1.2 + Math.random() * 1.3, .38 + Math.random() * .30); }
    for (let n = 4 * pocos; n > 0; n--) efectos.bolita(x.x + a() * 2, x.y + 1.6 + Math.random(), x.z + a() * 2, a() * 5, 3 + Math.random() * 2, a() * 5, .9 + Math.random() * .6, .55 + Math.random() * .3, [.20, .17, .20]);
    corona(x.x, x.y - .27, x.z, 4.5, 14 * pocos); prender(x.x, x.y - .25, x.z, 3.4, 1.7);
    for (let n = 30 * pocos; n > 0; n--) efectos.echarChispa(x.x, x.y + .6, x.z, a() * 26, 4 + Math.random() * 11, a() * 26);
    const yo = coches.find(k => k.c.esJugador), d = yo ? hipo(yo.c.x - x.x, yo.c.z - x.z) : 99; if (d < 45) { camaraJuego.golpear(Math.min(1, 1.1 - d / 45)); if (d < 14) pos.u.uGolpe.value = Math.min(1, 1.2 - d / 14); }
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
  const cajas = [], bajocoche = crearBajocoche(); escena.add(bajocoche.malla); const arcos = crearArcos(escena), sitios = crearSitios(escena), sueltas = crearSueltas(escena);
  const api = {
    ponerSitios: l => sitios.poner(l, t.plano), romperSitio: id => sitios.romper(id), ponerVerja: (abierta, llaves) => urbe?.ponerVerja(abierta, llaves), sumar, restar, renderer, camara, escena, despeja: 4.1, camaraJuego, pos, uniformes, tamano, ponerCalidad, ponerCoches, vestir, luzTaller: 0, traerCoches, montar, efectos,
    get circuito() { return t; }, get urbe() { return urbe; }, get pradera() { return urbe?.pradera; }, get ambiente() { return A; },
    get calidad() { return calidad; }, get escala() { return escala; }, get coches() { return coches; },
    reescalar(e) { escala = e; pos.region(region()); afinar(); }, encoger(k) { if (k !== lienzoK) { lienzoK = k; tamano(); } }, ahorrar(n) { if (n !== ahorro) { ahorro = n; tamano(); } }, get medidas() { return pos.medidas; }, get inicio() { return Q.inicio || 1; }, get gpu() { return pos.gpu; },
    suceso(x) {
      if (x.tipo === 'radar' && x.coche.esJugador) arcos.flash(x.n); if (x.tipo === 'puerta') arcos.flash(x.n - 1);
      if (x.tipo === 'agua') { const a = () => Math.random() - .5; for (let n = calidad === 'baja' ? 14 : 28; n > 0; n--) efectos.bolita(x.x + a() * 4, x.y + .4, x.z + a() * 4, a() * 6, 4 + Math.random() * 6, a() * 6, .3 + Math.random() * .6, 1.1, AGUA, { peso: 10 }); if (x.coche.esJugador) { camaraJuego.saltar(x.coche); pos.olvidar(); } }
      if (x.tipo === 'muro') { const k = coches.find(o => o.c === x.coche); if (k) { chispazo(x.coche, k.pos, Math.sin(k.pos.rumbo), Math.cos(k.pos.rumbo), Math.min(26, 5 + x.fuerza * 2)); } if (x.coche.esJugador) { camaraJuego.golpear(Math.min(.9, x.fuerza * .06)); pos.u.uGolpe.value = Math.min(1, x.fuerza * .08); } }
      if ((x.tipo === 'rompe' || x.tipo === 'derrumbe') && (camara.position.x - x.x) ** 2 + (camara.position.z - x.z) ** 2 < 120 ** 2) romper(x);
      if (x.tipo === 'empuja' && (camara.position.x - x.x) ** 2 + (camara.position.z - x.z) ** 2 < 120 ** 2) romper({ ...x, clase: x.arbol ? 'madera' : 'chapa', piezas: 6 });
      if (x.tipo === 'pared' && cercaDe(x, 110)) { 
        const K = urbe?.kit?.destrozar(x.x, x.z, x.nx, x.nz, x.fuerza), luna = K?.escaparate && x.fuerza > 9, a = () => Math.random() - .5, pocos = calidad === 'baja' ? .5 : 1;
        if (luna) { const tx = x.nz, tz = -x.nx, u = Math.max(-K.medio * .55, Math.min(K.medio * .55, (x.x - K.x) * tx + (x.z - K.z) * tz)), tam = Math.min(4.2, 2.4 + x.fuerza * .07), f = Math.max(.04, (x.x - K.x) * x.nx + (x.z - K.z) * x.nz); efectos.marcar(K.x + tx * u + x.nx * (f + .05), K.y + 1.75, K.z + tz * u + x.nz * (f + .05), x.nx, 0, x.nz, tam, -2); if (x.fuerza > 14) carreraDe?.destrozos?.astillar(K.x, K.y, K.z, x.nx, x.nz, K.medio * .8, x.fuerza); }
        else efectos.marcar(x.x + x.nx * .05, x.y + .15 + Math.min(.5, x.fuerza * .012), x.z + x.nz * .05, x.nx, 0, x.nz, Math.min(4, 1.5 + x.fuerza * .09), x.fuerza > 9 ? -1 : 0);
        romper({ ...x, clase: luna ? 'cristal' : 'piedra', piezas: 3, fuerza: x.fuerza * .3 }); for (let n = Math.min(12, x.fuerza * .4) * pocos; n > 0; n--) efectos.bolita(x.x + x.nx * .4 + a() * 1.6, x.y + Math.random() * 1.6, x.z + x.nz * .4 + a() * 1.6, x.nx * (1 + Math.random() * 2.5) + a() * 2, .3 + Math.random() * 1.2, x.nz * (1 + Math.random() * 2.5) + a() * 2, .7 + Math.random() * .7, 1.1 + Math.random() * .7, [.66, .61, .54], { suelo: x.y - .5 }); }
      if (x.tipo === 'flores' && cercaDe(x, 70)) { const c = x.coche, s = Math.sin(c.rumbo), q = Math.cos(c.rumbo), a = () => Math.random() - .5, f = Math.min(1, x.fuerza / 26); for (let n = (calidad === 'baja' ? 2 : 4) + 4 * f * (calidad === 'baja' ? .4 : 1); n > 0; n--) { const l = a() * 2, v = 1 + a() * .5, hoja = n < 2; efectos.petalo(x.x + q * l * .9, x.y + .35 + Math.random() * .3, x.z - s * l * .9, c.vx * .38 * v + q * l * (1.5 + 3 * f) + a(), 1.2 + (1.4 + 2.6 * f) * Math.random(), c.vz * .38 * v - s * l * (1.5 + 3 * f) + a(), .035 + Math.random() * .035, 1.1 + Math.random() * .7, hoja ? HOJAS : x.tono, x.y); } }
      if (x.tipo === 'explota' && cercaDe(x, 190)) reventar(x); if (x.tipo === 'pieza') desprender(x);
      if (x.tipo === 'cae' && cercaDe(x, 110)) tumbado(x);
      if (x.tipo === 'choque' && x.fuerza > 3.5 && (camara.position.x - x.a.x) ** 2 + (camara.position.z - x.a.z) ** 2 < 80 ** 2) { // chispas y trozos de plástico donde se tocan
        const { a: A, b: B } = x, l = A.modelo.semi / (A.modelo.semi + B.modelo.semi), X = A.x + (B.x - A.x) * l, Z = A.z + (B.z - A.z) * l, Y = Math.max(A.y, B.y), vx = (A.vx + B.vx) / 2, vz = (A.vz + B.vz) / 2, az = () => Math.random() - .5, k = calidad === 'baja' ? .5 : 1;
        for (let n = Math.min(20, x.fuerza * 1.6) * k; n > 0; n--) efectos.echarChispa(X + az() * .6, Y + .35 + Math.random() * .4, Z + az() * .6, vx * .8 + az() * 9, 1 + Math.random() * 4, vz * .8 + az() * 9);
        for (let n = Math.min(8, x.fuerza * .55) * k; n > 0; n--) { const g = .05 + Math.random() * .12; efectos.bolita(X + az() * .7, Y + .4 + Math.random() * .4, Z + az() * .7, vx * .7 + az() * 6, 1.5 + Math.random() * 3, vz * .7 + az() * 6, .07 + Math.random() * .09, 1.1, [g, g, g * 1.05], { peso: 9.8, suelo: Y + .04 }); }
      }
      if (x.tipo === 'choque' && (x.a.esJugador || x.b.esJugador)) camaraJuego.golpear(Math.min(.6, x.fuerza * .05));
      if (x.tipo === 'roto') { const c = x.coche, a = () => Math.random() - .5, pocos = calidad === 'baja' ? .5 : 1; if ((camara.position.x - c.x) ** 2 + (camara.position.z - c.z) ** 2 < 150 ** 2) { for (let n = 34 * pocos; n > 0; n--) efectos.echarChispa(c.x + a() * 1.6, c.y + .3 + Math.random() * .8, c.z + a() * 1.6, c.vx * .6 + a() * 12, 2 + Math.random() * 6, c.vz * .6 + a() * 12); for (let n = 8 * pocos; n > 0; n--) efectos.bolita(c.x + a() * 2, c.y + .6, c.z + a() * 2, c.vx * .3 + a() * 6, 1.5 + Math.random() * 2.5, c.vz * .3 + a() * 6, .9, .8, [.16, .15, .17]); } const k = coches.find(o => o.c === c); if (k) prender(0, 0, 0, 5, .9, k); if (c.esJugador) { camaraJuego.golpear(1); pos.u.uGolpe.value = 1; } }
      if (x.tipo === 'aterriza' && x.coche.esJugador) camaraJuego.golpear(Math.min(.5, x.fuerza * .05));
    },
    dibujar(carrera, dt, { presentacion = false, movimiento = true, hueco, guia: trazada = null, foco = null } = {}) {
      carreraDe = carrera; tiempo += dt; uniformes.uTiempo.value = tiempo;
      for (const k of coches) moverCoche(k, movimiento ? carrera.alfa || 0 : 1, movimiento ? dt : 0, movimiento);
      const yo = coches.find(k => k.c === carrera.jugador), p = yo.pos, c = yo.c;
      camara.userData.focoActor = 0; // solo lo establece la cámara de diálogo, nunca la de conducción
      if (api.camaraLibre) api.camaraLibre(camara, p); else if (presentacion) { const k = foco && coches.find(o => o.c === foco) || yo; camaraJuego.presentar(k.pos, dt, hueco, k.m.spec.largo); } else if (dt > 0 || !camaraJuego.y) camaraJuego.seguir(p, c, t, dt);
      moverSueltas(); const capo = !presentacion && camaraJuego.vista === 2 && !yo.c.volteo; camara.layers.disable(CAPA_SOMBRA);
      camara.updateMatrixWorld();
      // Nadie se pone entre la cámara y el coche que se enseña, ni con la cámara dentro
      const quien = presentacion && foco && coches.find(o => o.c === foco) || yo, cx0 = camara.position.x, cz0 = camara.position.z, ex = quien.pos.x - cx0, ez = quien.pos.z - cz0, ee = ex * ex + ez * ez || 1, estorba = (k, q) => { const dx = q.x - cx0, dz = q.z - cz0; if (api.camaraLibre) return hipo(dx, dz) < api.despeja; if (k === quien || k === yo) return false; if (!presentacion) return dx * dx + dz * dz < 2.3 * 2.3; const u = Math.min(.86, Math.max(0, (dx * ex + dz * ez) / ee)); return hipo(dx, dz) < 4.1 || hipo(dx - ex * u, dz - ez * u) < 2.4; };
      sitios.enseñar(presentacion && !api.camaraLibre ? quien.pos : null);
      for (const k of coches) { const q = k.pos; k.m.raiz.visible = !(k.c.fuera && carrera.tiempo - k.c.fuera > 3 && k !== yo) && !estorba(k, q); k.m.detalle(hipo(camara.position.x - q.x, camara.position.y - q.y, camara.position.z - q.z) + (Q.ligero && !(Q.coche && k === yo) && !presentacion && !api.camaraLibre && camaraJuego.vista < 2 ? 24 : 0), !(capo && k === yo) && ve(q.x, q.y + .6, q.z, 3.4), camara.position); }
      bajocoche.actualizar(coches); if (urbe && base) airear(); arcos.actualizar(carrera, dt); sitios.actualizar(carrera, camara, dt);
      const s = Math.sin(p.rumbo), q = Math.cos(p.rumbo);
      uniformes.uCuenta.value = presentacion ? -4 : carrera.reloj;
      uniformes.uFreno.value = presentacion ? 0 : c.mano ? 1 : c.freno;
      // El eje de la carrocería sigue sirviendo para reflejos y pilotos.
      // Solo los haces delanteros giran, con un tope de unos nueve grados.
      const curva = presentacion ? 0 : c.volante * .16 * Math.min(1, c.vel / 9);
      uniformes.uCurvaFaro.value += (curva - uniformes.uCurvaFaro.value) * (1 - Math.exp(-12 * dt));
      uniformes.uFaroPos.value.set(p.x + s * 1.2, p.y + c.modelo.alto * .55 + c.hunde, p.z + q * 1.2);
      uniformes.uFaroDir.value.set(s, p.pend - .035 - c.cabeceo * .42, q).normalize(); if (c.volteo) uniformes.uFaroDir.value.set(0, -.035, 1).normalize().applyQuaternion(yo.m.raiz.quaternion);
      uniformes.uYo.value.set(p.x, p.y, p.z);
      // La zona de sombras se adelanta al coche y se ancla a los téxeles para que no tiemble
      const S = Q.zona, paso = S * 2 / Q.sombra; camara.getWorldDirection(v3); const cx = camara.position.x + v3.x * S * .62, cz = camara.position.z + v3.z * S * .62;
      luzSol.target.position.set(cx, p.y, cz); luzSol.position.copy(luzSol.target.position).addScaledVector(SOL, 95); luzSol.updateMatrixWorld(); luzSol.target.updateMatrixWorld();
      m3.lookAt(luzSol.position, luzSol.target.position, luzSol.up).invert(); v3.copy(luzSol.target.position).applyMatrix4(m3); const ax = Math.round(v3.x / paso) * paso - v3.x, ay = Math.round(v3.y / paso) * paso - v3.y; m3.invert(); v3.set(ax, ay, 0).applyMatrix4(m3); luzSol.position.add(v3); luzSol.target.position.add(v3); luzSol.updateMatrixWorld(); luzSol.target.updateMatrixWorld();
      uniformes.uSombra.value.set(cx, p.y, cz, S * .98);
      const dentro = t.zona[c.i] === 4 || bajoCalle(t.plano, c) ? 1 : 0, tu = uniformes.uTunel, bo = uniformes.uBosque, f = Math.min(1, dt * 4); tu.value += (dentro - tu.value) * f; uniformes.uFaros.value = Math.max(tu.value, A.faros); bo.value += (MONTE[t.zona[c.i]] * (t.ficha.paisaje === 'malpais' ? .15 : 1) - bo.value) * f * .5;
      alumbrarCon(p);
      regar(carrera.destrozos, movimiento ? dt : 0); arder(movimiento ? dt : 0); trastos.actualizar(carrera.destrozos, camara, Q.trastos); postes?.actualizar(carrera.destrozos); sueltas.actualizar(carrera.destrozos, camara.position, presentacion ? null : quien.pos); aparcados?.actualizar(camara, Q.trastos * .68, ve, carrera.destrozos, presentacion && !api.camaraLibre ? quien.pos : null); entorno?.actualizar(tiempo); lluvia.actualizar(tiempo, v3.set(c.vx, 0, c.vz).multiplyScalar(presentacion ? 0 : 1), p, (A.polvo || A.lluvia || 0) * (1 - tu.value), A.polvo || 0); if (urbe) { urbe.actualizar(camara, carrera.destrozos, Q, carrera.coches); urbe.mover(tiempo); } else { entorno?.ciudad.kit.mirar(camara, carrera.destrozos); vegetacion.tumbar(carrera.destrozos, carrera.destrozos?.arrancados); vegetacion.actualizar(camara, Q.cerca); vegetacion.visibles(camara); } efectos.actualizar(dt, [c.vx, c.vy, c.vz]);
      guia.actualizar(c, p, t, api.sinGuia ? null : trazada, carrera.alfa || 0, A.noche ? 1.5 : 1.7, dt);
      const u = pos.u; u.uExp.value += (A.expo * (1 + (A.noche ? .1 : .55) * tu.value) - u.uExp.value) * Math.min(1, dt * 1.6 + (dt ? 0 : 1)); u.uVel.value = Math.min(1, c.vel / 80) * (presentacion ? 0 : 1); if (u.uRafaga) u.uRafaga.value += ((presentacion || api.camaraLibre ? 0 : Math.min(1, Math.max(0, (c.vel - 52) / 26) * .7 + (c.usandoNitro ? .55 : 0))) - u.uRafaga.value) * Math.min(1, dt * 5); u.uNitro.value += ((c.usandoNitro && !presentacion ? 1 : 0) - u.uNitro.value) * Math.min(1, dt * 6); u.uGolpe.value = Math.max(0, u.uGolpe.value - dt * 2.5);
      renderer.info.reset(); cajas.length = 0; for (const k of coches) if (k.m.raiz.visible) { cajas.push(k.caja); k.caja.yo = k === yo && !capo; } else k.caja.antes = null;
      cajas.sort((a, b) => b.yo - a.yo || a.raiz.position.distanceToSquared(camara.position) - b.raiz.position.distanceToSquared(camara.position)); pos.dibujar(escena, camara, tiempo, dt, cajas);
    },
  };
  ponerCalidad(calidad);
  return api;
}
