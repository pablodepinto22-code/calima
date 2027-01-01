// Lo que se levanta al borde de la calle y se viene abajo si le das: arcos de luz, hitos, el pórtico de salida, los arcos de las pruebas,
// los farolillos de los atajos y lo que marca cada sitio. Solo medidas y piezas, sin gráficos: el dibujo y la física leen de aquí, así que coinciden.
import { colada } from './afueras.js';
import { Pieza } from './pieza.js';
import { azar, ruido } from './ruido.js';
import { ZONAS } from './zonas.js';
import { obraDe } from './sitios-formas.js';
import { tapado, tapiasDe } from './tapias.js';
import { hipo } from './hipo.js';

export const C = (r, alto, masa, clase, poste = false) => ({ cil: true, r, medio: alto / 2, hx: r, hy: alto / 2, hz: r, masa, clase, aire: 0, mota: false, rueda: false, poste });
export const B = (x, y, z, masa, clase) => ({ cil: false, r: 0, medio: 0, hx: x / 2, hy: y / 2, hz: z / 2, masa, clase, aire: 0, mota: false, rueda: false, poste: false }); // todas con los mismos campos, que así el motor va más rápido

const hip = hipo, q0 = g => [0, Math.sin(g / 2), 0, Math.cos(g / 2)];
export const grupo = (x, y, z, mudo = false) => ({ id: -1, piezas: [], x, y, z, derrumbe: null, hacia: [0, 0], suelta: true, mudo });
/** Pieza suelta: centro, medidas y giro. Su dibujo lo apunta Malla.parte */
export const pieza = (G, tipo, T, x, y, z, q) => { const p = new Pieza({ tipo, T, g: G, via: null, i: 0, x0: x, y0: y, z0: z, q0: q, tinte: .5, k: -1, dibujo: null }); G.piezas.push(p); return p; };

/** Arco: dos postes y una viga en trozos. `en(d, h)`: punto a d metros del eje de la calle y a h del suelo */
function arco(en, g, { sep, grueso, alto, viga, canto, fondo, masa = .05 }) {
  const c = en(0, 0), G = grupo(...c), Q = q0(g), largo = sep * 2 + grueso, n = Math.max(1, Math.round(largo / 7)), A = { grupo: G, postes: {}, viga: [], n, largo };
  for (const l of [-1, 1]) { const p = en(l * sep, 0); A.postes[l] = pieza(G, 'mastil', C(grueso * .55, alto, masa, 'metal', true), p[0], p[1] + alto / 2, p[2], Q); }
  for (let k = 0; k < n; k++) { const p = en((k + .5) / n * largo - largo / 2, viga + canto / 2); A.viga.push(pieza(G, 'dintel', B(largo / n, canto, fondo, .022, 'metal'), ...p, Q)); }
  return A;
}

// --- La ciudad ---------------------------------------------------------------------------------------
const CON_ARCOS = new Set(['torres', 'darsena', 'riscos', 'picon', 'brezal', 'hangares']);
/** Arcos de luz sobre las avenidas: { c, s, w, ancho, ... }. ancho: los de Las Torres, más gruesos */
export function arcosDeLuz(P) {
  if (P.arcosDeLuz) return P.arcosDeLuz; const L = [];
  for (const c of P.calles) {
    if (c.fuera || c.callejon || c.medio || !CON_ARCOS.has(c.barrio)) continue; const T = c.barrio === 'torres'; if (T ? c.w <= 18 : c.w < 13 || c.largo <= 80) continue;
    const despejado = (s, w) => [-1, 1].every(l => {
      const q = P.puntoCalle(c, s, l * w);
      return !(P.aparcados || []).some(a => hip(a.x - q.x, a.z - q.z) < 3.2)
        && !(P.farolas || []).some(f => hip(f.x - q.x, f.z - q.z) < 2.2);
    });
    for (const s0 of T ? [c.largo * .33, c.largo * .67] : [c.largo / 2]) {
      const w = c.w / 2 + (T ? .6 : .7), lo = (c.corte?.[0] || 0) + 10, hi = c.largo - (c.corte?.[1] || 0) - 10;
      let s = s0;
      for (const off of [0, 4, -4, 8, -8]) {
        const q = Math.max(lo, Math.min(hi, s0 + off));
        if (despejado(q, w)) { s = q; break; }
      }
      const p = P.puntoCalle(c, s), y = P.altura(p.x, p.z), en = (d, h) => { const o = P.puntoCalle(c, s, d); return [o.x, y + h, o.z]; };
      L.push({ c, s, w, y, en, giro: p.rumbo, x: p.x, z: p.z, grande: T, ...arco(en, p.rumbo, T ? { sep: w, grueso: .4, alto: 7.6, viga: 7.3, canto: .4, fondo: .4 } : { sep: w, grueso: .3, alto: 7, viga: 6.05, canto: 1.2, fondo: .3, masa: .04 }) });
    }
  }
  return P.arcosDeLuz = L;
}
/** Hitos del arcén: { x, y, z, rumbo, lado, p } */
export const hitosDe = P => P.hitosDe ||= P.hitos.map(h => { const y = P.altura(h.x, h.z), G = grupo(h.x, y, h.z, true); return { ...h, y, p: pieza(G, 'hito', C(.06, 1.1, .003, 'goma'), h.x, y + .35, h.z, q0(h.rumbo)) }; });
/** Postes de madera de la luz: ceden por la base. n: cuál es de su línea */
export const ALTO_PALO = 9.4;
export const palosDe = P => P.palos ||= (P.tendido || []).flatMap(L => L.map((o, n) => { const G = grupo(o.x, o.y, o.z), p = pieza(G, 'palo', C(.16, ALTO_PALO, .075, 'madera', true), o.x, o.y + ALTO_PALO / 2, o.z, q0(o.giro)); p.caja = o.caja; o.p = p; return p; }));
const deCiudad = P => P.obras ||= [...arcosDeLuz(P).map(a => a.grupo), ...hitosDe(P).map(h => h.p.g), ...palosDe(P).map(p => p.g), ...(P.altos ? tapiasDe(P).map(t => t.grupo) : [])];

// --- Lo de cada carrera --------------------------------------------------------------------------------
/** Pórtico de salida: m, el índice del trazado; w, media calzada */
export function portico(t) {
  if (t.portico) return t.portico; const P = t.plano, m = Math.round(60 / t.paso), w = t.ancho[m] / 2, giro = Math.atan2(t.tx[m], t.tz[m]), y = P.altura(t.x[m], t.z[m]), en = (d, v, h) => [t.x[m] - t.tz[m] * d + t.tx[m] * v, y + h, t.z[m] + t.tx[m] * d + t.tz[m] * v];
  return t.portico = { m, w, giro, en, ...arco((d, h) => en(d, 0, h), giro, { sep: w + .7, grueso: .9, alto: 8, viga: 5.19, canto: 2.75, fondo: 1.38, masa: .07 }) };
}
/** Farolillos de los atajos con la boca abierta: { a, e, w, l, alto, p } por cada lado de la boca */
export function farolillos(t) {
  return t.farolillos ||= t.atajos.filter(a => !(t.plano && tapado(a))).flatMap(a => { const e = Math.min(a.n - 4, a.entra + 2), w = a.ancho[e] / 2 + (a.tierra ? .5 : .75); return [-1, 1].map(l => {
    const alto = l === a.lado && !a.tierra ? 3.1 : 1.05, x = a.x[e] - a.tz[e] * l * w, z = a.z[e] + a.tx[e] * l * w, y = t.plano ? t.plano.altura(x, z) : a.y[e], G = grupo(x, y, z); return { a, l, alto, p: pieza(G, 'farolillo', C(.07, alto + .2, alto > 2 ? .012 : .005, alto > 2 ? 'metal' : 'madera', alto > 2), x, y + alto / 2, z, q0(Math.atan2(a.tx[e], a.tz[e]))) }; }); });
}
/** Arcos de los radares y las puertas. S: { x, y, z, tx, tz, ancho }. El último no se levanta: ya está el pórtico de meta */
export const arcosDePrueba = S => S.arcos ||= S.map((q, k) => k === S.length - 1 ? null : arco((d, h) => [q.x - q.tz * d, q.y + h, q.z + q.tx * d], Math.atan2(q.tx, q.tz), { sep: q.ancho / 2 + .9, grueso: .5, alto: 6.4, viga: 6.4, canto: 1, fondo: .5 }));

/**
 * Lo de los sitios de la calle: { grupos, macizos }. Se cae lo ligero: arcos, conos, bidones, banderas. Los toldos y lo gordo de las tiendas aguantan.
 * grupos: [{ G, x, z }], para volver a levantarlos cuando no los ves
 */
export function obrasDeSitios(P, sitios, caja) {
  const grupos = [], macizos = [];
  for (const s of sitios) {
    const y = P.altura(s.x, s.z), sn = Math.sin(s.rumbo), co = Math.cos(s.rumbo), cae = -Math.atan((P.altura(s.x + sn * 5, s.z + co * 5) - P.altura(s.x - sn * 5, s.z - co * 5)) / 10), c = Math.cos(cae), e = Math.sin(cae), { partes } = obraDe(s);
    const q = [Math.sin(cae / 2) * Math.cos(s.rumbo / 2), Math.cos(cae / 2) * Math.sin(s.rumbo / 2), -Math.sin(cae / 2) * Math.sin(s.rumbo / 2), Math.cos(cae / 2) * Math.cos(s.rumbo / 2)], de = (x, v, z) => { const Y = v * c - z * e, Z = v * e + z * c; return [s.x + x * co + Z * sn, y + Y, s.z - x * sn + Z * co]; };
    // Cada viga cae con los postes que la sujetan; lo demás, cada cosa por su lado
    const vigas = partes.filter(p => p.viga && !p.maciza).map(v => ({ v, G: grupo(s.x, y, s.z) })); for (const p of partes) {
      const [X, Y, Z] = de(p.x, p.y, p.z); p.p = null; if (p.maciza) { for (const k of p.cajas) { const [X, , Z] = de((k.x0 + k.x1) / 2, 0, (k.z0 + k.z1) / 2); macizos.push({ ...caja(X, Z, s.rumbo, k.x1 - k.x0, k.z1 - k.z0), tope: true }); } continue; } /* caja a caja: bajo el toldo se pasa */
      const de2 = vigas.find(({ v }) => v === p || !p.viga && Math.abs(p.x - v.x) < v.w / 2 + .6 && Math.abs(p.z - v.z) < v.l / 2 + .6), G = de2 ? de2.G : grupo(X, y, Z), fino = Math.max(p.w, p.l) < 1.1, T = p.viga ? B(p.w, p.h, p.l, Math.min(.03, .004 + p.w * p.h * p.l * .02), 'metal') : p.h > 1.8 && fino ? C(Math.max(p.w, p.l) / 2, p.h, .045, 'metal', true) : p.h > .55 && fino ? C(Math.max(p.w, p.l) / 2, p.h, Math.min(.03, .004 + p.w * p.h * p.l * .04), p.h < .8 ? 'goma' : 'metal') : B(p.w, p.h, p.l, Math.min(.05, .003 + p.w * p.h * p.l * .03), 'metal');
      p.p = pieza(G, p.viga ? 'dintel' : T.poste ? 'mastil' : 'trasto', T, X, Y, Z, q); if (!de2) grupos.push({ G, x: s.x, z: s.z });
    }
    for (const { G } of vigas) grupos.push({ G, x: s.x, z: s.z });
  }
  return { grupos, macizos };
}

/** Todo lo que hay de pie en este trazado, por grupos */
export function obrasDe(t) {
  const P = t.plano; if (!P) return []; const L = deCiudad(P); if (t.paseo || !t.x) return L; return [...L, portico(t).grupo, ...farolillos(t).map(f => f.p.g)];
}

// --- Rocas: el mismo sorteo para verlas y para chocar con ellas ------------------------------------------
// Rocas por cada 2 m de orilla y zona
const CUANTAS = { pinar: { montana: .16, costa: .10, tunel: .1 }, niebla: { montana: .22, ciudad: .05 }, malpais: { lava: .62, montana: .50, costa: .30, ciudad: .04, tunel: .3 } };
/** [{ x, y, z, T tamaño, e metros al borde, f forma 0..1, giro, al alto, i, tono }] */
export function sortearRocas(t, altura, cabe) {
  const r = azar(555), K = CUANTAS[t.ficha.paisaje], L = [];
  for (let i = 0; i < t.n; i++) for (const lado of [-1, 1]) {
    const zona = ZONAS[t.zona[i]]; if (r() > (K[zona] || 0)) continue;
    const cerca = r() < .5, e = cerca ? 2.6 + r() * 9 : 10 + r() ** 1.6 * 90, d = lado * (t.ancho[i] / 2 + e), x = t.x[i] - t.tz[i] * d, z = t.z[i] + t.tx[i] * d, T = (cerca ? .35 + r() ** 3 * 1.5 : .7 + r() ** 2.4 * 3.4) * (.6 + ruido(x / 40, z / 40) * .9); if (e < T * 2.1 + 1.6 || (T > .9 && zona === 'ciudad') || !cabe(x, z, T, 1.2)) continue;
    const y = altura(x, z); if (y < -.5) continue; L.push({ x, y, z, T, e, f: r(), giro: r() * 6.283, al: T * (.7 + r() * .5), i, tono: .78 + r() * .4 });
  }
  return L;
}

const TIPO = { cumbre: 'montana', pago: 'montana', pinar: 'montana', autopista: 'montana', norte: 'costa', costa: 'costa', sur: 'costa', aero: 'costa', lava: 'lava', circuito: 'costa' };
export const FICHA_MONTE = { mate: true, nombre: 'afueras', ciudad: true, paisaje: 'pinar', cebras: [] };
// Las carreteras de fuera como si fueran un solo trazado abierto: sirve a la hierba y a las rocas
export function hiloDeAfueras(plano, paso = 8) {
  const A = plano.afueras, t = { ficha: FICHA_MONTE, paso, abierta: true, x: [], y: [], z: [], tx: [], tz: [], ancho: [], peralte: [], zona: [], atajos: [], junto: (x, z, m = 0) => A.borde(x, z) < m + .8 || plano.enCiudad(x, z) > 0 };
  for (const c of A.calles) { if (c.tierra || c.via === 'pista') continue; for (let s = c.corte[0]; s < c.largo - c.corte[1]; s += paso) { const p = plano.puntoCalle(c, s); if (A.enPuente(c, [p.x, p.z])) continue; t.x.push(p.x); t.z.push(p.z); t.y.push(plano.altura(p.x, p.z)); t.tx.push(p.tx); t.tz.push(p.tz); t.ancho.push(c.w); t.peralte.push(0); t.zona.push(ZONAS.indexOf(c.zona === 'autopista' ? 'ciudad' : TIPO[c.zona])); } }
  t.n = t.x.length; return t;
}
/** Las rocas de fuera de la ciudad. Las que quedan a mano son macizas: `guardar` las mete en la reja de choques */
export function rocasDeAfueras(P, guardar, caja) {
  const cabe = (x, z, r) => P.en(x, z) === 4 && P.afueras.borde(x, z) > r + 1.6 && !(P.cerca(x, z) || []).some(b => hip(b.x - x, b.z - z) < hip(b.hx, b.hz) + r), L = sortearRocas(hiloDeAfueras(P), P.altura, cabe);
  for (const q of L) q.tono *= 1 - .66 * colada(q.x, q.z); /* basalto en el malpaís */ for (const q of L) if (q.T > .5) guardar({ ...caja(q.x, q.z, q.giro, q.T * 1.4, q.T * 1.4), m: -1, fuera: true, roca: true }); return L;
}
/** Las piedras sueltas, que no paran a nadie pero hacen saltar el coche: se buscan por casillas de 4 m */
export function cantosDe(P) { if (P.cantos) return P.cantos; const M = new Map(); for (const q of P.rocas) if (q.T <= .5) { const k = Math.floor(q.x / 4) * 8192 + Math.floor(q.z / 4); if (!M.has(k)) M.set(k, []); M.get(k).push(q); } return P.cantos = M; }
/** Norays del borde del muelle: dónde están. Los comparten el dibujo y el choque */
export const noraysDe = (D, en) => { const L = []; for (let u = -.4; u < D.nx + .4; u += .062) { const a = D.base(u - .02, D.nz), b = D.base(u + .02, D.nz), l = hip(b[0] - a[0], b[1] - a[1]), p = D.base(u, D.nz), x = p[0] - (b[1] - a[1]) / l * 26, z = p[1] + (b[0] - a[0]) / l * 26; if (en(x, z) >= 2) L.push([x, z]); } return L; };
/** Grúas del muelle: en qué columna del plano está cada una, y las patas que pisan tierra */
export const GRUAS = [.7, 2.1, 3.5, 4.6, 5.6];
export const patasDeGrua = D => GRUAS.flatMap(u => { const a = D.base(u - .02, D.nz), b = D.base(u + .02, D.nz), l = hip(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l, p = D.base(u, D.nz); return [-7.6, 7.6].map(v => ({ x: p[0] - tz * 19 + tx * v, z: p[1] + tx * 19 + tz * v, g: Math.atan2(tx, tz) })); });
