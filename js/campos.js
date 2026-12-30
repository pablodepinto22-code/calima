// Campos de flores y tendido eléctrico de los caminos de la isla: dónde van y qué ocupan. Sin gráficos.
import { azar } from './ruido.js';
import { hipo } from './hipo.js';

const hip = hipo, PASO = 8, FINO = 4, CEL = 24, DESDE = 5.6, HONDO = 92;
/** Color de cada bancal, en luz lineal */
export const VERDE = [.105, .165, .045], FLORES = { rosa: [.58, .085, .22], palo: [.66, .37, .44], malva: [.28, .13, .44], violeta: [.135, .072, .36], lila: [.43, .29, .56], sol: [.70, .43, .035], naranja: [.69, .25, .030], grana: [.46, .040, .050], nata: [.70, .67, .59] };
// Qué se cultiva en cada comarca, de la carretera hacia dentro, y cuánto
const MEZCLAS = { pago: ['violeta', 'rosa', 'naranja', 'nata', 'grana', 'malva'], cumbre: ['rosa', 'violeta', 'nata', 'grana', 'violeta', 'sol'], pinar: ['violeta', 'rosa', 'nata', 'violeta', 'naranja', 'grana'], costa: ['violeta', 'rosa', 'naranja', 'violeta', 'grana', 'nata'], norte: ['rosa', 'naranja', 'violeta', 'nata', 'grana', 'malva'], sur: ['sol', 'violeta', 'naranja', 'grana', 'nata'], aero: ['sol', 'violeta', 'naranja'] }, TOCA = { pago: .94, cumbre: .74, pinar: .66, costa: .86, norte: .90, sur: .82, aero: .4 };
/** Altura de los bancales sobre el suelo */
export const ALTO_BANCAL = .40;

/** libre(x, z, m): si ahí se puede plantar. Devuelve los campos y cómo preguntar por ellos */
export function crearCampos(P, A, libre) {
  const r = azar(5077), lista = [], casillas = new Map();
  const vale = (x, z, d) => { if (P.en(x, z) !== 4 || A.borde(x, z) < Math.min(90, d) - 2.6 || A.enCaja(x, z, 16)) return false; const y = P.altura(x, z); return y > 5 && hip(P.altura(x + 2, z) - y, P.altura(x, z + 2) - y) < .74 && libre(x, z, 2.2); };
  for (const c of A.calles) {
    if (c.tierra || !MEZCLAS[c.zona] || c.via === 'pista') continue; const w = c.w / 2;
    for (const l of [-1, 1]) for (let s = 22 + r() * 30; s < c.largo - 46;) {
      const L = 90 + r() * 150, hasta = Math.min(c.largo - 18, s + L), va = r() < TOCA[c.zona], C = []; if (!va) { s += L * .6; continue; }
      for (let q = s; q <= hasta; q += PASO) {
        const p = P.puntoCalle(c, q), o = P.puntoCalle(c, Math.min(c.largo, q + PASO)), giro = Math.sin(o.rumbo - p.rumbo) / PASO * -l, tope = giro > 0 ? Math.min(HONDO, .6 / giro - w) : HONDO; let d = DESDE; // por dentro de una curva los bancales se cierran en abanico
        while (d + 3 <= tope && vale(p.x - p.tz * l * (w + d + 3), p.z + p.tx * l * (w + d + 3), d + 3)) d += 3; if (d < DESDE + 6 || !vale(p.x - p.tz * l * (w + DESDE), p.z + p.tx * l * (w + DESDE), DESDE)) { if (C.length < 5) C.length = 0; else break; continue; } C.push([q, d]);
      }
      s = hasta + 14 + r() * 36; if (C.length < 5) continue;
      for (let v = 0; v < 2; v++) { for (let i = 1; i < C.length; i++) C[i][1] = Math.min(C[i][1], C[i - 1][1] + 7); for (let i = C.length - 2; i >= 0; i--) C[i][1] = Math.min(C[i][1], C[i + 1][1] + 7); }
      const M = MEZCLAS[c.zona], k0 = Math.floor(r() * M.length), n = 3 + Math.floor(r() * 3), bandas = [], z = azar(lista.length * 97 + 13); let d = DESDE, k = 0, vv = 2; while (d < HONDO) { const q = M[(k0 + k % n) % M.length], verde = --vv < 0 && z() < .34, a = verde ? 1.6 + z() * 1.6 : (2.6 + r() * (k < 3 ? 1.9 : 4.2) + Math.max(0, d - 40) * .05) * (q === 'nata' ? .62 : 1); /* entre los colores, algún bancal que aún no ha florecido */ bandas.push({ a: d, b: d + a, tono: verde ? VERDE : FLORES[q], verde }); d += a + .55; if (verde) vv = 2; else k++; }
      const campo = { via: c.via, lado: l, w, bandas, columnas: [] }, s0 = C[0][0], s1 = C.at(-1)[0], N = Math.round((s1 - s0) / FINO);
      for (let i = 0; i <= N; i++) { const q = s0 + (s1 - s0) * i / N, f = (q - s0) / PASO, j = Math.min(C.length - 2, Math.floor(f)), p = P.puntoCalle(c, q); campo.columnas.push({ x: p.x, z: p.z, tx: p.tx, tz: p.tz, s: q, fondo: C[j][1] + (C[j + 1][1] - C[j][1]) * Math.min(1, f - j) }); }
      campo.columnas.forEach(o => { o.campo = campo; for (let d2 = 0; d2 < o.fondo + 8; d2 += 8) { const x = o.x - o.tz * l * (w + d2), z = o.z + o.tx * l * (w + d2); for (const [u, v] of [[-6, -6], [6, -6], [6, 6], [-6, 6]]) { const t = Math.floor((x + u) / CEL) * 4096 + Math.floor((z + v) / CEL), S = casillas.get(t); if (!S) casillas.set(t, [o]); else if (S.at(-1) !== o && !S.includes(o)) S.push(o); } } });
      lista.push(campo);
    }
  }
  const donde = (x, z, m = 0) => { const S = casillas.get(Math.floor(x / CEL) * 4096 + Math.floor(z / CEL)); if (!S) return null; let mejor = null, u0 = FINO / 2 + 1.4 + m; for (const o of S) { const dx = x - o.x, dz = z - o.z, u = Math.abs(dx * o.tx + dz * o.tz); if (u >= u0) continue; const d = (dz * o.tx - dx * o.tz) * o.campo.lado - o.campo.w; if (d > DESDE - m && d < o.fondo + m) { u0 = u; mejor = o; mejor.d = d; } } return mejor; };
  return {
    lista,
    /** Si el punto cae en un campo o a menos de `m` metros */
    ocupa(x, z, m = 0) { return !!donde(x, z, m) || !!this.vinas?.ocupa(x, z, m); },
    /** Lo mismo, solo con las flores */
    florece: (x, z, m = 0) => !!donde(x, z, m), vinas: null,
    /** Bancal en el que está el punto, o null; en los surcos no hay */
    bancal(x, z) { const o = donde(x, z); if (!o) return null; for (const b of o.campo.bandas) if (o.d >= b.a && o.d < b.b) return b.b < o.fondo && !b.verde ? b : null; return null; },
  };
}

// --- Viñas del malpaís, como en La Geria: hoyos en el picón al tresbolillo, cada uno con su murete en media luna contra el alisio ---
const HOYO = 6.2, FILA = 5.4, ALISIO = -.785;
/** negro(x, z): cuánta colada hay. Devuelve las viñas, cada una con sus hoyos, y cómo preguntar si un punto cae en una */
export function crearVinas(P, A, libre, negro) {
  const r = azar(6121), lista = [], celdas = new Map(), cerca = (x, z, d) => { const n = Math.ceil(d / 8), a = Math.floor(x / 8), b = Math.floor(z / 8); for (let i = a - n; i <= a + n; i++) for (let j = b - n; j <= b + n; j++) { const S = celdas.get(i * 4096 + j); if (S) for (const h of S) if (hip(h.x - x, h.z - z) < d) return true; } return false; };
  const vale = (x, z) => { if (P.en(x, z) !== 4 || A.borde(x, z) < 7.6 || A.enCaja(x, z, 12) || negro(x, z) < .55 || cerca(x, z, 4.7)) return false; const y = P.altura(x, z); return y > 5 && hip(P.altura(x + 2, z) - y, P.altura(x, z + 2) - y) / 2 < .52 && libre(x, z, 2.6); };
  for (const c of A.calles) {
    if (c.tierra || c.zona !== 'lava') continue;
    for (const l of [-1, 1]) for (let s = 18 + r() * 40; s < c.largo - 40;) {
      const hasta = Math.min(c.largo - 16, s + 70 + r() * 90), n = 4 + Math.floor(r() * 4), va = r() < .74, hoyos = [];
      if (va) for (let k = 0; k < n; k++) for (let q = s + (k % 2) * HOYO / 2; q < hasta; q += HOYO) {
        const p = P.puntoCalle(c, q + (r() - .5) * .7, l * (c.w / 2 + 9.2 + k * FILA + (r() - .5) * .7)), g = ALISIO + (r() - .5) * .5, e = .86 + r() * .28, cepa = r(); if (!vale(p.x, p.z)) continue;
        const h = { x: p.x, z: p.z, g, s: e, cepa }, t = Math.floor(p.x / 8) * 4096 + Math.floor(p.z / 8); hoyos.push(h); if (!celdas.has(t)) celdas.set(t, []); celdas.get(t).push(h);
      }
      if (hoyos.length > 5) lista.push(hoyos); s = hasta + 16 + r() * 60;
    }
  }
  return { lista, ocupa: (x, z, m = 0) => cerca(x, z, 3.6 + m), en: (x, z, d) => { const a = Math.floor(x / 8), b = Math.floor(z / 8); for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) { const S = celdas.get(i * 4096 + j); if (S) for (const h of S) if (hip(h.x - x, h.z - z) < d) return h; } return null; } };
}

// --- Postes de madera con sus cables, a un lado de la carretera ---
const VANO = 44, CON_LUZ = new Set(['cumbre', 'pinar', 'costa', 'pago', 'norte', 'sur', 'lava', 'aero']);
/** Devuelve líneas de postes: cada una, los que van seguidos */
export function crearTendido(P, A, libre) {
  const lineas = [];
  A.calles.forEach((c, q) => {
    if (c.tierra || !CON_LUZ.has(c.zona) || c.via === 'pista') return; const l = c.via.length % 2 ? 1 : -1, n = Math.max(1, Math.round((c.largo - 30) / VANO)); let L = [];
    const echa = () => { if (L.length > 1) lineas.push(L); L = []; };
    for (let k = 0; k <= n; k++) {
      let sitio = null; for (const e of [0, 4, -4, 8, -8]) { const s = Math.max(6, Math.min(c.largo - 6, 15 + (c.largo - 30) * k / n + e)); for (const d of [4.7, 5.6, 7]) { const p = P.puntoCalle(c, s, l * (c.w / 2 + d)); if (P.en(p.x, p.z) === 4 && A.borde(p.x, p.z) > d - .9 && !A.enCaja(p.x, p.z, 6) && P.altura(p.x, p.z) > 3 && libre(p.x, p.z, .9)) { sitio = { x: p.x, z: p.z, y: P.altura(p.x, p.z), rumbo: p.rumbo, q }; break; } } if (sitio) break; }
      if (!sitio || L.length && hip(sitio.x - L.at(-1).x, sitio.z - L.at(-1).z) > VANO * 1.7) echa(); if (sitio) L.push(sitio);
    } echa();
  });
  for (const L of lineas) L.forEach((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)]; p.giro = Math.atan2(b.x - a.x, b.z - a.z); }); // cada poste mira a la bisectriz de sus dos vanos
  return lineas;
}
