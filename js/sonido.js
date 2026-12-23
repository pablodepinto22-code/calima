// Sonido sintetizado: nada se descarga. Motores por ciclos, goma, viento, nitro, golpes y eco del túnel.
const CARACTER = {
  guirre: { cil: 6, base: 1.0, dureza: .55, cuerpo: 210 }, perenquen: { cil: 4, base: 1.12, dureza: .8, cuerpo: 290 }, malpais: { cil: 8, base: .82, dureza: .42, cuerpo: 140 },
  cernicalo: { cil: 4, base: 1.22, dureza: .9, cuerpo: 330 }, tabaiba: { cil: 5, base: .92, dureza: .6, cuerpo: 175 }, alisio: { cil: 6, base: 1.24, dureza: .7, cuerpo: 260 }, jameo: { cil: 6, base: 1.08, dureza: .5, cuerpo: 235 }, mencey: { cil: 8, base: .95, dureza: .35, cuerpo: 165 },
};
const RPM_BUCLE = 3000;

function bucleMotor(ctx, id) {
  const K = CARACTER[id], ciclos = 8, seg = ciclos * 120 / RPM_BUCLE, n = Math.round(seg * ctx.sampleRate), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  const pulsos = ciclos * K.cil, paso = n / pulsos, cola = Math.round(paso * 5);
  for (let p = 0; p < pulsos; p++) {
    // Cada explosión es un golpe seco con dos resonancias; la irregularidad entre cilindros da el carácter
    const c = p % K.cil, desfase = K.cil === 8 ? [0, .11, -.05, .09, 0, -.10, .06, -.04][c] : Math.sin(c * 2.4) * .035, fuerza = 1 + Math.sin(c * 1.9 + 1) * .22, i0 = Math.round((p + desfase) * paso);
    for (let k = 0; k < cola; k++) {
      const t = k / ctx.sampleRate, e = Math.exp(-t * 170), v = (Math.sin(6.283 * K.cuerpo * t) * .9 + Math.sin(6.283 * K.cuerpo * 2.7 * t + 1) * .45 * K.dureza + (Math.random() * 2 - 1) * .22 * Math.exp(-t * 520)) * e * Math.min(1, k / 12);
      d[((i0 + k) % n + n) % n] += v * fuerza;
    }
  }
  let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(d[i]));
  for (let i = 0; i < n; i++) d[i] = Math.tanh(d[i] / m * 1.8) * .7;
  return b;
}
const ruido = (ctx, s = 2) => { const b = ctx.createBuffer(1, ctx.sampleRate * s, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };

export function crearSonido() {
  let ctx = null, N = null, volumen = 1, mudo = false, bucles = {};
  function montar(coches, jugador) {
    N?.fuentes.forEach(f => { try { f.stop(); } catch { /* ya parada */ } }); N?.salida.disconnect();
    const salida = ctx.createGain(), comp = ctx.createDynamicsCompressor(), eco = ctx.createConvolver(), gEco = ctx.createGain(), seco = ctx.createGain(), fuentes = [];
    comp.threshold.value = -16; comp.ratio.value = 5; salida.gain.value = 0;
    const L = Math.round(ctx.sampleRate * 1.5), im = ctx.createBuffer(2, L, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = im.getChannelData(c); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / L) ** 2.6; }
    eco.buffer = im; gEco.gain.value = 0;
    seco.connect(comp); seco.connect(eco); eco.connect(gEco); gEco.connect(comp); comp.connect(salida); salida.connect(ctx.destination);
    const R = ruido(ctx);
    const capa = (tipo, f, q) => { const s = ctx.createBufferSource(), fi = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = R; s.loop = true; fi.type = tipo; fi.frequency.value = f; fi.Q.value = q; g.gain.value = 0; s.connect(fi); fi.connect(g); g.connect(seco); s.start(0, Math.random()); fuentes.push(s); return { s, fi, g }; };
    const motor = c => {
      const id = c.modelo.id, s = ctx.createBufferSource(), fi = ctx.createBiquadFilter(), g = ctx.createGain(), pan = ctx.createStereoPanner();
      s.buffer = bucles[id] ||= bucleMotor(ctx, id); s.loop = true; fi.type = 'lowpass'; fi.frequency.value = 900; fi.Q.value = .8; g.gain.value = 0; s.connect(fi); fi.connect(g); g.connect(pan); pan.connect(seco); s.start(0, Math.random() * .1); fuentes.push(s);
      return { c, s, fi, g, pan, base: CARACTER[id].base };
    };
    N = { salida, seco, gEco, fuentes, jugador, propio: motor(jugador), otros: coches.filter(c => c !== jugador).map(motor), goma: capa('bandpass', 1050, 5), goma2: capa('bandpass', 1720, 8), viento: capa('lowpass', 420, .4), rodadura: capa('lowpass', 170, .6), nitro: capa('bandpass', 2600, .7), roce: capa('bandpass', 3100, 1.4) };
  }
  const ir = (p, v, k = .05) => p.setTargetAtTime(v, ctx.currentTime, k);
  function golpe(f, grave = 90) {
    if (!ctx || !N) return;
    const t = ctx.currentTime, g = ctx.createGain(), s = ctx.createBufferSource(), fi = ctx.createBiquadFilter(), o = ctx.createOscillator(), go = ctx.createGain(), a = Math.min(1, f);
    s.buffer = ruido(ctx, .3); fi.type = 'lowpass'; fi.frequency.setValueAtTime(3200 * a + 500, t); fi.frequency.exponentialRampToValueAtTime(180, t + .22);
    g.gain.setValueAtTime(.8 * a, t); g.gain.exponentialRampToValueAtTime(.001, t + .28); s.connect(fi); fi.connect(g); g.connect(N.seco); s.start(t); s.stop(t + .3);
    o.frequency.setValueAtTime(grave, t); o.frequency.exponentialRampToValueAtTime(34, t + .2); go.gain.setValueAtTime(.9 * a, t); go.gain.exponentialRampToValueAtTime(.001, t + .25); o.connect(go); go.connect(N.seco); o.start(t); o.stop(t + .26);
  }
  // Rotura: un crujido de ruido filtrado y, si el material suena, unos parciales que se apagan
  const TIMBRE = { madera: { f: 1150, q: 1.6, n: 4, d: .07, p: [310, 470], dp: .06, vp: .3 }, metal: { f: 3400, q: 2.2, n: 2, d: .09, p: [623, 1187, 1910, 2843], dp: .38, vp: .15 }, goma: { f: 380, q: .8, n: 1, d: .10, p: [140], dp: .09, vp: .5 }, tela: { f: 900, q: .5, n: 2, d: .12, p: [], dp: 0, vp: 0 }, paja: { f: 1700, q: .4, n: 3, d: .12, p: [], dp: 0, vp: 0 }, piedra: { f: 620, q: 1.2, n: 3, d: .08, p: [96, 171], dp: .10, vp: .5 }, fruta: { f: 520, q: .7, n: 2, d: .07, p: [], dp: 0, vp: 0 } };
  function romper(clase, f) {
    if (!ctx || !N) return; const T = TIMBRE[clase] || TIMBRE.madera, t0 = ctx.currentTime;
    for (let k = 0; k < T.n; k++) { const t = t0 + k * (.018 + Math.random() * .045), s = ctx.createBufferSource(), fi = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = ruido(ctx, .3); fi.type = 'bandpass'; fi.Q.value = T.q; fi.frequency.value = T.f * (.75 + Math.random() * .6); g.gain.setValueAtTime(1.5 * f / (1 + k * .5), t); g.gain.exponentialRampToValueAtTime(.001, t + T.d + .05); s.connect(fi); fi.connect(g); g.connect(N.seco); s.start(t, Math.random() * .1); s.stop(t + T.d + .06); }
    for (const p of T.p) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(p * (.92 + Math.random() * .16), t0); g.gain.setValueAtTime(T.vp * f, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + T.dp); o.connect(g); g.connect(N.seco); o.start(t0); o.stop(t0 + T.dp + .02); }
  }
  function derrumbe(f) {
    if (!ctx || !N) return; const t = ctx.currentTime, s = ctx.createBufferSource(), fi = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = ruido(ctx); s.loop = true; fi.type = 'lowpass'; fi.frequency.setValueAtTime(900, t); fi.frequency.exponentialRampToValueAtTime(90, t + 1.9);
    g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(1.2 * f, t + .25); g.gain.exponentialRampToValueAtTime(.001, t + 2.1); s.connect(fi); fi.connect(g); g.connect(N.seco); s.start(t); s.stop(t + 2.2); for (let k = 0; k < 6; k++) setTimeout(() => romper(k % 2 ? 'metal' : 'madera', f * (.4 + Math.random() * .5)), 80 + k * 190 + Math.random() * 90);
  }
  function pitido(f, d, v = .22) {
    if (!ctx || !N) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(N.seco); o.start(t); o.stop(t + d + .02);
  }
  return {
    // Los navegadores solo dejan arrancar el audio tras un gesto
    despertar() { try { const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return; ctx ||= new A(); if (ctx.state === 'suspended') ctx.resume(); } catch { ctx = null; } },
    async iniciar(coches, jugador) {
      try { if (!ctx) return; if (ctx.state === 'suspended') await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 400))]); montar(coches, jugador); } catch { ctx = null; }
    },
    get mudo() { return mudo; }, alternar() { mudo = !mudo; return mudo; }, set volumen(v) { volumen = v; }, golpe, pitido, romper, derrumbe,
    actualizar(activo, zona, camara) {
      if (!ctx || !N) return;
      const c = N.jugador, v = Math.min(1, c.vel / 75);
      ir(N.salida.gain, mudo || !activo ? 0 : .85 * volumen, .08); if (!activo) return;
      const p = N.propio, carga = Math.max(c.gas, .12);
      ir(p.s.playbackRate, Math.max(.28, c.rpm / RPM_BUCLE * p.base * .5), .025); ir(p.fi.frequency, 420 + c.rpm * .28 + carga * 2600, .04); ir(p.g.gain, (.24 + .30 * carga) * (c.corte > 0 ? .55 : 1), .03);
      const cy = Math.cos(camara.rumbo), sy = Math.sin(camara.rumbo);
      for (const o of N.otros) {
        const dx = o.c.x - c.x, dz = o.c.z - c.z, d = Math.hypot(dx, dz), acerca = ((o.c.vx - c.vx) * dx + (o.c.vz - c.vz) * dz) / (d + 1);
        ir(o.s.playbackRate, Math.max(.28, o.c.rpm / RPM_BUCLE * o.base * .5 * (1 - Math.max(-.12, Math.min(.12, acerca / 340)))), .04); ir(o.fi.frequency, 300 + 3000 / (1 + d * .06), .06); ir(o.g.gain, d > 90 ? 0 : .30 / (1 + d * .13), .06); ir(o.pan.pan, Math.max(-.9, Math.min(.9, (-dx * cy + dz * sy) / (d + 4))), .06);
      }
      const des = c.enSuelo ? Math.min(1, Math.max(0, (Math.abs(c.vL) - 1.8) / 8) + c.patina * 1.4) * (1 - c.agua * .58) : 0;
      ir(N.rodadura.fi.frequency, 170 + (c.via?.tierra ? 330 : 0) + c.agua * v * 1200, .08);
      ir(N.goma.g.gain, des * .30, .05); ir(N.goma.fi.frequency, 860 + v * 420 + Math.abs(c.vL) * 9, .08); ir(N.goma2.g.gain, des * des * .20, .05);
      ir(N.viento.g.gain, v * v * .30, .1); ir(N.viento.fi.frequency, 300 + v * 1100, .1); ir(N.rodadura.g.gain, c.enSuelo ? v * .34 : 0, .05);
      ir(N.nitro.g.gain, c.usandoNitro ? .20 : 0, .07); ir(N.roce.g.gain, c.roce > .3 && c.vel > 5 ? .20 : 0, .03); ir(N.gEco.gain, zona === 'tunel' ? .55 : zona === 'ciudad' ? .07 : .03, .25);
    },
  };
}
