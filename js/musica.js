// Música en directo: un secuenciador toca los temas con unos pocos instrumentos y sube o baja de intensidad según la carrera.
import { bajar } from './recursos.js';
import { preparar, temaDe, TEMAS } from './temas.js';

export const VOLUMENES = { no: { nombre: 'No', v: 0 }, baja: { nombre: 'Baja', v: .42 }, normal: { nombre: 'Normal', v: .8 }, alta: { nombre: 'Alta', v: 1.2 } };
// Cuánto suena cada cosa, por qué canal va y desde qué intensidad entra (0 a 3)
const MEZCLA = { bombo: [.48, 0, 1], tambor: [.24, .1, 2], caja: [.48, 0, 2], palma: [.38, .06, 2], charles: [.20, .22, 1], abierto: [.24, .22, 2], maraca: [.14, -.3, 1], chacara: [.24, -.28, 2], tom: [.26, .2, 3], platillo: [.34, -.1, 2] };
const SONES = { bajo: .34, rudo: .36, muda: .32, guitarra: .26, metal: .36, timple: .24, punteo: .28, guia: .22, coro: .13, manto: .13 };
const FUERZA = { x: 1, o: .5 };

/** El motor, sin saber nada del juego: necesita un contexto de audio y los instrumentos. Sirve también para grabar un tema sin altavoz */
export function crearOrquesta(ctx, datos, destino) {
  const hechas = new Map(), notas = {}; for (const [k, P] of Object.entries(datos.pistas)) if (P.nota) (notas[k.replace(/\d+$/, '')] ||= []).push([P.nota, k]);
  const buf = k => { let b = hechas.get(k); if (!b) { const P = datos.pistas[k]; b = ctx.createBuffer(1, P.n, datos.f); const d = b.getChannelData(0); for (let i = 0; i < P.n; i++) d[i] = datos.q[P.a + i] / 32768; hechas.set(k, b); } return b; };
  const G = v => { const g = ctx.createGain(); g.gain.value = v; return g; }, filtro = ctx.createBiquadFilter(), comp = ctx.createDynamicsCompressor(), salida = G(1); filtro.type = 'lowpass'; filtro.frequency.value = 12500; filtro.Q.value = .5; comp.threshold.value = -10; comp.knee.value = 10; comp.ratio.value = 4; comp.attack.value = .005; comp.release.value = .14; filtro.connect(comp); comp.connect(salida); salida.connect(destino);
  let S = null; const viejas = [];

  function abrir(id, cuando, nivel) {
    const T = preparar(TEMAS[id]), sala = G(.72), bombea = G(1), eco = ctx.createDelay(1), vuelve = G(.26), aEco = G(.20), paso = 60 / T.bpm / 4; eco.delayTime.value = paso * 3; aEco.connect(eco); eco.connect(vuelve); vuelve.connect(eco); eco.connect(sala); bombea.connect(sala); sala.connect(filtro);
    return { id, T, sala, bombea, aEco, paso, t: cuando, n: 0, compas: 0, sec: 0, nivel, pide: nivel, vivas: new Set() };
  }
  function suena(s, k, t, v, { r = 1, pan = 0, dura = 0, sube = .004, suelta = .05, a = s.sala, eco = false } = {}) {
    const f = ctx.createBufferSource(), g = G(0), P = datos.pistas[k]; f.buffer = buf(k); f.playbackRate.value = r; if (P.bucle) f.loop = true;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + sube); let fin = t + P.n / datos.f / r; if (dura) { fin = Math.min(P.bucle ? Infinity : fin, t + dura + suelta); if (fin > t + dura) { g.gain.setValueAtTime(v, Math.max(t + sube, t + dura)); g.gain.linearRampToValueAtTime(0, fin); } }
    f.connect(g); let u = g; if (pan) { u = ctx.createStereoPanner(); u.pan.value = pan; g.connect(u); } u.connect(a); if (eco) u.connect(s.aEco); f.start(t); f.stop(fin + .02); s.vivas.add(f); f.onended = () => { s.vivas.delete(f); u.disconnect(); };
  }
  const son = (s, clase, midi, t, v, op) => { const L = notas[clase]; let m = L[0]; for (const q of L) if (Math.abs(q[0] - midi) < Math.abs(m[0] - midi)) m = q; suena(s, m[1], t, v * SONES[clase], { ...op, r: 2 ** ((midi - m[0]) / 12) }); };
  function tocar(s) {
    const { T, paso } = s, p = s.n % 16; if (!p) s.nivel += Math.sign(s.pide - s.nivel) * (s.pide > s.nivel ? Math.min(2, s.pide - s.nivel) : 1); // la intensidad cambia al empezar un compás
    const N = s.nivel, nombre = T.forma[s.sec], A = T.acordes[nombre], ac = A[s.compas], t = s.t + (p % 2 ? (T.aire || 0) * paso : 0), base = T.tono + ac.raiz, ultimo = s.compas === A.length - 1, remate = N >= 2 && ultimo && p >= 12, k16 = 1 + (p % 4 ? -.12 : 0);
    if (!p && !s.compas && N >= 2) suena(s, 'platillo', t, MEZCLA.platillo[0], { pan: MEZCLA.platillo[1] });
    for (const [q, pat] of Object.entries(T.ritmo)) { const c = pat[p], M = MEZCLA[q]; if (c === '.' || N < M[2] || (remate && q !== 'bombo')) continue; suena(s, q, t, M[0] * FUERZA[c] * k16, { pan: M[1] }); if (q === 'bombo' && T.bombea && c === 'x') { const g = s.bombea.gain; g.setValueAtTime(1 - T.bombea, t); g.linearRampToValueAtTime(1, t + paso * 3.4); } }
    if (remate) suena(s, p === 15 || p === 12 ? 'caja' : 'tom', t, .30 + (p - 12) * .06);
    // Acorde: se mantiene el compás entero y se reparte entre las octavas centrales
    if (!p) ac.notas.slice(0, 4).forEach((n, i) => { let m = base + n; while (m < 48) m += 12; while (m > 65) m -= 12; son(s, T.arm, m, t, N ? .95 : 1.25, { dura: paso * 15.2, sube: .12, suelta: .32, pan: (i - 1) * .35, a: s.bombea }); });
    const largo = (pat, i) => { let d = 1; while (i + d < 16 && pat[i + d] === '-') d++; return d; }, cuerda = c => ({ 0: 0, 7: 7, 8: 12 })[c];
    if (T.bajo && N >= 1) { const [c, pat, o = 0] = T.bajo, q = cuerda(pat[p]); if (q !== undefined) { let m = base + q + o; while (m > 46) m -= 12; while (m < 28) m += 12; son(s, c, m, t, k16, { dura: paso * Math.max(1.5, largo(pat, p) * .95), suelta: .03, a: s.bombea }); } }
    if (T.riff && N >= 2) { const [c, pat, o = 0] = T.riff, q = cuerda(pat[p]); if (q !== undefined) { let m = base + q + o; while (m > 48) m -= 12; while (m < 36) m += 12; for (const l of [-.55, .55]) son(s, c, m, t + (l > 0 ? .009 : 0), .75 * k16, { pan: l, dura: c === 'guitarra' ? paso * largo(pat, p) : 0 }); } }
    if (T.golpes && N >= 3) { const [c, pat, o = 0] = T.golpes; if (pat[p] !== '.' && pat[p] !== '-') { if (c === 'metal') ac.notas.slice(0, 3).forEach((n, i) => son(s, c, base + n + o + (base < 50 ? 12 : 0), t, .68, { pan: (i - 1) * .3, eco: true })); else { let m = base + o; while (m > 48) m -= 12; while (m < 36) m += 12; son(s, c, m, t, .9, { dura: paso * largo(pat, p), pan: -.2 }); } } }
    if (T.arpegio) { const [c, pat, o] = T.arpegio, q = pat[p]; if (q !== '.' && (N !== 0 || p % 2 === 0)) { const l = ac.notas.length, i = +q; let m = base + ac.notas[i % l] + 12 * Math.floor(i / l) + o; while (m > 76) m -= 12; while (m < 50) m += 12; son(s, c, m, t, (N ? .58 : .40) * k16, { pan: p % 4 < 2 ? .28 : -.28, eco: N < 2, a: s.bombea }); } }
    // La melodía entra con la carrera en marcha; en calma suelta, solo la primera frase de cada parte
    const M = T.melodia[nombre]; if (M && (N >= 2 || (N === 1 && T.aire))) { const aqui = s.compas * 16 + p; for (const [q, n, d] of M.L) if (q === aqui) { let o = 0; while (T.tono + n + o < 58) o += 12; while (T.tono + n + o > 74) o -= 12; son(s, T.son, T.tono + n + o, t, .92, { dura: T.son === 'guia' ? paso * d * .90 : 0, sube: .018, suelta: .10, eco: true, pan: .06 }); if (N >= 3 && T.son === 'guia') son(s, 'punteo', T.tono + n + o - 12, t, .42, { pan: -.22 }); } }
    s.t += paso; s.n++; if (s.n % 16 === 0 && ++s.compas >= A.length) { s.compas = 0; s.sec = (s.sec + 1) % T.forma.length; }
  }
  function cerrar(s, tarda) { const t = ctx.currentTime, g = s.sala.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + tarda); viejas.push([t + tarda + .05, s]); }
  return {
    salida, filtro, get tema() { return S?.id || null; }, get nivel() { return S ? S.pide : 0; }, set nivel(v) { if (S) S.pide = v; }, get notas() { return S ? S.vivas.size : 0; },
    poner(id, nivel = 1, { tarda = .5, espera = tarda * .7 } = {}) { if (S?.id === id) { S.pide = nivel; return; } if (S) cerrar(S, tarda); S = id ? abrir(id, ctx.currentTime + .08 + espera, nivel) : null; },
    // Escribe por adelantado lo que va a sonar. Si el juego se ha quedado parado, se salta lo perdido sin salirse del compás
    programar(hasta) { const ya = ctx.currentTime; for (let i = viejas.length; i--;) if (ya > viejas[i][0]) { const s = viejas[i][1]; for (const f of s.vivas) { try { f.stop(); } catch { /* ya parada */ } } s.sala.disconnect(); viejas.splice(i, 1); } if (!S) return; while (S.t < ya - .02) { S.t += S.paso; if (++S.n % 16 === 0 && ++S.compas >= S.T.acordes[S.T.forma[S.sec]].length) { S.compas = 0; S.sec = (S.sec + 1) % S.T.forma.length; } } while (S.t < hasta) tocar(S); },
    // Remate de una carrera: acorde darksynth potente al ganar, caída grave al perder
    sello(gana) {
      const s = { sala: G(.46), vivas: new Set(), aEco: G(0) }, t = ctx.currentTime + .05; s.sala.connect(filtro); const da = (m, k, d, v = 1) => { son(s, 'metal', m, t + k, v); son(s, 'coro', m, t + k, 1.3, { dura: d, sube: .03, suelta: .5 }); }; viejas.push([t + 6, s]);
      if (gana) { suena(s, 'impacto', t, .55); for (const [k, m] of [[0, 57], [.12, 60], [.24, 64], [.36, 69]]) son(s, 'punteo', m, t + k, .95); for (const m of [45, 52, 57, 64]) da(m, .48, 1.9); son(s, 'bajo', 33, t + .48, 1.2, { dura: 1.8 }); suena(s, 'platillo', t + .48, .35); suena(s, 'bombo', t + .48, .75); } else { for (const m of [48, 55, 63]) da(m, 0, .7, .85); for (const m of [44, 51, 56]) da(m, .75, 1.6, .75); son(s, 'bajo', 32, t + .75, 1.1, { dura: 1.4 }); suena(s, 'bombo', t, .55); suena(s, 'bombo', t + .75, .55); }
    },
  };
}

export function crearMusica(sonido) {
  let O = null, datos = null, espera = null, volumen = .8, mudo = false, antes = '', sellada = null, escena = { tema: 'taller', nivel: 1, k: 1, brillo: 12500 }, puesto = '';
  const cargar = () => espera ||= Promise.all([bajar('musica.json').then(r => r.json()), bajar('musica.bin').then(r => r.arrayBuffer())]).then(([j, b]) => { datos = { ...j, q: new Int16Array(b) }; }).catch(() => { espera = null; });
  function aplicar(ya = false) {
    const c = sonido.ctx; if (!O || !c) return; const E = escena, clave = [E.k, E.brillo, volumen, mudo].join(); if (clave !== puesto) { puesto = clave; O.salida.gain.setTargetAtTime(mudo ? 0 : volumen * E.k, c.currentTime, .15); O.filtro.frequency.setTargetAtTime(E.brillo, c.currentTime, .12); }
    if (!volumen || mudo) { if (O.tema) O.poner(null); return; } O.poner(E.tema, E.nivel, ya ? { tarda: .12, espera: 0 } : {});
  }
  // Un reloj propio, aparte del dibujo: así no se corta mientras se carga un circuito
  setInterval(() => { const c = sonido.ctx; if (!c || !datos || c.state !== 'running') return; if (!O) O = crearOrquesta(c, datos, c.destination); aplicar(); O.programar(c.currentTime + (antes === 'juego' ? .35 : 1.1)); }, 90);
  /** Cuánto aprieta la música en carrera, de 1 a 3 */
  function tension(e) { const c = e.jugador; if (e.modo === 'paseo' || e.modo === 'libre') return c.vel > 32 ? 2 : 1; if (c.dano.roto) return 1; if (e.modo === 'duelo') return Math.abs(e.hilo) > .55 ? 3 : 2; if (e.modo === 'puertas') return e.queda < 7 || e.puerta > e.puertas.length * .7 ? 3 : 2; if (e.modo === 'caza') return e.presa < 60 ? 3 : 2; const f = Number.isFinite(e.meta) ? c.recorrido / e.meta : 0; return (e.tiempo > 12 && c.puesto === 1 && e.coches.length > 1) || (e.meta > 0 && f > .72) || (e.meta <= 0 && c.recorrido > -900) ? 3 : 2; }
  return {
    cargar, set volumen(v) { volumen = v; }, set mudo(v) { mudo = v; }, get orquesta() { return O; }, get escena() { return escena; },
    actualizar(estado, e, P) {
      const cambia = estado !== antes; if (estado === 'juego') {
        if (e.estado === 'cuenta') escena = { tema: null, nivel: 0, k: .8, brillo: 12500 };
        else { const libre = e.modo === 'paseo' || e.modo === 'libre'; escena = { tema: libre ? 'paseo' : temaDe(P, e.t.ficha.nombre), nivel: tension(e), k: libre ? .66 : .74, brillo: 12500 }; if (O && O.tema !== escena.tema) aplicar(true); }
        if (e.estado === 'fin' && sellada !== e && e.modo !== 'paseo') { sellada = e; const gana = P ? P.modo === 'duelo' ? e.ganaHilo : e.modo === 'puertas' ? !e.agotado : P.marcas ? e.jugador.tiempoFin <= P.marcas[1] : e.puestoEquipo() === 1 : e.jugador.puesto === 1; if (O && volumen && !mudo) { O.poner(null, 0, { tarda: .4 }); O.sello(gana); } } if (e.estado === 'fin' && sellada === e) escena = { tema: null, nivel: 0, k: .9, brillo: 12500 };
      } else if (estado === 'pausa') escena = { ...escena, k: .40, brillo: 520 };
      else if (estado === 'relato') escena = { tema: P ? temaDe(P, '') : 'taller', nivel: 0, k: .62, brillo: 5000 };
      else if (cambia || estado === 'menu') escena = { tema: 'taller', nivel: 2, k: estado === 'final' ? .55 : .72, brillo: 12500 };
      antes = estado;
    },
  };
}
