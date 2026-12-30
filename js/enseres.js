// Lo que hay a pie de calle y en el monte (bancos, macetones, setos, tabaibas, piedras...) lo reparte y lo dibuja kit.js alrededor de la cámara.
// Aquí se decide qué pesa cada cosa y se le da cuerpo cuando un coche se acerca: en pie no cuesta nada. Sin gráficos.
import { B, C, grupo, pieza } from './obras.js';

/** masa y clase de sonido; cil: cilindro; poste: cede por la base; mata: no cuenta para la racha */
export const ENSERES = {
  banco: { masa: .022, clase: 'madera' }, maceton: { masa: .034, clase: 'piedra', cil: true }, armario: { masa: .045, clase: 'metal' }, veladores: { masa: .012, clase: 'metal' }, horquillas: { masa: .020, clase: 'metal' }, cubos: { masa: .022, clase: 'goma' }, cajas: { masa: .012, clase: 'madera' }, tablon: { masa: .005, clase: 'madera', tipo: 'pizarra' },
  farolin: { masa: .035, clase: 'metal', cil: true, r: .10, poste: true }, seto: { masa: .030, clase: 'paja' }, jardinera: { masa: .11, clase: 'piedra' },
  tabaiba: { masa: .010, clase: 'paja', mata: true }, cardon: { masa: .028, clase: 'paja', mata: true }, aulaga: { masa: .005, clase: 'paja', mata: true }, retama: { masa: .008, clase: 'paja', mata: true }, pitera: { masa: .018, clase: 'paja', mata: true }, tunera: { masa: .020, clase: 'paja', mata: true }, helecho: { masa: .0045, clase: 'paja', mata: true }, piedras: { masa: .026, clase: 'piedra', mata: true },
};
/** Escaleras y andenes: no se rompen, son obra */
export const FIJOS = new Set(['rellano', 'peldanosD', 'peldanosI']);

const CELDA = 8, clave = (i, j) => i * 65536 + j, revuelto = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };

/**
 * caja(k): lo que ocupa el modelo de una clase, { c: [x, y, z] centro, h: [x, y, z] mitades }.
 * Cada cosa es { k, l, q }: su clase y dónde está su matriz (l.M, de 16 en 16). `cambia` avisa al dibujo de que hay algo en marcha
 */
export function crearEnseres(caja) {
  const celdas = new Map(), medidas = new Map(), a = {
    version: 0, tocados: [], E: null,
    /** Da de alta las cosas de un sitio recién vestido y las devuelve */
    alta(l, k) { const L = []; for (let q = 0; q < l.n; q++) { const o = { k, l, q, p: null, va: false }, m = q * 16, i = clave(Math.floor(l.M[m + 12] / CELDA), Math.floor(l.M[m + 14] / CELDA)); if (!celdas.has(i)) celdas.set(i, []); celdas.get(i).push(o); o.i = i; L.push(o); } a.version++; return L; },
    baja(L) { for (const o of L) { const C = celdas.get(o.i), n = C.indexOf(o); if (n >= 0) C.splice(n, 1); if (!C.length) celdas.delete(o.i); a.quitar(o); } a.version++; },
    quitar(o) { if (!o.p) return; if (o.p.caja) o.p.caja.suelto = false; a.E?.segar(o.p); o.p = null; o.va = false; },
    /** Otra carrera: todo vuelve a su sitio */
    estrenar(E) { if (a.E === E) return; for (const C of celdas.values()) for (const o of C) { o.p = null; o.va = false; } a.E = E; a.tocados.length = 0; a.version++; },
    /** Da cuerpo a lo que rodea a un coche */
    rodear(c, plano, t) {
      const i = Math.floor(c.x / CELDA), j = Math.floor(c.z / CELDA), k = clave(i, j); if (c.enseresEn === k && c.enseresDe === a.version) return; c.enseresEn = k; c.enseresDe = a.version;
      for (let u = i - 1; u <= i + 1; u++) for (let v = j - 1; v <= j + 1; v++) { const C = celdas.get(clave(u, v)); if (C) for (const o of C) if (!o.p) FIJOS.has(o.k) ? asentar(o, plano) : dar(o, plano, t); }
    },
  };
  const medir = k => { let m = medidas.get(k); if (!m) medidas.set(k, m = caja(k)); return m; };
  function sitio(o) { const { M } = o.l, m = o.q * 16, g = Math.atan2(-M[m + 2], M[m]), sx = Math.hypot(M[m], M[m + 2]), sy = M[m + 5], sz = Math.hypot(M[m + 8], M[m + 10]), { c, h } = medir(o.k), u = c[0] * sx, v = c[2] * sz, co = Math.cos(g), se = Math.sin(g); return { g, c: [u, c[1] * sy, v], h: [h[0] * sx, h[1] * sy, h[2] * sz], x: M[m + 12] + u * co + v * se, y: M[m + 13] + c[1] * sy, z: M[m + 14] - u * se + v * co }; }
  function dar(o, plano, t) {
    const F = ENSERES[o.k], S = sitio(o), [hx, hy, hz] = S.h, e = Math.min(1.6, Math.max(.5, hy / medir(o.k).h[1])), masa = F.masa * (F.mata ? e * e : 1), T = F.cil ? C(F.r || Math.min(hx, hz), hy * 2, masa, F.clase, !!F.poste) : B(hx * 2, hy * 2, hz * 2, masa, F.clase);
    const p = pieza(grupo(S.x, S.y - hy, S.z, !!F.mata), F.tipo || o.k, T, S.x, S.y, S.z, [0, Math.sin(S.g / 2), 0, Math.cos(S.g / 2)]); p.tinte = revuelto(S.x, S.z); p.k = 1e6 + Math.floor(p.tinte * 1e6); p.enser = o; p.via = plano ? null : t; p.i = -1; o.c = S.c; o.p = p;
    if (plano) { const L = plano.cerca(S.x, S.z); if (L) for (const b of L) if (b.blanda && !b.poste && Math.abs(b.x - S.x) < .7 && Math.abs(b.z - S.z) < .7) p.caja = b; }
    a.E.brotar(p);
  }
  // Las escaleras se meten en la reja de lo macizo la primera vez que alguien pasa cerca, y ahí se quedan
  function asentar(o, plano) { o.p = FIJO; if (!plano?.guardar) return; const S = sitio(o), hechas = plano.escaleras ||= new Set(), k = Math.round(S.x * 4) + ',' + Math.round(S.z * 4); if (hechas.has(k)) return; hechas.add(k); plano.cerca(S.x, S.z); plano.guardar({ ...plano.caja(S.x, S.z, S.g, S.h[0] * 2, S.h[2] * 2), m: -1, escalera: true }); }
  return a;
}
const FIJO = { caja: null };
