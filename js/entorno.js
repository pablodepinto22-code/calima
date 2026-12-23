// Todo lo que rodea la carretera: barreras, farolas, puerto, ciudad, túnel, puente, palmeras y volcán.
import {
  AddEquation, BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, Mesh, OneFactor, PlaneGeometry, ShaderMaterial, SphereGeometry, SrcAlphaFactor, ZeroFactor,
} from './three.min.js';
import { GLSL_CIELO, material, uniformes } from './materiales.js';
import { Malla } from './malla.js';
import { azar, cresta, fbm, ruido, suave } from './ruido.js';
import { extruir, punto, zonaEn } from './carretera.js';
import { ROTULOS, texturaBajos, texturaFachadas, texturaPalma, texturaRotulos, VANOS } from './texturas.js';

const SODIO = [1, .50, .19], BLANCA = [.72, .86, 1], TURQUESA = [.16, .95, .82], CORAL = [1, .28, .17];
const por = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
const HORMIGON = [.30, .285, .27], ACERO = [.30, .32, .35], NEGRO = [.02, .02, .022];
const aditivo = { transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: SrcAlphaFactor, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor };

export function crearEntorno(t, relieve, luces, { densidad = 1 } = {}) {
  const NS = 22, r = azar(77), mallas = [];
  const sectores = Array.from({ length: NS }, () => ({ gen: new Malla(), fac: new Malla(), baj: new Malla(), rot: new Malla(), hoja: new Malla(), cono: new Malla() }));
  const sec = i => sectores[Math.floor((((i % t.n) + t.n) % t.n) / t.n * NS)];
  const cada = (metros, fn) => { const p = Math.round(metros / t.paso); for (let i = 0, k = 0; i < t.n - p * .5; i += p, k++) fn(i, k); };
  const rumbo = i => Math.atan2(t.tx[i], t.tz[i]);
  const huella = []; // discos ocupados
  const cabe = (x, z, rad) => {
    for (const j of t.cercanos(x, z, rad + 22)) if (Math.hypot(t.x[j] - x, t.z[j] - z) < rad + t.ancho[j] / 2 + 2.5) return false;
    for (const h of huella) if (Math.hypot(h[0] - x, h[1] - z) < rad + h[2]) return false;
    return true;
  };

  // --- Farolas -----------------------------------------------------------
  const cono = (g, x, y, z, alto, rad, col) => {
    for (let k = 0; k < 10; k++) {
      const a = k / 10 * Math.PI * 2, b = (k + 1) / 10 * Math.PI * 2, i = g.p.length / 3;
      for (const [q, v, R] of [[a, 1, .18], [b, 1, .18], [b, 0, rad], [a, 0, rad]]) g.vertice(x + Math.cos(q) * R, y - (1 - v) * alto, z + Math.sin(q) * R, Math.cos(q), .1, Math.sin(q), 0, v, col);
      g.k.push(i, i + 1, i + 2, i, i + 2, i + 3);
    }
  };
  function farola(i, lado, col, fuerza, { alto = 8.6, brazo = 3.4 } = {}) {
    const k = ((i % t.n) + t.n) % t.n, w = t.ancho[k] / 2, m = sec(i).gen;
    const pie = punto(t, i, lado * (w + 1.5), -.4), cima = [pie[0], pie[1] + alto, pie[2]], ext = punto(t, i, lado * (w + 1.5 - brazo), 0);
    ext[1] = cima[1] + .55;
    m.tubo(pie, cima, .13, .085, 6, NEGRO); m.tubo(cima, ext, .075, .05, 5, NEGRO);
    m.caja(ext[0], ext[1] - .12, ext[2], .42, .12, 1.15, rumbo(k), NEGRO);
    const dx = Math.cos(rumbo(k)) * .19, dz = -Math.sin(rumbo(k)) * .19, fx = Math.sin(rumbo(k)) * .52, fz = Math.cos(rumbo(k)) * .52, y = ext[1] - .125;
    m.cara([ext[0] - dx - fx, y, ext[2] - dz - fz], [ext[0] + dx - fx, y, ext[2] + dz - fz], [ext[0] + dx + fx, y, ext[2] + dz + fz], [ext[0] - dx + fx, y, ext[2] - dz + fz], [0, 0, 0], { emi: por(col, 16) });
    m.cara([ext[0] - dx - fx, y, ext[2] - dz - fz], [ext[0] - dx + fx, y, ext[2] - dz + fz], [ext[0] + dx + fx, y, ext[2] + dz + fz], [ext[0] + dx - fx, y, ext[2] + dz - fz], [0, 0, 0], { emi: por(col, 16) });
    luces.poner(ext[0], y - .1, ext[2], ...por(col, fuerza));
    cono(sec(i).cono, ext[0], y, ext[2], alto - .4, 3.9, col);
  }
  cada(30, (i, k) => {
    const z = zonaEn(t, i), lado = k % 2 ? 1 : -1;
    if (z === 'puerto') farola(i, lado, k % 6 === 5 ? BLANCA : SODIO, 520);
    else if (z === 'ciudad') farola(i, lado, SODIO, 540);
    else if (z === 'puente') farola(i, lado, BLANCA, 430, { alto: 9.5 });
    else if (z === 'costa' && k % 2) farola(i, -1, SODIO, 430);
    else if (z === 'montana' && (k % 3 === 0 || Math.abs(t.curva[i]) > .008)) farola(i, t.curva[i] > 0 ? -1 : 1, SODIO, 400, { alto: 7.6, brazo: 2.6 });
  });

  // --- Barreras ----------------------------------------------------------
  const tramos = [];
  for (let i = 0, ini = 0; i <= t.n; i++) if (i === t.n || t.zona[i] !== t.zona[ini]) { tramos.push([ini, i, zonaEn(t, ini)]); ini = i; }
  const jersey = [[.02, 0], [.06, .28], [.24, .5], [.28, .98], [.5, .98], [.54, 0]];
  const raya = (i) => Math.floor(i * t.paso / 6) % 2;
  for (const [a, b, z] of tramos) for (const lado of [-1, 1]) for (let q = a; q < b; q += 60) {
    const f = Math.min(b, q + 60), m = sec(q).gen;
    if (z === 'puerto' || z === 'ciudad') {
      extruir(m, t, q, f, lado, jersey, (i, k) => k === 3 ? (raya(i) ? [.42, .10, .06] : [.5, .47, .43]) : HORMIGON);
    } else if (z === 'puente') {
      extruir(m, t, q, f, lado, [[.02, 0], [.04, .7], [.36, .7], [.4, -1.3]], HORMIGON);
      extruir(m, t, q, f, lado, [[.03, .56], [.03, .63]], [0, 0, 0], { emi: por(TURQUESA, 5) });
      for (const h of [.98, 1.26]) extruir(m, t, q, f, lado, [[.14, h], [.12, h + .05], [.2, h + .09], [.26, h + .02], [.14, h]], ACERO);
    } else if (z !== 'tunel') {
      extruir(m, t, q, f, lado, [[.10, .42], [.02, .47], [.10, .56], [.10, .62], [.02, .71], [.10, .78]], ACERO);
      extruir(m, t, q, f, lado, [[.14, .78], [.14, .42]], por(ACERO, .5));
    }
  }
  cada(4, (i, k) => {
    const z = zonaEn(t, i);
    for (const lado of [-1, 1]) {
      const w = t.ancho[i] / 2, m = sec(i).gen;
      if (z === 'montana' || z === 'costa') m.caja(...punto(t, i, lado * (w + .2), -.4), .11, 1.14, .13, rumbo(i), [.12, .12, .13]);
      if (z === 'puente' && k % 1 === 0) m.caja(...punto(t, i, lado * (w + .2), .7), .08, .62, .1, rumbo(i), [.14, .14, .15]);
      // Captafaros: ámbar a la izquierda, blanco a la derecha
      if (k % 3 === 0 && z !== 'tunel') m.caja(...punto(t, i, lado * (w + .05), z === 'puerto' || z === 'ciudad' ? .78 : .62), .05, .09, .14, rumbo(i), [0, 0, 0], { emi: por(lado < 0 ? CORAL : [1, .82, .6], 2.6) });
    }
  });

  // Paneles de curva: turquesa si es rápida, coral si hay que frenar
  cada(11, i => {
    const c = t.curva[i], z = zonaEn(t, i);
    if (Math.abs(c) < 1 / 175 || z === 'tunel') return;
    const lado = c > 0 ? -1 : 1, col = Math.abs(c) > 1 / 95 ? CORAL : TURQUESA, m = sec(i).gen, w = t.ancho[i] / 2;
    const P = punto(t, i, lado * (w + .75), 1.05), a = rumbo(i), s = Math.sin(a), co = Math.cos(a);
    // El panel mira al que llega; el chevrón apunta hacia dentro de la curva
    const gx = -co, gz = s; // derecha de la marcha
    m.caja(P[0], P[1] - .1, P[2], 1.5, 1.15, .1, a + lado * -.35, NEGRO);
    const cp = Math.cos(a + lado * -.35), sp = Math.sin(a + lado * -.35), dir = c > 0 ? -1 : 1;
    const en = (u, v) => [P[0] + cp * u - sp * .062, P[1] + v, P[2] - sp * u - cp * .062];
    for (const o of [-.42, .02]) for (const [v0, v1, u0, u1] of [[.08, .47, 0, .34], [.47, .86, .34, 0]]) {
      const x0 = o + u0, x1 = o + u1, g = .24;
      const pts = [en(dir * x0, v0), en(dir * (x0 + g), v0), en(dir * (x1 + g), v1), en(dir * x1, v1)];
      m.cara(...(dir > 0 ? pts.reverse() : pts), [0, 0, 0], { emi: por(col, 4.2) });
    }
    void gx; void gz;
  });

  // --- Ciudad y puerto ---------------------------------------------------
  const PINTURA = [[.62, .56, .48], [.55, .30, .17], [.60, .42, .18], [.28, .40, .45], [.58, .33, .30], [.50, .50, .48], [.36, .44, .34]];
  const VANO = 3.3, PLANTA = 3.2;
  function edificio(i, x, z, giro, nx, nz, plantas, est, { neon = null, suelo = null } = {}) {
    const S = sec(i), sx = nx * VANO, sz = nz * VANO, col = est === 2 ? [.42, .46, .52] : PINTURA[Math.floor(r() * PINTURA.length)];
    const y = (suelo ?? relieve.altura(x, z)) - .3, u0 = Math.floor(r() * VANOS), v0 = Math.floor(r() * VANOS);
    const bajo = 4;
    S.gen.caja(x, y - 6, z, sx, 6.2, sz, giro, por(col, .4), { tapa: false });
    S.baj.caja(x, y, z, sx, bajo, sz, giro, [.9, .86, .8], { tapa: false, uvs: (c, a) => { const o = Math.floor(r() * 8) / 8; return [o, 0, o + Math.max(1, Math.round(a / 7)) / 8, 1]; } });
    const uvs = (c, a, h) => { const n = Math.round(a / VANO), of = Math.min(u0, VANOS - Math.min(n, VANOS)); return [(est * VANOS + of) / 32, v0 / VANOS, (est * VANOS + of + Math.min(n, VANOS)) / 32, (v0 + Math.round(h / PLANTA)) / VANOS]; };
    let base = y + bajo, resto = plantas, ax = sx, az = sz;
    while (resto > 0) {
      const q = plantas > 7 && resto === plantas ? Math.ceil(plantas * .62) : resto, h = q * PLANTA;
      S.fac.caja(x, base, z, ax, h, az, giro, col, { uvs, tapa: false });
      S.gen.caja(x, base + h - .05, z, ax + .5, .55, az + .5, giro, por(col, .55), { base: true });
      base += h + .4; resto -= q;
      if (resto > 0) { ax = Math.max(VANO * 2, ax - VANO * 2); az = Math.max(VANO * 2, az - VANO * 2); }
    }
    S.gen.caja(x + r() * 2 - 1, base, z + r() * 2 - 1, 2.6, 1.6 + r() * 1.4, 2.2, giro, [.2, .19, .18]);
    if (plantas > 8) {
      S.gen.tubo([x, base, z], [x, base + 8, z], .1, .04, 4, NEGRO);
      S.gen.caja(x, base + 8, z, .3, .3, .3, 0, [0, 0, 0], { emi: por(CORAL, 14) });
    }
    if (neon) {
      const c = Math.cos(giro), s = Math.sin(giro), hx = ax / 2 + .28, hz = az / 2 + .28;
      for (const [a, b] of [[-hx, hz], [hx, hz], [hx, -hz], [-hx, -hz]]) S.gen.caja(x + a * c + b * s, y + bajo, z - a * s + b * c, .14, base - y - bajo, .14, giro, [0, 0, 0], { emi: por(neon, 4.5) });
    }
    huella.push([x, z, Math.hypot(sx, sz) / 2]);
  }
  const enFila = (i, lado, sep, plantas, est, opc = {}) => {
    const P = punto(t, i, lado * (t.ancho[i] / 2 + sep)), nx = 3 + Math.floor(r() * 4), nz = 3 + Math.floor(r() * 2);
    if (!cabe(P[0], P[2], Math.max(nx, nz) * VANO * .52)) return false;
    const giro = rumbo(i) + (lado > 0 ? -Math.PI / 2 : Math.PI / 2);
    edificio(i, P[0], P[2], giro, nx, nz, plantas, est, opc);
    // Rótulo sobre el bajo, de cara a la carretera
    if (r() < .55 && sep < 24) {
      const q = Math.floor(r() * ROTULOS.length), Q = punto(t, i, lado * (t.ancho[i] / 2 + sep - nz * VANO / 2 - .35), 0);
      const y = relieve.altura(P[0], P[2]) + 4.1, an = Math.min(nx * VANO * .85, 9), al = an / 8, c = Math.sin(rumbo(i)) * an / 2, s = Math.cos(rumbo(i)) * an / 2;
      const A = [Q[0] + c * lado, y, Q[2] + s * lado], B = [Q[0] - c * lado, y, Q[2] - s * lado];
      sec(i).rot.cara(A, B, [B[0], y + al, B[2]], [A[0], y + al, A[2]], [1, 1, 1], { uv: [0, 1 - (q + 1) / ROTULOS.length, 1, 1 - q / ROTULOS.length] });
      const n = parseInt(ROTULOS[q][1].slice(1), 16), lin = v => (v / 255) ** 2.2;
      const F = punto(t, i, lado * (t.ancho[i] / 2 + sep - nz * VANO / 2 - 2));
      luces.poner(F[0], y + .6, F[2], lin(n >> 16) * 150, lin(n >> 8 & 255) * 150, lin(n & 255) * 150, { alcance: 26, farola: false });
    }
    return true;
  };
  cada(17, i => {
    const z = zonaEn(t, i);
    if (z !== 'puerto' && z !== 'ciudad') return;
    const centro = z === 'puerto' && i * t.paso < 700;
    enFila(i, -1, 14 + r() * 3, 2 + Math.floor(r() * (centro ? 5 : 4)), [0, 1, 3][Math.floor(r() * 3)]);
    enFila(i, -1, 44 + r() * 12, 4 + Math.floor(r() * (centro ? 10 : 6)), Math.floor(r() * 4), { neon: r() < .28 ? [TURQUESA, CORAL, [1, .25, .5]][Math.floor(r() * 3)] : null });
    if (r() < .75) enFila(i, -1, 86 + r() * 26, 6 + Math.floor(r() * (centro ? 16 : 7)), r() < .5 ? 2 : 1, { neon: r() < .3 ? [TURQUESA, BLANCA][Math.floor(r() * 2)] : null });
    if (z === 'ciudad') {
      enFila(i, 1, 14 + r() * 3, 2 + Math.floor(r() * 4), [0, 1, 3][Math.floor(r() * 3)]);
      if (r() < .7) enFila(i, 1, 44 + r() * 14, 3 + Math.floor(r() * 6), Math.floor(r() * 4));
    }
  });
  // Caserío disperso en las laderas, para que haya luces a lo lejos
  for (let k = 0; k < 150 * densidad; k++) {
    const i = Math.floor(r() * t.n), z = zonaEn(t, i);
    if (z === 'puerto' || z === 'ciudad') continue;
    const P = punto(t, i, -(60 + r() * 260)), h = relieve.altura(P[0], P[2]);
    if (h < 3 || !cabe(P[0], P[2], 9)) continue;
    edificio(i, P[0], P[2], r() * 6, 2 + Math.floor(r() * 2), 2 + Math.floor(r() * 2), 1 + Math.floor(r() * 2), [0, 3][Math.floor(r() * 2)], { suelo: h - .6 });
  }

  // Muelle: contenedores, grúas y farolas del dique sobre el agua
  const CONT = [[.42, .10, .06], [.06, .24, .30], [.48, .30, .06], [.32, .32, .33], [.10, .26, .16], [.40, .15, .22]];
  const muelle = (s0, s1) => {
    for (let i = Math.round(s0 / t.paso); i < s1 / t.paso; i += 8) {
      const m = sec(i).gen, a = rumbo(i);
      m.caja(...punto(t, i, t.ancho[i] / 2 + 62, -5), 17, 4.4, 70, a, [.16, .155, .15]);
      if (i % 24 === 0) for (let f = 0; f < 3; f++) for (let n = 0; n < 1 + Math.floor(r() * 4); n++) m.caja(...punto(t, i, t.ancho[i] / 2 + 40 + f * 3.2, -.6 + n * 2.6), 2.44, 2.58, 12.2, a, CONT[Math.floor(r() * CONT.length)]);
    }
  };
  muelle(330, 640);
  for (const s of [390, 500, 600]) {
    const i = Math.round(s / t.paso), a = rumbo(i), m = sec(i).gen, C = [.55, .19, .07], P = (d, av, h) => { const q = punto(t, i + Math.round(av / t.paso), t.ancho[i] / 2 + d); q[1] = 3.4 + h; return q; };
    for (const d of [54, 72]) for (const v of [-9, 9]) m.tubo(P(d, v, 0), P(d, v * .8, 34), .75, .6, 4, C);
    for (const v of [-7, 7]) { m.tubo(P(54, v, 33), P(72, v, 33), .6, .6, 4, C); m.tubo(P(36, v * .5, 35), P(116, v * .5, 35), .7, .7, 4, C); m.tubo(P(62, 0, 52), P(110, v * .5, 35.5), .16, .16, 4, C); m.tubo(P(62, 0, 52), P(38, v * .5, 35.5), .16, .16, 4, C); }
    m.tubo(P(63, 0, 34), P(62, 0, 53), .7, .4, 4, C);
    m.caja(...P(66, 0, 35.5), 5, 4, 8, a, [.5, .48, .44]);
    for (const q of [P(62, 0, 53), P(116, 0, 36), P(36, 0, 36)]) m.caja(q[0], q[1], q[2], .7, .7, .7, 0, [0, 0, 0], { emi: por(CORAL, 18) });
    for (const v of [-6, 6]) { const q = P(48, v, 31); m.caja(...q, 1.6, .4, .8, a, [0, 0, 0], { emi: por(BLANCA, 22) }); luces.poner(q[0], q[1] - 18, q[2], ...por(BLANCA, 900), { alcance: 48, farola: false }); }
  }

  // Palmeras en el paseo y la costa
  function palmera(i, lado, sep) {
    const S = sec(i), P = punto(t, i, lado * (t.ancho[i] / 2 + sep)), y0 = relieve.altura(P[0], P[2]) - .3, alto = 6.5 + r() * 3.5, ix = (r() - .5) * 1.8, iz = (r() - .5) * 1.8;
    let q = [P[0], y0, P[2]];
    for (let k = 1; k <= 4; k++) { const f = k / 4, p = [P[0] + ix * f * f, y0 + alto * f, P[2] + iz * f * f]; S.gen.tubo(q, p, .26 - f * .06, .22 - f * .06, 6, [.17, .12, .085]); q = p; }
    const N = 11;
    for (let k = 0; k < N; k++) {
      const a = k / N * 6.283 + r() * .4, largo = 3 + r() * .9, sube = .55 + r() * .6, cae = 1.5 + r() * 1.7, dx = Math.cos(a), dz = Math.sin(a), m = S.hoja;
      let prev = -1;
      for (let j = 0; j <= 5; j++) {
        const f = j / 5, R = largo * f, y = q[1] + sube * Math.sin(f * 2.2) * 1.1 - cae * f * f * 1.25, w = .62 * (1 - f * .25);
        const v = m.vertice(q[0] + dx * R - dz * w, y - .16, q[2] + dz * R + dx * w, -dz * .3, .9, dx * .3, f, 1, [1, 1, 1]);
        m.vertice(q[0] + dx * R, y + .05, q[2] + dz * R, 0, 1, 0, f, .5, [1, 1, 1]);
        m.vertice(q[0] + dx * R + dz * w, y - .16, q[2] + dz * R - dx * w, dz * .3, .9, -dx * .3, f, 0, [1, 1, 1]);
        if (prev >= 0) for (const o of [0, 1]) m.k.push(prev + o, v + o, v + o + 1, prev + o, v + o + 1, prev + o + 1);
        prev = v;
      }
    }
    if (r() < .5) luces.poner(P[0] + 1, y0 + .6, P[2] + 1, ...por(r() < .5 ? CORAL : TURQUESA, 34), { alcance: 14, farola: false });
  }
  cada(13, i => {
    const z = zonaEn(t, i);
    if (z === 'puerto') palmera(i, 1, 4 + r() * 3);
    if (z === 'puerto' && r() < .4) palmera(i, -1, 4.5);
    if (z === 'costa' && r() < .5) palmera(i, r() < .5 ? 1 : -1, 5 + r() * 12);
    if (z === 'ciudad' && r() < .3) palmera(i, r() < .5 ? 1 : -1, 5);
  });
  // Tabaibas y cardones en la montaña
  cada(5 / densidad, i => {
    const z = zonaEn(t, i);
    if (z !== 'montana' && z !== 'costa') return;
    for (const lado of [-1, 1]) if (r() < .55) {
      const P = punto(t, i, lado * (t.ancho[i] / 2 + 2.5 + r() ** 2 * 24)), y = relieve.altura(P[0], P[2]), m = sec(i).gen, c = [.07 + r() * .04, .10 + r() * .05, .055];
      const n = 5 + Math.floor(r() * 5);
      for (let k = 0; k < n; k++) { const a = r() * 6.28, h = .5 + r() * 1.3; m.tubo([P[0], y - .2, P[2]], [P[0] + Math.cos(a) * h * .5, y + h, P[2] + Math.sin(a) * h * .5], .07, .12, 4, c); }
    }
  });

  // Salinas en la costa
  const agua = new Malla();
  for (const [a, b, z] of tramos) if (z === 'costa') for (let i = a + 60; i < b - 50; i += 11) for (let f = 0; f < 4; f++) {
    const d = t.ancho[i] / 2 + 16 + f * 17, q = punto(t, i, d), m = sec(i).gen, g = rumbo(i), y = Math.max(.6, relieve.altura(q[0], q[2])) + .25;
    if (t.y[i] > 13) continue;
    m.caja(q[0], y - 3, q[2], 16.6, 3.1, 21.6, g, [.42, .37, .36]);
    agua.caja(q[0], y - 2, q[2], 14.6, 2.16, 19.6, g, [1, .8, .8]);
    if (r() < .5) for (let k = 0; k < 3; k++) { const e = punto(t, i + Math.round((r() - .5) * 8), d + 7.9); m.tubo([e[0], y, e[2]], [e[0], y + 1, e[2]], .9, .05, 7, [.72, .68, .68]); }
  }

  // --- Túnel -------------------------------------------------------------
  for (const [a, b, z] of tramos) if (z === 'tunel') {
    const w0 = t.ancho[a] / 2, bov = [[0, 0], [.1, 1.05], [.1, 1.2], [.35, 3.2], [-.3, 4.7], [-1.9, 6.1], [-4.2, 7], [-w0, 7.35]];
    for (const lado of [-1, 1]) for (let q = a; q < b; q += 40) {
      const f = Math.min(b, q + 40), m = sec(q).gen;
      extruir(m, t, q, f, lado, bov, (i, k) => k === 0 ? [.5, .42, .2] : k < 3 ? [.42, .40, .37] : [.17, .16, .155]);
      extruir(m, t, q, f, lado, [[.09, 1.04], [.09, 1.13]], [0, 0, 0], { emi: por(TURQUESA, 4) });
    }
    for (let i = a + 3; i < b - 2; i += 6) for (const lado of [-1, 1]) {
      const p = punto(t, i, lado * (w0 - 2.9), 6.42), m = sec(i).gen, col = SODIO;
      m.caja(p[0], p[1], p[2], .34, .1, 3.4, rumbo(i), [0, 0, 0], { emi: por(col, 13), base: true });
      if (lado > 0) { const c = punto(t, i, 0, 6.1); luces.poner(c[0], c[1], c[2], ...por(col, 210), { alcance: 26 }); }
    }
    // Frontales de hormigón con arco
    for (const [i, dir] of [[a, -1], [b, 1]]) {
      const m = sec(i).gen, N = 14, arco = [], W = w0 + 1.1;
      for (let k = 0; k <= N; k++) { const g = k / N * Math.PI; arco.push([Math.cos(g) * W, Math.sin(g) ** .7 * 7.7]); }
      const P = (d, h, av = 0) => { const q = punto(t, i, d), y = t.y[((i % t.n) + t.n) % t.n]; return [q[0] + t.tx[i] * av * dir, y + h, q[2] + t.tz[i] * av * dir]; };
      const quad = (A, B, C, D, c, o) => dir < 0 ? m.cara(A, B, C, D, c, o) : m.cara(D, C, B, A, c, o);
      for (let k = 0; k < N; k++) {
        const [x0, y0] = arco[k], [x1, y1] = arco[k + 1], ex = x => x * 3.6, T = 17;
        const o0 = [Math.max(-34, Math.min(34, ex(x0))), k === 0 ? -6 : T], o1 = [Math.max(-34, Math.min(34, ex(x1))), k === N - 1 ? -6 : T];
        quad(P(x0, y0, 1), P(o0[0], o0[1], 1), P(o1[0], o1[1], 1), P(x1, y1, 1), [.27, .25, .235]);
        quad(P(x0, y0, 1), P(x1, y1, 1), P(x1, y1, -2), P(x0, y0, -2), [.2, .19, .18]);
        quad(P(x0, y0, 1.03), P(x0 * 1.035, y0 * 1.035, 1.03), P(x1 * 1.035, y1 * 1.035, 1.03), P(x1, y1, 1.03), [0, 0, 0], { emi: por(CORAL, 4) });
      }
      for (const s of [-1, 1]) quad(P(s * W, -1, 1), P(s * 34, -6, 1), P(s * 34, 17, 1), P(s * W, 1, 1), [.27, .25, .235]);
      const L = P(0, 10, 5); luces.poner(...L, ...por(CORAL, 420), { alcance: 40 });
    }
  }

  // --- Puente ------------------------------------------------------------
  for (const [a, b, z] of tramos) if (z === 'puente') {
    for (const lado of [-1, 1]) for (let q = a; q < b; q += 40) extruir(sec(q).gen, t, q, Math.min(b, q + 40), lado, [[.4, -1.2], [-1.6, -2.6], [-t.ancho[a] / 2, -2.8]], [.15, .145, .14]);
    for (let i = a + 14; i < b - 8; i += 26) {
      const m = sec(i).gen, p = punto(t, i, 0);
      for (const d of [-4.6, 4.6]) { const q = punto(t, i, d); m.tubo([q[0], -16, q[2]], [q[0], p[1] - 2.4, q[2]], 1.5, 1.1, 8, [.2, .195, .19]); }
      m.caja(p[0], p[1] - 3.9, p[2], 13, 1.5, 3, rumbo(i), [.2, .195, .19]);
    }
    // Pilono atirantado: la silueta que se ve desde toda la bahía
    const c = Math.round((a + b) / 2), m = sec(c).gen;
    for (const lado of [-1, 1]) {
      const pie = punto(t, c, lado * (t.ancho[c] / 2 + 2.2)), cima = punto(t, c, lado * 2.2); pie[1] = -16; const yc = t.y[c] + 48; cima[1] = yc;
      m.tubo(pie, [pie[0], t.y[c] + 4, pie[2]], 2, 1.5, 6, [.34, .32, .30]); m.tubo([pie[0], t.y[c] + 4, pie[2]], cima, 1.5, .8, 6, [.34, .32, .30]);
      m.tubo([pie[0], t.y[c] + 4, pie[2]], cima, .1, .1, 4, [0, 0, 0], por(TURQUESA, 3));
      for (let k = 1; k <= 8; k++) for (const s of [-1, 1]) {
        const e = punto(t, c + s * k * 9, lado * (t.ancho[c] / 2 + .45), .6);
        m.tubo(e, [cima[0], yc - 2 - (8 - k) * 2.6, cima[2]], .055, .055, 4, [.5, .5, .5], por(BLANCA, .05));
      }
      luces.poner(pie[0], t.y[c] + 14, pie[2], ...por(TURQUESA, 300), { alcance: 45 });
    }
    const q = punto(t, c, 0); m.caja(q[0], t.y[c] + 47, q[2], 5.6, 2, 2, rumbo(c), [.34, .32, .3]); m.caja(q[0], t.y[c] + 49.2, q[2], .6, .6, .6, 0, [0, 0, 0], { emi: por(CORAL, 20) });
  }

  // --- Pórtico de salida -------------------------------------------------
  {
    const i = 30, m = sec(i).gen, w = t.ancho[i] / 2 + 1.2, a = rumbo(i);
    for (const l of [-1, 1]) { const p = punto(t, i, l * w, -.4); m.caja(...p, .7, 7.6, .7, a, [.08, .08, .09]); const e = punto(t, i, l * (w - .37), .2); m.caja(...e, .06, 6.6, .3, a, [0, 0, 0], { emi: por(CORAL, 5) }); }
    m.caja(...punto(t, i, 0, 6), w * 2 + .7, 1.7, .9, a, [.05, .05, .055], { base: true });
    m.caja(...punto(t, i, 0, 5.93), w * 2 - 1, .06, .3, a, [0, 0, 0], { emi: por([1, .85, .7], 9), base: true });
    const p = punto(t, i, 0, 5); luces.poner(p[0], p[1], p[2], 330, 260, 200, { alcance: 34 });
  }

  // Faro
  const Fa = punto(t, Math.round(5190 / t.paso), 74); Fa[1] = 1;
  {
    const m = sec(Math.round(5190 / t.paso)).gen;
    m.caja(Fa[0], -7, Fa[2], 26, 9.6, 26, .4, [.12, .11, .105]);
    for (let k = 0; k < 6; k++) m.tubo([Fa[0], 2 + k * 5, Fa[2]], [Fa[0], 7 + k * 5, Fa[2]], 3.2 - k * .27, 3.2 - (k + 1) * .27, 14, k % 2 ? [.5, .13, .08] : [.62, .58, .54]);
    m.tubo([Fa[0], 32, Fa[2]], [Fa[0], 32.8, Fa[2]], 2.6, 2.6, 14, NEGRO); m.tubo([Fa[0], 32.8, Fa[2]], [Fa[0], 35, Fa[2]], 1.1, 1.1, 10, [0, 0, 0], [30, 24, 16]);
    m.tubo([Fa[0], 35, Fa[2]], [Fa[0], 36.6, Fa[2]], 1.7, .1, 10, NEGRO);
    luces.poner(Fa[0] + 8, 14, Fa[2], 500, 330, 200, { alcance: 48, farola: false });
  }

  // --- Materiales y mallas ------------------------------------------------
  return {
    faro: [Fa[0], 34, Fa[2]],
    construir(texRuido) {
      const F = texturaFachadas(), B = texturaBajos();
      // El resplandor de la calle tiñe la base de los edificios
      const bano = altura => ({ vPars: 'varying float vAlto;', vFin: `vAlto = position.y;`, fPars: 'varying float vAlto;', emision: `totalEmissiveRadiance += diffuseColor.rgb * vec3(.20,.085,.045) * exp(-max(vAlto - ${altura}, 0.) / 16.);` });
      const M = {
        gen: material({ vertexColors: true, roughness: .62, metalness: .1 }, { clave: 'gen' }),
        fac: material({ vertexColors: true, map: F.color, emissiveMap: F.luz, emissive: 0xffffff, emissiveIntensity: 1.5, roughness: .8 }, { clave: 'fac', parches: bano('6.') }),
        baj: material({ vertexColors: true, map: B.color, emissiveMap: B.luz, emissive: 0xffffff, emissiveIntensity: 2.3, roughness: .7 }, { clave: 'baj' }),
        rot: material({ color: 0x000000, emissiveMap: texturaRotulos(), emissive: 0xffffff, emissiveIntensity: 5, roughness: .4, side: DoubleSide }, { clave: 'rot' }),
        hoja: material({ map: texturaPalma(), alphaTest: .4, side: DoubleSide, roughness: .75, vertexColors: true }, {
          clave: 'hoja', parches: { vFin: 'transformed.xz += sin(uTiempo * 1.7 + position.x * .4 + position.z * .3) * .09 * uv.x;' },
        }),
        cono: new ShaderMaterial({
          ...aditivo, side: DoubleSide, uniforms: uniformes, fog: false,
          vertexShader: `attribute vec3 color; varying vec3 vC; varying float vV; varying float vB; varying float vD;
            void main(){ vC = color; vV = uv.y; vec4 p = viewMatrix * vec4(position,1.); vec3 n = normalize((viewMatrix * vec4(normal,0.)).xyz);
            vB = abs(dot(n, normalize(-p.xyz))); vD = -p.z; gl_Position = projectionMatrix * p; }`,
          fragmentShader: `varying vec3 vC; varying float vV; varying float vB; varying float vD;
            void main(){ float a = pow(vV, 2.6) * pow(smoothstep(.05,1.,vB), 2.2) * smoothstep(4.,22.,vD) * (1. - smoothstep(160.,420.,vD)); gl_FragColor = vec4(vC * .62, a * .40); }`,
        }),
      };
      M.agua = materialAgua(texRuido, true);
      const agregar = (malla, mat, sombra = false) => {
        if (malla.vacia) return;
        const m = new Mesh(malla.geometria((p, n) => luces.hornear(p, n)), mat);
        m.matrixAutoUpdate = false; m.receiveShadow = sombra; mallas.push(m);
      };
      for (const s of sectores) for (const k of ['gen', 'fac', 'baj', 'rot', 'hoja', 'cono']) agregar(s[k], M[k], k === 'gen');
      for (const m of mallas) if (m.material === M.cono) m.renderOrder = 5;
      agregar(agua, M.agua);
      return mallas;
    },
  };
}

// --- Mar y salinas -------------------------------------------------------
export function materialAgua(texRuido, rosa = false) {
  return new ShaderMaterial({
    uniforms: { ...uniformes, uRuido: { value: texRuido }, uLuna: uniformes.uLuna, uRosa: { value: rosa ? 1 : 0 }, uDens: uniformes.uDens },
    vertexShader: 'varying vec3 vM; void main(){ vec4 m = modelMatrix * vec4(position,1.); vM = m.xyz; gl_Position = projectionMatrix * viewMatrix * m; }',
    fragmentShader: `uniform sampler2D uRuido; uniform float uTiempo; uniform float uRosa; uniform vec3 uLuna; uniform float uDens; varying vec3 vM; ${GLSL_CIELO}
      vec2 ola(vec2 p, float e){ float h = texture2D(uRuido,p).g; return vec2(texture2D(uRuido,p+vec2(e,0.)).g - h, texture2D(uRuido,p+vec2(0.,e)).g - h); }
      void main(){
        vec3 v = vM - cameraPosition; float dist = length(v); v /= dist;
        float q = 1. / (1. + dist * .004);
        vec2 n = ola(vM.xz * .011 + vec2(uTiempo * .004, uTiempo * .006), .004) * 5. + ola(vM.xz * .043 - vec2(uTiempo * .011, uTiempo * .004), .004) * 3.4 * q + ola(vM.xz * .19 + uTiempo * .02, .004) * 1.6 * q * q;
        n *= mix(1., .12, uRosa);
        vec3 N = normalize(vec3(n.x, 1., n.y));
        vec3 R = reflect(v, N); R.y = abs(R.y) + .015;
        float f = .03 + .97 * pow(1. - max(dot(-v, N), 0.), 5.);
        vec3 fondo = mix(vec3(.004,.016,.024), vec3(.10,.030,.040), uRosa);
        vec3 c = mix(fondo, cieloBase(normalize(R)), clamp(f * 1.1, 0., 1.));
        float br = max(dot(normalize(R), uLuna), 0.);
        c += vec3(1.,.62,.42) * (pow(br, 900.) * 9. + pow(br, 90.) * .30);
        float k = 1. - exp(-pow(dist * uDens * .8, 1.25));
        c = mix(c, horizonte(normalize(v.xz)), k);
        gl_FragColor = vec4(c, mix(1. - .6 * f, 1., smoothstep(200.,600.,dist)));
      }`,
  });
}

export function crearMar(texRuido) {
  const m = new Mesh(new PlaneGeometry(13000, 13000, 1, 1).rotateX(-Math.PI / 2), materialAgua(texRuido));
  m.position.y = 0; m.renderOrder = 1;
  return m;
}

// --- Cielo, luna, volcán -------------------------------------------------
export function crearCielo(texRuido) {
  const mat = new ShaderMaterial({
    side: DoubleSide, depthWrite: false, uniforms: { ...uniformes, uRuido: { value: texRuido }, uLuna: uniformes.uLuna },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `uniform sampler2D uRuido; uniform float uTiempo; uniform vec3 uLuna; varying vec3 vD; ${GLSL_CIELO}
      void main(){
        vec3 d = normalize(vD); vec3 c = cieloBase(d); float h = max(d.y, 0.);
        // bancos de calima
        vec2 p = d.xz / (h + .10);
        float n = texture2D(uRuido, p * .035 + uTiempo * .0006).r * .6 + texture2D(uRuido, p * .11 - uTiempo * .0009).r * .4;
        c += horizonte(normalize(d.xz + 1e-5)) * smoothstep(.45,.80, n) * smoothstep(.55,.04,h) * smoothstep(.0,.05,h) * .55;
        // estrellas
        vec3 g = floor(d * 210.); float s = fract(sin(dot(g, vec3(12.98,78.23,37.71))) * 43758.5);
        vec3 fr = fract(d * 210.) - .5;
        c += vec3(.9,.92,1.) * step(.9965, s) * smoothstep(.30,.0, length(fr)) * smoothstep(.14,.5,h) * (1.1 + sin(uTiempo * 2. + s * 900.) * .5) * (1. - n * .7);
        // luna grande y polvorienta
        float m = dot(d, uLuna), r = acos(clamp(m, -1., 1.));
        vec3 a = normalize(cross(vec3(0.,1.,0.), uLuna)), b = cross(uLuna, a);
        vec2 q = vec2(dot(d,a), dot(d,b)) / .052;
        float mares = texture2D(uRuido, q * .13 + .4).r;
        float disco = smoothstep(.0525,.0505,r);
        c = mix(c, vec3(1.9,1.05,.62) * (.55 + .85 * smoothstep(.3,.68,mares)) * (.72 + .28 * q.y), disco * .96);
        c += vec3(1.,.52,.30) * (.055 / (1. + r * r * 900.) + .10 * exp(-r * 9.));
        gl_FragColor = vec4(c, 1.);
      }`,
  });
  const m = new Mesh(new SphereGeometry(10, 48, 24), mat);
  m.frustumCulled = false; m.renderOrder = -10;
  return m;
}

export function crearVolcan(texRuido) {
  const N = 96, A = 40, p = [], uv = [], idx = [], X = 60, Z = -2650, R = 1700, H = 690;
  for (let i = 0; i <= A; i++) for (let j = 0; j <= N; j++) {
    const f = i / A, a = j / N * Math.PI * 2, rad = 75 + (R - 75) * f, x = Math.cos(a) * rad, z = Math.sin(a) * rad;
    const cuenca = f < .03 ? -60 * (1 - f / .03) : 0;
    const perfil = Math.pow(1 - f, 2.1) * H, rug = (cresta(x / 330 + 9, z / 330) - .5) * 230 * suave(.02, .3, f) * suave(1, .5, f) + (fbm(a * 5 + 40, f * 3, 3) - .5) * 46 * suave(0, .1, f);
    p.push(X + x, perfil + rug + cuenca - 26, Z + z); uv.push(j / N, f);
    if (i && j) { const k = i * (N + 1) + j; idx.push(k - N - 2, k, k - 1, k - N - 2, k - N - 1, k); }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(idx); g.computeVertexNormals();
  const comun = `uniform sampler2D uRuido; uniform float uTiempo; uniform float uDens; ${GLSL_CIELO}`;
  const cono = new Mesh(g, new ShaderMaterial({
    side: DoubleSide, uniforms: { ...uniformes, uRuido: { value: texRuido }, uDens: uniformes.uDens },
    vertexShader: 'varying vec2 vU; varying vec3 vM; varying vec3 vN; void main(){ vU = uv; vM = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position,1.); }',
    fragmentShader: `${comun} varying vec2 vU; varying vec3 vM; varying vec3 vN;
      void main(){
        vec3 v = vM - cameraPosition; float dist = length(v); vec3 n = normalize(vN);
        float r1 = texture2D(uRuido, vM.xz * .0011).g, r2 = texture2D(uRuido, vM.xz * .006).g;
        vec3 c = vec3(.030,.018,.022) * (.5 + r1 + r2 * .5) * (.35 + .65 * max(n.y, 0.)) + vec3(.10,.035,.02) * max(dot(n, normalize(vec3(-.9,.3,.3))), 0.) * .5;
        // coladas: hilos que bajan del cráter hacia la isla
        float ang = vU.x * 40. + (texture2D(uRuido, vec2(vU.x * 3., vU.y * 1.6)).r - .5) * 7.;
        float hilo = smoothstep(.13,.0, abs(fract(ang) - .5) - .018 * (1. + vU.y * 3.)) * step(.54, fract(sin(floor(ang) * 91.7) * 437.5));
        float cara = smoothstep(.50,.62, vU.x) * smoothstep(-.02,.06, .36 - abs(vU.x - .26)) + smoothstep(.10,.16,vU.x) * smoothstep(.42,.34,vU.x);
        float cola = smoothstep(.40,.03, vU.y) * smoothstep(.2,.6, texture2D(uRuido, vec2(vU.x * 9., vU.y * 5. - uTiempo * .004)).g + (1. - vU.y) * .28);
        float lava = hilo * cola * clamp(cara, 0., 1.) + smoothstep(.035,.0, vU.y) * 1.2;
        float k = 1. - exp(-pow(dist * uDens * .72, 1.25));
        c = mix(c, horizonte(normalize(v.xz)), k);
        c += vec3(3.2,.62,.10) * lava * (.75 + .25 * sin(uTiempo * .9 + vM.x * .02));
        c += vec3(.55,.10,.03) * exp(-vU.y * 13.) * .5;
        gl_FragColor = vec4(c, 1.);
      }`,
  }));
  // Penacho iluminado desde abajo
  const penacho = new Mesh(new PlaneGeometry(1900, 1500), new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...uniformes, uRuido: { value: texRuido }, uDens: uniformes.uDens },
    vertexShader: 'varying vec2 vU; varying vec3 vM; void main(){ vU = uv; vec4 m = modelMatrix * vec4(position,1.); vM = m.xyz; gl_Position = projectionMatrix * viewMatrix * m; }',
    fragmentShader: `${comun} varying vec2 vU; varying vec3 vM;
      void main(){
        vec2 p = vec2(vU.x - .36 - vU.y * vU.y * .30, vU.y);
        float ancho = .035 + p.y * .26;
        float n = texture2D(uRuido, vec2(vU.x * 1.1 - uTiempo * .002, vU.y * .9 - uTiempo * .006)).r * .6 + texture2D(uRuido, vec2(vU.x * 3.2, vU.y * 2.6 - uTiempo * .011)).g * .4;
        float d = smoothstep(ancho, ancho * .15, abs(p.x + (n - .5) * .16)) * smoothstep(.30,.62, n + .22 * (1. - p.y)) * smoothstep(1.,.55,p.y) * smoothstep(0.,.02,p.y);
        vec3 c = mix(vec3(1.5,.32,.07), vec3(.085,.045,.07), smoothstep(0.,.42,p.y + (n - .5) * .3));
        c = mix(c, horizonte(normalize((vM - cameraPosition).xz)), .28);
        gl_FragColor = vec4(c, d * .85);
      }`,
  }));
  penacho.position.set(X + 270, H - 40 + 750, Z + 40);
  penacho.renderOrder = -4; cono.renderOrder = -3;
  cono.frustumCulled = false;
  return [cono, penacho];
}
export { ruido };
