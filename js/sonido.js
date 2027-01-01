// Sonido: motores por capas de régimen, choques, roturas, goma, viento y eco. Las pistas están en recursos/sonidos.bin (ver scripts/recursos/sonidos.py).
import { bajar } from './recursos.js';
import { hipo } from './hipo.js';
const ac = (v, a, b) => Math.min(b, Math.max(a, v)), al = n => Math.floor(Math.random() * n);
// turbo: cuánto silba
const CARACTER = { siroco: { turbo: 1 }, nacar: { turbo: .25 }, guirre: { turbo: .35 }, perenquen: { turbo: 1 }, malpais: { turbo: 0 }, cernicalo: { turbo: .45 }, tabaiba: { turbo: .9 }, alisio: { turbo: 0 }, jameo: { turbo: .3 }, mencey: { turbo: .4 }, drago: { turbo: .6 }, pardela: { turbo: .2 }, sabina: { turbo: .9 }, cardon: { turbo: .3 }, hubara: { turbo: .15 }, garoe: { turbo: .8 }, timanfaya: { turbo: 1 },
  lapa: { turbo: .7 }, burgao: { turbo: .2 }, majorero: { turbo: 0 }, chinijo: { turbo: .8 }, orchilla: { turbo: 1 }, falua: { turbo: 0 }, verode: { turbo: .1 }, tarajal: { turbo: 1 }, bimbache: { turbo: .1 }, tenique: { turbo: .6 }, guayota: { turbo: 1 }, chacara: { turbo: 1 }, faycan: { turbo: .5 }, echeyde: { turbo: 1 }, magec: { turbo: .9 }, atlante: { turbo: 0 }, achaman: { turbo: .1 }, tindaya: { turbo: .1 }, sirinoque: { turbo: .6 }, tajogaite: { turbo: 0 }, bencomo: { turbo: .2 }, tibicena: { turbo: 1 } };
/** El Drago comparte motor, y voz, con otro de la casa */
const PRESTADA = { siroco: 'perenquen', nacar: 'alisio', drago: 'guirre', pardela: 'jameo', sabina: 'tabaiba', cardon: 'malpais', hubara: 'mencey', garoe: 'guirre', timanfaya: 'alisio',
  lapa: 'cernicalo', burgao: 'cernicalo', majorero: 'malpais', chinijo: 'jameo', orchilla: 'perenquen', falua: 'mencey', verode: 'jameo', tarajal: 'tabaiba', bimbache: 'malpais', tenique: 'tabaiba', guayota: 'perenquen', chacara: 'tabaiba', faycan: 'malpais', echeyde: 'perenquen', magec: 'alisio', atlante: 'mencey', achaman: 'guirre', tindaya: 'guirre', sirinoque: 'alisio', tajogaite: 'alisio', bencomo: 'mencey', tibicena: 'guirre' }, TIMBRE = { siroco: 1.11, nacar: .935, pardela: 1.07, sabina: .92, cardon: 1.10, hubara: .90, garoe: 1.10, timanfaya: .86,
  lapa: 1.22, burgao: 1.1, majorero: .92, chinijo: 1.24, orchilla: .94, falua: 1.12, verode: 1.03, tarajal: 1.1, bimbache: .86, tenique: .86, guayota: .9, chacara: 1.03, faycan: 1.16, echeyde: 1.06, magec: 1.12, atlante: .94, achaman: .92, tindaya: 1.06, sirinoque: .92, tajogaite: 1.06, bencomo: 1.02, tibicena: .84 }; // el mismo motor grabado, más agudo o más grave
export const VOZ = id => PRESTADA[id] || id;
export const VARIANTES = { roce: 3, golpe: 3, choque: 3, madera: 3, metal: 3, goma: 2, tela: 2, paja: 2, piedra: 3, fruta: 2, cristal: 2, petardo: 4, valvula: 2 };

/** Cuánto suena cada capa de régimen: solo dos a la vez, y la suma de energías no cambia */
export function mezclaRegimen(rpm, puntos) {
  const o = puntos.map(() => 0), x = ac(rpm, puntos[0], puntos[puntos.length - 1]); let k = 0; while (k < puntos.length - 2 && x > puntos[k + 1]) k++;
  const f = Math.log(x / puntos[k]) / Math.log(puntos[k + 1] / puntos[k]); o[k] = Math.cos(f * Math.PI / 2); o[k + 1] = Math.sin(f * Math.PI / 2); return o;
}
/** Qué se oye en un choque según su fuerza, de 0 a 1 */
export const claseGolpe = f => f < .22 ? 'roce' : f < .62 ? 'golpe' : 'choque';

const FONDO = .74; // volumen del motor frente a los golpes
const ruido = (ctx, s = 2) => { const b = ctx.createBuffer(1, ctx.sampleRate * s, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };

export function crearSonido() {
  let ctx = null, N = null, volumen = 1, mudo = false, datos = null, espera = null, ultimoGolpe = [0, 0]; const hechas = new Map(), previa = {};
  // Se descarga una vez, al abrir el juego, y cada pista se prepara cuando hace falta
  const cargar = () => espera ||= Promise.all([bajar('sonidos.json').then(r => r.json()), bajar('sonidos.bin').then(r => r.arrayBuffer())])
    .then(([j, b]) => { datos = { rpm: j.rpm, pistas: j.pistas, q: new Int16Array(b) }; }).catch(() => { espera = null; });
  function pista(n) {
    let b = hechas.get(n); if (b) return b; const P = datos?.pistas[n]; if (!P) return null; b = ctx.createBuffer(1, P[1], P[2]); const d = b.getChannelData(0), q = datos.q, a = P[0]; for (let i = 0; i < P[1]; i++) d[i] = q[a + i] / 32768; hechas.set(n, b); return b;
  }
  // Cada orden al audio cuesta, aunque no cambie nada: solo se da si el valor es otro
  const ir = (p, v, k = .05) => { const a = p.puesto; if (a !== undefined && Math.abs(v - a) <= Math.abs(a) * .003) return; p.puesto = v; p.setTargetAtTime(v, ctx.currentTime, k); };
  // Lo que no se oye se desenchufa: en silencio, un bucle o un filtro gastan lo mismo que sonando
  const sube = (q, v, k) => { if (v > .001) { q.calla = 0; if (!q.viva) { q.viva = true; q.fin.connect(q.a); } } else if (q.viva && ++q.calla > 45) { q.viva = false; q.fin.disconnect(q.a); } ir(q.g.gain, v, k); };
  const nodo = (tipo, f, q = .7, g = 0) => { const n = ctx.createBiquadFilter(); n.type = tipo; n.frequency.value = f; n.Q.value = q; n.gain.value = g; return n; };
  const ganancia = v => { const g = ctx.createGain(); g.gain.value = v; return g; };

  function montar(coches, jugador) {
    N?.fuentes.forEach(f => { try { f.stop(); } catch { /* ya parada */ } }); N?.salida.disconnect(); if (!datos) { N = null; return; }
    const fuentes = [], salida = ganancia(0), comp = ctx.createDynamicsCompressor(), eco = ctx.createConvolver(), gEco = ganancia(0), seco = ganancia(1), motores = ganancia(FONDO), efectos = ganancia(1.9), t0 = ctx.currentTime + .06;
    comp.threshold.value = -9; comp.knee.value = 8; comp.ratio.value = 7; comp.attack.value = .007; comp.release.value = .16;
    const L = Math.round(ctx.sampleRate * 1.3), im = ctx.createBuffer(2, L, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = im.getChannelData(c); let m = 0; for (let i = 0; i < L; i++) { m += (Math.random() * 2 - 1 - m) * .45; d[i] = m * (1 - i / L) ** 2.8; } }
    eco.buffer = im; motores.connect(seco); efectos.connect(seco); seco.connect(comp); eco.connect(gEco); gEco.connect(comp);
    // Entre edificios basta un rebote suelto; el eco de verdad, que cuesta más que todos los motores juntos, solo se enchufa en los túneles
    const calle = ctx.createDelay(.3), apaga = nodo('lowpass', 1700, .5), vuelve = ganancia(.32), gCalle = ganancia(0); calle.delayTime.value = .105; gCalle.connect(calle); calle.connect(apaga); apaga.connect(vuelve); vuelve.connect(calle); apaga.connect(comp); comp.connect(salida); salida.connect(ctx.destination);
    const bucle = (b, sale) => { const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.connect(sale); s.start(t0); fuentes.push(s); return s; };
    const R = ruido(ctx), capa = (tipo, f, q) => { const fi = nodo(tipo, f, q), g = ganancia(0); bucle(R, fi); fi.connect(g); return { fi, g, fin: g, a: seco }; }, vuelta = n => { const g = ganancia(0); return { s: bucle(pista(n), g), g, fin: g, a: seco }; };

    // Mi motor: cuatro regímenes, con gas y sin gas. Arrancan a la vez y giran a la par, así que las capas no se estorban
    const id = VOZ(jugador.modelo.id), tono = nodo('lowpass', 2000, .6), brillo = nodo('highshelf', 1100, .7, 5), pecho = nodo('peaking', 340, .8, 2.5), gM = ganancia(0), capas = [];
    for (const [k, rpm] of datos.rpm.entries()) for (const gas of [1, 0]) { const g = ganancia(0); capas.push({ s: bucle(pista(`${id}_${rpm}_${gas ? 'si' : 'no'}`), g), g, rpm, k, gas }); g.connect(tono); }
    tono.connect(pecho); pecho.connect(brillo); brillo.connect(gM); gM.connect(motores);
    const silbo = ctx.createOscillator(), gS = ganancia(0); silbo.type = 'sine'; silbo.frequency.value = 2000; silbo.connect(gS); silbo.start(t0); fuentes.push(silbo);
    // Los demás llevan una sola capa: se oyen de lejos y mezclados
    const otros = coches.filter(c => c !== jugador).map(c => { const fi = nodo('lowpass', 900, .6), g = ganancia(0), pan = ctx.createStereoPanner(), s = bucle(pista(`${VOZ(c.modelo.id)}_4400_si`), fi); fi.connect(g); g.connect(pan); return { c, s, fi, g, pan, fin: pan, a: motores }; });
    N = { fuentes, salida, seco, motores, efectos, tunel: { g: gEco, fin: seco, a: eco }, rebote: { g: gCalle, fin: seco, a: gCalle }, jugador, capas, tono, brillo, gM, silbo, soplo: { g: gS, fin: gS, a: motores }, otros, goma: vuelta('chirrido0'), goma2: vuelta('chirrido1'), muro: vuelta('muro'), grava: vuelta('grava'), viento: capa('lowpass', 420, .4), rodadura: capa('lowpass', 170, .6), agua: capa('highpass', 2400, .5), nitro: capa('bandpass', 2400, .6), chorro: capa('lowpass', 210, .8) };
    Object.assign(previa, { marcha: jugador.marcha, gas: 0, turbo: 0, nitro: false, petardea: 0 });
  }

  /** Suena una pista suelta. v: volumen; r: velocidad; lado: -1 izquierda, 1 derecha */
  function suena(n, v = 1, { r = 1, lado = 0, tarda = 0, a = 'efectos' } = {}) {
    if (!ctx || !N || mudo || v < .01) return; const b = pista(VARIANTES[n] ? n + al(VARIANTES[n]) : n); if (!b) return;
    const s = ctx.createBufferSource(), g = ganancia(v); s.buffer = b; s.playbackRate.value = r * (.94 + Math.random() * .12); s.connect(g); if (lado) { const p = ctx.createStereoPanner(); p.pan.value = ac(lado, -.85, .85); g.connect(p); p.connect(N[a]); } else g.connect(N[a]); s.start(ctx.currentTime + tarda);
  }
  // El motor se aparta un instante para que el golpe pegue
  const apartar = (k, d) => { const g = N.motores.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(FONDO * (1 - k), t, .008); g.setTargetAtTime(FONDO, t + d, .20); };
  function golpe(f, { lado = 0, lejos = 0 } = {}) {
    if (!ctx || !N) return; const a = ac(f, 0, 1.2), t = ctx.currentTime; if (t - ultimoGolpe[0] < .11 && a < ultimoGolpe[1] * 1.5 || a < .05) return; ultimoGolpe = [t, a];
    const v = 1 / (1 + lejos * .09), clase = claseGolpe(a); suena(clase, ({ roce: .35 + a * 1.6, golpe: .55 + a * .7, choque: .85 + a * .25 })[clase] * v, { lado: lado * .55, r: 1.06 - a * .12 }); if (a > .3 && v > .6) apartar(Math.min(.72, .25 + a * .5), .08 + a * .22);
  }
  const romper = (clase, f) => { suena(VARIANTES[clase] ? clase : 'madera', .35 + ac(f, 0, 1) * .75, { r: 1.08 - f * .16 }); };
  const derrumbe = f => { suena('derrumbe', 1.1 * f); if (N && ctx && f > .4) apartar(.4 * f, 1.1); };
  const aterrizar = f => suena('aterriza', .3 + ac(f, 0, 1) * .8);
  const arrancar = () => suena('arranque', .5, { a: 'motores' });
  /** Cuatro notas hacia arriba y un acorde: solo para las victorias que se celebran */
  const fanfarria = () => [[523, 0, .16], [659, .13, .16], [784, .26, .16], [1047, .40, .9], [784, .40, .9], [659, .40, .9]].forEach(([f, t, d]) => setTimeout(() => pitido(f, d, .2), t * 1000));
  function pitido(f, d, v = .22) {
    if (!ctx || !N) return; const t = ctx.currentTime;
    for (const [k, a] of [[1, 1], [2, .35], [3, .12]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + d / k); o.connect(g); g.connect(N.efectos); o.start(t); o.stop(t + d + .02); }
  }

  function motorPropio(c) {
    const P = previa, dt = Math.min(.1, ctx.currentTime - (P.t || 0)); P.t = ctx.currentTime; const K = CARACTER[c.modelo.id] || CARACTER.guirre, rpm = Math.max(850, c.rpm) * (c.vel < .5 && c.gas > .6 ? 1 + .045 * Math.sin(P.t * 9) * Math.sin(P.t * 3.1) : 1), regimen = rpm / 8200;
    const gas = c.corte > 0 ? 0 : ac(c.gas * (1 - c.freno), 0, 1); P.gas += (gas - P.gas) * (1 - Math.exp(-dt * (gas > P.gas ? 16 : 9)));
    const w = mezclaRegimen(rpm, datos.rpm), si = Math.sin(P.gas * Math.PI / 2), no = Math.cos(P.gas * Math.PI / 2);
    for (const q of N.capas) { ir(q.s.playbackRate, rpm / q.rpm * (TIMBRE[c.modelo.id] || 1), .018); ir(q.g.gain, w[q.k] * (q.gas ? si : no * .8), .025); }
    ir(N.tono.frequency, 1100 + regimen * 2600 + P.gas * 4200, .04); ir(N.gM.gain, (.40 + .34 * P.gas + .22 * regimen) * (c.corte > 0 ? .6 : 1), .03);
    // El turbo coge fuerza con el gas y suelta la presión al levantar
    const sopla = P.gas * ac((rpm - 2200) / 3600, 0, 1); P.turbo += (sopla - P.turbo) * (1 - Math.exp(-dt * (sopla > P.turbo ? 2.6 : 5))); ir(N.silbo.frequency, 1500 + P.turbo * 5200 + rpm * .12, .05); sube(N.soplo, K.turbo * P.turbo ** 2 * .022, .05);
    const levanta = gas < .15 && P.antes > .7; if (levanta && P.turbo > .45 && K.turbo) suena('valvula', K.turbo * P.turbo * .42, { a: 'motores' });
    // Petardeos al soltar el gas muy arriba, y un golpe seco en cada cambio
    if (levanta && regimen > .68) P.petardea = .1 + Math.random() * .5; if (P.petardea > 0 && gas < .2) { P.petardea -= dt; if (Math.random() < dt * 9) suena('petardo', .20 + Math.random() * .22, { a: 'motores', lado: Math.random() * .4 - .2 }); } else P.petardea = 0;
    if (c.marcha !== P.marcha) { if (c.vel > 4) { suena('cambio', .30, { a: 'motores' }); if (c.marcha > P.marcha && regimen > .6 && Math.random() < .55) suena('petardo', .30, { a: 'motores', tarda: .05 }); } P.marcha = c.marcha; } P.antes = gas;
    if (c.usandoNitro && !P.nitro) suena('valvula', .5, { r: .7, a: 'motores' }); P.nitro = c.usandoNitro;
  }

  return {
    cargar,
    // Los navegadores solo dejan arrancar el audio tras un gesto
    despertar() { try { const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return; ctx ||= new A({ latencyHint: 'balanced' }); if (ctx.state === 'suspended') ctx.resume(); cargar(); } catch { ctx = null; } },
    async iniciar(coches, jugador) {
      try { if (!ctx) return; const tope = ms => new Promise(r => setTimeout(r, ms)); if (ctx.state === 'suspended') await Promise.race([ctx.resume(), tope(400)]); if (!datos) await Promise.race([cargar(), tope(2500)]); montar(coches, jugador); if (!datos) { const mios = coches; cargar().then(() => { if (datos && !N && ctx) montar(mios, jugador); }); } } catch { ctx = null; }
    },
    // El reloj de audio se para cuando el juego se esconde
    dormir(si) { if (!ctx) return; if (si) ctx.suspend(); else ctx.resume(); },
    get ctx() { return ctx; }, get listo() { return !!N; }, get mudo() { return mudo; }, alternar() { mudo = !mudo; return mudo; }, set volumen(v) { volumen = v; }, golpe, pitido, fanfarria, romper, derrumbe, aterrizar, arrancar, suena,
    actualizar(activo, zona, camara) {
      if (!ctx || !N) return;
      const c = N.jugador, v = Math.min(1, c.vel / 75);
      ir(N.salida.gain, mudo || !activo ? 0 : .80 * volumen, .08); if (!activo) return; motorPropio(c);
      const cy = Math.cos(camara.rumbo), sy = Math.sin(camara.rumbo);
      for (const o of N.otros) {
        const dx = o.c.x - c.x, dz = o.c.z - c.z, d = hipo(dx, dz), acerca = ((o.c.vx - c.vx) * dx + (o.c.vz - c.vz) * dz) / (d + 1);
        ir(o.s.playbackRate, Math.max(.2, o.c.rpm / 4400 * (TIMBRE[o.c.modelo.id] || 1) * (1 - ac(acerca / 340, -.12, .12))), .04); ir(o.fi.frequency, 420 + 4200 / (1 + d * .06), .06); sube(o, d > 90 || o.c.fuera ? 0 : .42 / (1 + d * .13), .06); if (!o.viva) continue; ir(o.pan.pan, ac((-dx * cy + dz * sy) / (d + 4), -.9, .9), .06);
      }
      const seca = 1 - c.agua * .7, des = c.enSuelo ? Math.min(1, Math.max(0, (Math.abs(c.vL) - 1.8) / 8) + c.patina * 1.4) : 0, tierra = c.via?.tierra ? 1 : 0, chirria = des * seca * (1 - tierra);
      sube(N.goma, chirria * .55, .05); ir(N.goma.s.playbackRate, .86 + v * .30 + des * .10, .08); sube(N.goma2, chirria * chirria * .42, .05); ir(N.goma2.s.playbackRate, .90 + v * .22, .08);
      sube(N.grava, tierra && c.enSuelo ? .10 + v * .9 : 0, .06); ir(N.grava.s.playbackRate, .7 + v * .9, .08); sube(N.muro, c.roce > .3 && c.vel > 4 ? .25 + Math.min(.45, v) : 0, .03); ir(N.muro.s.playbackRate, .75 + v * .6, .05);
      sube(N.viento, v * v * .34, .1); ir(N.viento.fi.frequency, 300 + v * 1300, .1); sube(N.rodadura, c.enSuelo ? v * .30 : 0, .05); ir(N.rodadura.fi.frequency, 150 + v * 170, .08); sube(N.agua, c.enSuelo ? c.agua * v * .16 : 0, .07);
      sube(N.nitro, c.usandoNitro ? .15 : 0, .07); sube(N.chorro, c.usandoNitro ? .55 : 0, .09); sube(N.tunel, zona === 'tunel' ? .55 : 0, .25); sube(N.rebote, zona === 'ciudad' ? .10 : 0, .25);
    },
  };
}
