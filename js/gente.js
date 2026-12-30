// Personas realistas: un cuerpo humano de verdad con su piel, su pelo y su ropa puestos encima. Los recursos los prepara scripts/recursos/gente.py.
// Cada pieza (pelo, chaqueta, botas, cejas) guarda a qué puntos del cuerpo va cogida, así que se ajusta sola a cualquier figura y a cualquier gesto.
import { BufferAttribute, BufferGeometry, CanvasTexture, DataTexture, FloatType, LinearMipmapLinearFilter, NearestFilter, RGBAFormat, SRGBColorSpace } from './three.min.js';
import { adornos, H, HUESOS, lin, pieza } from './persona-malla.js';

let D = null; export const hayGente = () => !!D;
/** El color de una tela de verdad: el de la ficha, menos vivo */
const tejido = c => { const q = lin(c), l = q[0] * .3 + q[1] * .59 + q[2] * .11; return q.map(v => (l + (v - l) * .80) * .64); };
const acotar = (v, a, b) => Math.min(b, Math.max(a, v)), sua = (a, b, x) => { const t = acotar((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export async function leerGente(crudo) {
  const b = await new Response(new Blob([crudo]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(b).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), T = { Int16: Int16Array, Uint16: Uint16Array, Uint8: Uint8Array, Float32: Float32Array };
  const de = k => { const q = J.dir[k]; return q && new T[q[1]](b, 4 + n + q[0], q[2]); };
  // De los 53 huesos con que se posa el cuerpo a los que mueve el juego
  const A = J.huesos.map(k => { const l = k.endsWith('_l'), s = k.replace(/_[lr]$/, ''); if (k === 'head') return H.CABEZA; if (s === 'upperarm') return l ? H.BRAZO_I : H.BRAZO_D; if (k === 'index_01_r') return H.DEDO; if (/^index_0[23]_r$/.test(k)) return H.YEMA; if (/^(lowerarm|hand|index|middle|ring|pinky|thumb)/.test(s)) return l ? H.ANTE_I : H.ANTE_D; return /^(neck|spine_0[23]|clavicle)/.test(s) ? H.PECHO : H.CADERA; });
  D = { ...J, de, hueso: de('hueso'), peso: de('peso'), a: A }; return D;
}
/** Los dedos, para los guantes que los dejan al aire */
const esDedo = k => /^(index|middle|ring|pinky)_0[123]|^thumb_0[23]/.test(D.huesos[k]);

// --- Un cuerpo ------------------------------------------------------------------------
const cuerpos = new Map();
function cuerpo(R) {
  const id = R.cuerpo + '|' + (R.sumas || []).join(); let c = cuerpos.get(id); if (c) return c; const q = D.de('c:' + R.cuerpo), P = new Float32Array(q.length); for (let i = 0; i < P.length; i++) P[i] = q[i] * D.paso;
  for (const s of R.sumas || []) { const i = D.de(`s:${s}:i`), d = D.de(`s:${s}:d`); for (let k = 0; k < i.length; k++) for (let j = 0; j < 3; j++) P[i[k] * 3 + j] += d[k * 3 + j] * D.paso; }
  if (cuerpos.size > 6) cuerpos.delete(cuerpos.keys().next().value); cuerpos.set(id, c = { P, M: D.de('m:' + R.cuerpo), i: D.cuerpos[R.cuerpo] }); return c;
}
let gestos = null; // lo que mueve cada gesto, por punto del cuerpo
const deGestos = () => gestos ||= D.gestos.map(g => { const i = D.de(`g:${g}:i`), d = D.de(`g:${g}:d`), T = new Float32Array(D.n * 3); for (let k = 0; k < i.length; k++) for (let j = 0; j < 3; j++) T[i[k] * 3 + j] = d[k * 3 + j] * D.paso; return T; });

/** A qué distancia del centro queda la superficie de la cabeza en cada dirección, con los puntos p[desde..hasta] */
function contorno(p, desde, hasta, cy, cz, suelo) {
  const NA = 40, NB = 20, R = new Float32Array(NA * NB); for (let k = desde * 3; k < hasta * 3; k += 3) { const x = p[k], y = p[k + 1] - cy, z = p[k + 2] - cz, r = Math.hypot(x, y, z); if (y < suelo || r > .30) continue; const i = Math.floor((Math.atan2(x, z) / Math.PI / 2 + .5) * NA) % NA, j = Math.min(NB - 1, Math.floor((Math.asin(y / r) / Math.PI + .5) * NB)); R[j * NA + i] = Math.max(R[j * NA + i], r); }
  for (let v = 0; v < 12; v++) { const A = R.slice(); for (let j = 0; j < NB; j++) for (let i = 0; i < NA; i++) if (!A[j * NA + i]) { let s = 0, n = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = A[acotar(j + b, 0, NB - 1) * NA + (i + a + NA) % NA]; if (q) { s += q; n++; } } if (n) R[j * NA + i] = s / n; } }
  const A = R.slice(); for (let j = 0; j < NB; j++) for (let i = 0; i < NA; i++) { let s = A[j * NA + i] * 2; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) s += A[acotar(j + b, 0, NB - 1) * NA + (i + a + NA) % NA]; R[j * NA + i] = s / 6; }
  return (x, y, z) => { const r = Math.hypot(x, y, z) || 1e-6, u = (Math.atan2(x, z) / Math.PI / 2 + .5) * NA - .5, v = acotar((Math.asin(acotar(y / r, -1, 1)) / Math.PI + .5) * NB - .5, 0, NB - 1), i = Math.floor(u), j = Math.floor(v), q = (a, b) => R[Math.min(NB - 1, b) * NA + (a + NA) % NA], fu = u - i, fv = v - j; return (q(i, j) * (1 - fu) + q(i + 1, j) * fu) * (1 - fv) + (q(i, j + 1) * (1 - fu) + q(i + 1, j + 1) * fu) * fv; };
}
/** Capucha de tela real: cae sobre hombros y cuello con pliegues orgánicos, forro oscuro y cordones con herretes */
function capuchaReal(o, cy, cz, yb, A, pecho, conMat) {
  const PI = Math.PI, arco = (s, t, g = 0) => {
    const w = (.098 + g) * Math.sqrt(Math.max(.02, 1 - .94 * t ** 3.1));
    const alto = cy + .123 + g - .084 * t ** 3;
    const z = cz + .090 - .218 * Math.sin(t * PI / 2) + .015 * Math.sin(t * PI);
    const yc = cy + .018 - .026 * t;
    let x, y, l = 0;
    if (s < .28 || s > .72) {
      const q = s < .28 ? s / .28 : (1 - s) / .28, lado = s < .28 ? -1 : 1, e = q * q * (3 - 2 * q);
      // Base acampanada que abraza el cuello y los hombros sin flotar
      const baseFlare = (1 - e) * (.032 + .024 * t);
      const wb = w * .90 + baseFlare;
      x = lado * (wb + (w - wb) * e);
      y = yb + (yc - yb) * q;
      l = -.024 * (1 - e) * (1 - t) + .014 * (1 - e) * t;
    } else {
      const f = (s - .28) / .44 * PI;
      x = -w * Math.cos(f);
      y = yc + (alto - yc) * Math.sin(f) ** .90;
    }
    const pl = (.0032 * Math.sin(t * 15 + s * 11) + .0018 * Math.sin(t * 27 - s * 7)) * sua(.08, .48, t);
    return [x * (1 + pl * 3.5), y + pl, z + l];
  };
  pieza.con(o, H.CABEZA, [0, 0, 0], (x, y) => [H.PECHO, sua(cy - .072, yb + .012, y)]);
  conMat(TIPO.TELA, () => {
    o.brillo = .05;
    pieza.piel(o, 44, 22, (u, w) => arco(u, w), (x, y, z, u, v) => {
      const shade = .90 + .10 * Math.sin(v * 15 + u * 11) * sua(.1, .5, v) - .12 * sua(cy - .06, yb, y);
      return A.map(c => c * shade);
    }, { abierta: true });
    pieza.piel(o, 34, 15, (u, w) => arco(1 - u, w, -.0045), A.map(v => v * .24), { abierta: true }); // forro oscuro interior
    const L = []; for (let k = 0; k <= 44; k++) L.push([...arco(k / 44, 0, -.001), .0070, .0042]);
    pieza.tubo(o, L, A.map(v => v * .76), { nu: 8, eje: [0, 0, 1] }); // dobladillo cosido fino
  });
  // Cordones del cuello cayendo sobre el pecho con herretes metálicos
  if (pecho) {
    pieza.con(o, H.PECHO, [0, 0, 0]);
    const cord = A.map(v => Math.min(1, v * .52 + .02));
    for (const l of [-1, 1]) {
      const yTop = yb + .022, pts = [0, .35, .7, 1].map(t => {
        const x = l * (.028 + .005 * Math.sin(t * 2.4)), y = yTop - .125 * t, q = pecho(x, y);
        return [q[0], q[1], q[2] + .006 + .002 * (1 - t), .0026];
      });
      conMat(TIPO.TELA, () => { o.brillo = .05; pieza.tubo(o, pieza.curva(pts, 3), cord, { nu: 6 }); });
      const fin = pts[pts.length - 1];
      conMat(TIPO.METAL, () => { o.brillo = .88; pieza.tubo(o, [[fin[0], fin[1] + .003, fin[2], .0030], [fin[0], fin[1] - .014, fin[2], .0028]], pieza.METAL, { nu: 6 }); });
    }
  }
}
/** Casco integral GT3: calota aerodinámica con alerón trasero, barbillera angulosa, visera iridio con junta de goma y herrajes metálicos */
function cascoIntegral(o, cy, cz, color, viva, conMat) {
  const { bola, tubo } = pieza, PI = Math.PI, GOMA = [.016, .016, .018], OSC = [.010, .010, .012], ACERO = [.24, .25, .28];
  const P = (a, b, g = 0) => {
    const s = Math.sin(b), c = Math.cos(b), f = Math.max(0, Math.cos(a)), back = Math.max(0, -Math.cos(a));
    const baja = sua(-.02, -.76, s), men = baja * f * f;
    // Arista aerodinámica en la mandíbula y discreto alerón trasero GT3
    const chine = .0055 * Math.exp(-(((b + .44) / .16) ** 2)) * f;
    const spoiler = .013 * back * back * Math.exp(-(((b - .34) / .24) ** 2));
    return [
      Math.sin(a) * c * (.126 + g + chine * .6) * (1 - .11 * baja),
      cy + .018 + s * (.146 + g) - .012 * men + .004 * spoiler,
      cz + .004 + Math.cos(a) * c * (Math.cos(a) > 0 ? .148 + .026 * men + chine : .156 - .018 * baja + spoiler) + (Math.cos(a) > 0 ? g : -g) * Math.abs(Math.cos(a))
    ];
  };
  const borde = t => { const c = Math.cos(t), s = Math.sin(t); return [Math.sign(c) * Math.abs(c) ** (1 / 1.8) * 1.16, .105 + Math.sign(s) * Math.abs(s) ** (1 / 1.55) * .355]; };
  // Calota pintada con laca automotriz (TIPO.CRISTAL)
  conMat(TIPO.CRISTAL, () => {
    o.brillo = .94;
    pieza.piel(o, 56, 36, (u, w) => P((u - .5) * PI * 2, -1.02 + (PI / 2 + 1.02) * w), color);
    // Doble franja deportiva con ribete oscuro fino siguiendo la calota
    for (const l of [-1, 1]) {
      const L = [], L2 = [];
      for (let k = 0; k <= 24; k++) {
        const t = k / 24, b = .50 + t * (PI - .92), at = b > PI / 2, q = P(at ? PI : 0, at ? PI - b : b, .0014);
        L.push([l * (.022 - .005 * t), q[1], q[2], .0095, .0015]);
        L2.push([l * (.034 - .006 * t), q[1], q[2], .0024, .0013]);
      }
      tubo(o, L, viva, { nu: 8, eje: [1, 0, 0] });
      tubo(o, L2, OSC, { nu: 6, eje: [1, 0, 0] });
    }
    // Visera ahumada iridio curva de alto brillo
    o.brillo = 1.0;
    pieza.piel(o, 44, 10, (u, w) => { const [a, b] = borde(-u * PI * 2); return P(a * w, .105 + (b - .105) * w, .0048 + .0045 * (1 - w * w)); }, [.024, .019, .015], { abierta: true });
  });
  // Collarete inferior acolchado de piel y junta perimetral de goma de la visera
  conMat(TIPO.CUERO, () => {
    o.brillo = .32;
    pieza.piel(o, 48, 5, (u, w) => {
      const q = P((u - .5) * PI * 2, -1.02);
      const bulge = .008 * Math.sin(w * PI);
      return [q[0] * (1 - .18 * w), q[1] + .002 - .014 * Math.sin(w * PI), cz + (q[2] - cz) * (1 - .18 * w) + bulge * .3];
    }, GOMA);
    const L = []; for (let k = 0; k <= 44; k++) { const [a, b] = borde(k / 44 * PI * 2); L.push([...P(a, b, .0036), .0036]); }
    tubo(o, L, GOMA, { nu: 6, eje: [0, 0, 1] });
    // Fondo oscuro plano y rebajado de la toma de aire frontal
    pieza.piel(o, 16, 4, (u, w) => {
      const a = (u - .5) * .42, b = -.59 + w * .17;
      return P(a, b, .0016);
    }, OSC, { abierta: true });
  });
  // Herrajes metálicos: pivotes de visera con tornillo, marco y 3 lamas nítidas de ventilación, y tomas superiores
  conMat(TIPO.METAL, () => {
    o.brillo = .88;
    for (const l of [-1, 1]) {
      bola(o, P(l * 1.26, .105, .0035), [.0055, .019, .019], ACERO, { nu: 14, nv: 6 });
      bola(o, P(l * 1.26, .105, .007), [.004, .0075, .0075], pieza.METAL, { nu: 10, nv: 5 });
      bola(o, P(l * .28, .82, .0025), [.015, .0055, .012], ACERO, { gx: -.75, e: .55, nu: 10, nv: 6 });
    }
    // Borde perimetral y 3 lamas horizontales bien definidas en la mentonera
    const rimPts = [[-.22, -.59], [.22, -.59], [.20, -.42], [-.20, -.42], [-.22, -.59]].map(([a, b]) => [...P(a, b, .0034), .0022]);
    tubo(o, rimPts, GOMA, { nu: 6 });
    for (let k = -1; k <= 1; k++) {
      const L = [-.18, -.09, 0, .09, .18].map(a => [...P(a, -.505 + k * .044, .0046), .0022]);
      tubo(o, L, ACERO, { nu: 6, eje: [0, 1, 0] });
    }
  });
}
/** Pañuelo / shemagh de tela plegada alrededor del cuello con caída natural sobre el pecho */
function panueloReal(o, I, pecho, conMat) {
  const A = tejido('#dfc088'), B = tejido('#a67f48'), S = tejido('#6e512c'), [, y0, z0] = I.cuello, PI = Math.PI;
  pieza.con(o, H.PECHO, [0, 0, 0]);
  conMat(TIPO.TELA, () => {
    o.brillo = .06;
    // Capa principal envuelta alrededor del cuello con pliegues diagonales y caída delantera en V
    pieza.piel(o, 44, 16, (u, w) => {
      const a = (u - .5) * PI * 2, f = Math.max(0, Math.cos(a));
      const vDip = -.045 * f * f * (1 - w * .75);
      const rBase = .072 + .034 * (1 - w) + .012 * Math.sin(w * PI) + .010 * f * (1 - w);
      const pl = .0038 * Math.sin(a * 5 + w * 9.5) + .0022 * Math.sin(a * 11 - w * 6);
      const r = rBase + pl;
      const y = y0 - .088 + .108 * w + vDip + .004 * Math.sin(a * 3 + w * 5);
      return [Math.sin(a) * r * 1.04, y, z0 - .006 + Math.cos(a) * r * .98];
    }, (x, y, z, u, v) => {
      const stripe = Math.sin((u * 6 + v * 4.5) * PI * 2);
      const foldSh = .86 + .14 * Math.sin((u * 5 + v * 3) * PI * 2);
      const base = stripe > .65 ? B : v < .14 || v > .88 ? S : A;
      return base.map(c => c * foldSh);
    });
    // Pliegue cruzado superior que cierra limpiamente bajo la barbilla
    pieza.piel(o, 36, 9, (u, w) => {
      const a = (u - .5) * PI * 2, f = Math.max(0, Math.cos(a));
      const r = .078 + .016 * Math.sin(w * PI) + .006 * f + .0028 * Math.sin(a * 7 + w * 6 + 1.4);
      const y = y0 - .036 + .056 * w - .022 * f * (1 - w);
      return [Math.sin(a) * r * 1.03, y, z0 - .004 + Math.cos(a) * r * .98];
    }, (x, y, z, u, v) => (v > .75 ? B : A).map(c => c * (.90 + .10 * Math.cos(u * 14))));
    // Dos puntas planas de tela drapeadas sobre el pecho
    for (const [x0, dx, len, c] of [[-.022, -.024, .185, A], [.024, .022, .145, B]]) {
      pieza.piel(o, 8, 12, (u, w) => {
        const ancho = (.024 + .012 * w) * (1 - .35 * w * w);
        const xc = x0 + dx * w + (u - .5) * 2 * ancho;
        const y = y0 - .065 - len * w;
        const q = pecho(xc, y);
        const cur = Math.sin(u * PI) * .0055 + .0025 * Math.sin(w * 11 + u * 5);
        return [q[0], q[1], Math.min(q[2] + .008 + cur, z0 + .165)];
      }, (x, y, z, u, v) => c.map(val => val * (.84 + .16 * Math.sin(u * PI) * (1 - .18 * v))), { abierta: true });
    }
  });
}
/** Gafas de taller/rally en la frente: copas cilíndricas metálicas, almohadilla de cuero, lentes ámbar curvos y cinta elástica pegada al cráneo */
function gafasFrente(o, craneoR, cy, cz, color, conMat) {
  const PI = Math.PI, CUERO = [.026, .019, .016], ACERO = [.16, .17, .19], CINTA = [.026, .026, .030];
  const LENTE = color.map(v => v * .58 + .02);
  // Posición exacta sobre el hueso frontal pegada al cráneo real
  const enFrente = (dx, dy, dz, off = 0) => {
    const l = Math.hypot(dx, dy, dz) || 1, r = craneoR(dx, dy, dz) + off;
    return [dx / l * r, cy + dy / l * r, cz + dz / l * r];
  };
  for (const l of [-1, 1]) {
    const p0 = enFrente(l * .031, .063, .084, .003);
    const gx = -.42, gy = l * .30;
    const cx = Math.cos(gx), sx = Math.sin(gx), cyg = Math.cos(gy), syg = Math.sin(gy);
    const loc = (lx, ly, lz) => {
      // Rotar en X y luego en Y (YXZ)
      const y1 = ly * cx - lz * sx, z1 = ly * sx + lz * cx;
      return [p0[0] + lx * cyg + z1 * syg, p0[1] + y1, p0[2] - lx * syg + z1 * cyg];
    };
    const cup = (u, w, rScale, z0, z1) => {
      const a = u * PI * 2, rx = .024 * rScale, ry = .0195 * rScale;
      return loc(Math.cos(a) * rx, Math.sin(a) * ry, z0 + (z1 - z0) * w);
    };
    // Almohadilla de cuero pegada a la frente
    conMat(TIPO.CUERO, () => {
      o.brillo = .30;
      pieza.piel(o, 24, 6, (u, w) => cup(u, w, 1.06 + .10 * Math.sin(w * PI), -.005, .008), CUERO);
    });
    // Bisel metálico mecanizado con reborde frontal
    conMat(TIPO.METAL, () => {
      o.brillo = .88;
      pieza.piel(o, 26, 6, (u, w) => cup(u, w, .98 - .04 * w + .05 * Math.exp(-(((w - .88) / .14) ** 2)), .006, .021), ACERO);
    });
    // Lente curvo de cristal reflectante
    conMat(TIPO.CRISTAL, () => {
      o.brillo = 1.0;
      pieza.piel(o, 24, 6, (u, w) => {
        const a = -u * PI * 2, r = w;
        return loc(Math.cos(a) * .0215 * r, Math.sin(a) * .0172 * r, .019 + .0052 * (1 - r * r));
      }, LENTE, { abierta: true });
    });
  }
  // Puente nasal metálico entre ambas copas
  conMat(TIPO.METAL, () => {
    o.brillo = .86;
    const pL = enFrente(-.009, .062, .088, .014), pC = enFrente(0, .064, .090, .016), pR = enFrente(.009, .062, .088, .014);
    pieza.tubo(o, [pL, pC, pR].map(q => [...q, .0026]), ACERO, { nu: 6 });
  });
  // Cinta elástica plana rodeando la cabeza ceñida al cráneo
  conMat(TIPO.TELA, () => {
    o.brillo = .06;
    pieza.piel(o, 44, 3, (u, w) => {
      const a = (u - .5) * PI * 2, dy = .064 - .034 * sua(.45, 2.2, Math.abs(a)) + (w - .5) * .016;
      const dx = Math.sin(a) * .09, dz = Math.cos(a) * .09;
      return enFrente(dx, dy, dz, .0025 + .001 * Math.sin(w * PI));
    }, CINTA);
  });
}
/** Cascos de paddock/comunicación: diadema acolchada, yugos metálicos, orejeras ergonómicas lacadas y micrófono flexible */
function cascosReal(o, craneoR, conPelo, cy, cz, A, B, conMat) {
  const PI = Math.PI, CUERO = B, ACERO = [.24, .26, .29], ESPUMA = [.020, .020, .022];
  const radioCab = (dx, dy, dz) => Math.max(craneoR(dx, dy, dz), conPelo(dx, dy, dz));
  // Diadema acolchada sobre el pelo/cráneo
  const arco = (t, off = 0) => {
    const a = (t - .5) * 2.86; // -1.43 .. +1.43 rad sobre la corona
    const dx = Math.sin(a) * .10, dy = Math.cos(a) * .11, dz = -.010;
    const l = Math.hypot(dx, dy, dz), top = sua(.015, .065, dy);
    const r = (top > .01 ? radioCab(dx, dy, dz) : craneoR(dx, dy, dz)) + .0055 + off;
    return [dx / l * r, cy + dy / l * r, cz + dz / l * r];
  };
  conMat(TIPO.CUERO, () => {
    o.brillo = .32;
    const L = []; for (let k = 0; k <= 28; k++) L.push([...arco(k / 28, .001), .0055, .012]);
    pieza.tubo(o, L, CUERO, { nu: 8, eje: [0, 0, 1] });
  });
  conMat(TIPO.CRISTAL, () => {
    o.brillo = .82;
    const L = []; for (let k = 3; k <= 25; k++) L.push([...arco(k / 28, .0045), .0038, .0105]);
    pieza.tubo(o, L, A, { nu: 8, eje: [0, 0, 1] });
  });
  for (const l of [-1, 1]) {
    const rEar = craneoR(l * .09, -.010, -.008);
    const ex = l * Math.max(.082, rEar + .002), ey = cy - .010, ez = cz - .008;
    // Horquilla metálica uniendo diadema y orejera
    const pTop = arco(l > 0 ? 1 : 0, .001);
    conMat(TIPO.METAL, () => {
      o.brillo = .88;
      pieza.tubo(o, [pTop, [ex + l * .014, ey + .034, ez], [ex + l * .018, ey, ez]].map(q => [...q, .0024]), ACERO, { nu: 6 });
    });
    // Almohadilla de piel apoyada en la oreja
    conMat(TIPO.CUERO, () => {
      o.brillo = .34;
      pieza.bola(o, [ex + l * .005, ey, ez], [.011, .031, .028], CUERO, { e: .82, nu: 14, nv: 10 });
    });
    // Carcasa exterior ergonómica lacada + anillo metálico
    conMat(TIPO.CRISTAL, () => {
      o.brillo = .92;
      pieza.bola(o, [ex + l * .016, ey, ez], [.012, .026, .023], A, { e: .72, nu: 14, nv: 8 });
    });
    conMat(TIPO.METAL, () => {
      o.brillo = .90;
      pieza.aro(o, [ex + l * .022, ey, ez], .015, .0018, ACERO, { gy: PI / 2, nu: 6, n: 18 });
    });
  }
  // Micrófono flexible desde el lado izquierdo hasta la comisura de la boca
  const rL = Math.max(.082, craneoR(.09, -.010, -.008) + .002);
  const micPts = [[rL + .014, cy - .028, cz + .006], [rL + .002, cy - .060, cz + .052], [.046, cy - .066, cz + .088], [.030, cy - .062, cz + .096]];
  conMat(TIPO.METAL, () => {
    o.brillo = .82;
    pieza.tubo(o, pieza.curva(micPts.map(q => [...q, .0020]), 3), [.05, .05, .055], { nu: 6 });
  });
  conMat(TIPO.PUNTO, () => {
    o.brillo = .04;
    const tip = micPts[micPts.length - 1];
    pieza.bola(o, tip, [.0052, .0046, .0075], ESPUMA, { gy: -.5, nu: 10, nv: 6 });
  });
}
/** Gafas (redondas, sol, deporte) ajustadas exactamente sobre los ojos reales y el puente nasal */
function gafasReal(o, I, cy, cz, tipo, color, conMat) {
  const PI = Math.PI, ojoX = Math.abs(I.ojos[0][0]), ojoY = (I.ojos[0][1] + I.ojos[1][1]) * .5, z0 = (I.ojos[0][2] + I.ojos[1][2]) * .5 + .031;
  const pot = (v, e) => Math.sign(v) * Math.abs(v) ** e;
  const frameCol = tipo === 'deporte' ? [.025, .025, .030] : color;
  const rx = tipo === 'redondas' ? .0215 : .0225, ry = tipo === 'redondas' ? .0205 : .016, ex = tipo === 'redondas' ? 2 : 3.2;
  const zCurva = x => z0 - Math.abs(x) ** 2 * 2.1;
  conMat(TIPO.METAL, () => {
    o.brillo = .88;
    if (tipo !== 'deporte') {
      for (const l of [-1, 1]) {
        const L = [];
        for (let k = 0; k <= 26; k++) {
          const t = k / 26 * PI * 2, x = l * (ojoX + .0015) + rx * pot(Math.cos(t), 2 / ex), y = ojoY - .002 + ry * pot(Math.sin(t), 2 / ex);
          L.push([x, y, zCurva(x), .0021]);
        }
        pieza.tubo(o, L, frameCol, { nu: 7, eje: [0, 0, 1] });
      }
      // Puente fino apoyado sobre el tabique nasal
      const px = ojoX - rx + .002;
      pieza.tubo(o, [[-px, ojoY + .001, zCurva(px), .0018], [0, ojoY + .0035, z0 + .001, .0019], [px, ojoY + .001, zCurva(px), .0018]], frameCol, { nu: 6 });
    }
    // Patillas finas hacia las orejas
    const tx = tipo === 'deporte' ? .060 : ojoX + rx + .001;
    for (const l of [-1, 1]) {
      pieza.tubo(o, [[l * tx, ojoY + .002, zCurva(tx) - .002, .0020], [l * .078, ojoY + .003, cz + .046, .0019], [l * .081, ojoY - .002, cz - .004, .0017], [l * .079, ojoY - .015, cz - .022, .0016]], frameCol, { nu: 6 });
    }
  });
  if (tipo === 'sol' || tipo === 'deporte') {
    conMat(TIPO.CRISTAL, () => {
      o.brillo = 1.0;
      if (tipo === 'sol') {
        const tint = [.016, .018, .024];
        for (const l of [-1, 1]) {
          pieza.piel(o, 22, 5, (u, w) => {
            const t = -u * PI * 2, x = l * (ojoX + .0015) + rx * .96 * w * pot(Math.cos(t), 2 / ex), y = ojoY - .002 + ry * .96 * w * pot(Math.sin(t), 2 / ex);
            return [x, y, zCurva(x) + .001 + .0022 * (1 - w * w)];
          }, tint, { abierta: true });
        }
      } else {
        const tint = color.map(v => v * .45 + .02);
        pieza.piel(o, 36, 9, (u, w) => {
          const x = (u - .5) * .126, h = (w - .5) * .034 * (1 - 42 * x * x);
          return [x, ojoY + h + Math.abs(x) * .045, z0 + .003 - x * x * 6.5 - 10 * h * h];
        }, tint, { abierta: true });
      }
    });
  }
}
/** Gorro de punto (beanie / marinero): casquete ceñido al cráneo real con vuelta doblada de canalé, sin donas gruesas */
function gorroPunto(o, craneoR, cy, cz, ojoY, A, B, marinero, conMat) {
  const PI = Math.PI;
  const enCab = (a, b, off) => {
    const c = Math.cos(b), dx = Math.sin(a) * c * .09, dy = Math.sin(b) * .10, dz = Math.cos(a) * c * .09;
    const l = Math.hypot(dx, dy, dz) || 1, r = craneoR(dx, dy, dz) + off;
    const p = [dx / l * r, cy + dy / l * r, cz + dz / l * r];
    if (p[2] > cz - .02) p[1] = Math.max(p[1], ojoY + .034);
    return p;
  };
  const bMin = a => (marinero ? .46 : .40) - (marinero ? .14 : .30) * sua(.9, 2.2, Math.abs(a));
  conMat(TIPO.PUNTO, () => {
    o.brillo = .04;
    // Copa principal tejida
    pieza.piel(o, 34, 14, (u, w) => {
      const a = (u - .5) * PI * 2, b0 = bMin(a), b = b0 + (PI * .5 - b0) * w;
      const slouch = (marinero ? .007 : .013) * sua(.45, 1, w);
      return enCab(a, b, .0045 + slouch);
    }, (x, y, z, u) => {
      const rib = .92 + .08 * Math.sin(u * PI * 52);
      return A.map(v => v * rib);
    });
    // Vuelta doblada de canalé con volumen natural
    const cuffH = marinero ? .24 : .18;
    pieza.piel(o, 34, 6, (u, w) => {
      const a = (u - .5) * PI * 2, b0 = bMin(a) - .02, b = b0 + cuffH * w;
      const bulge = .0075 * Math.sin(w * PI) + .0035;
      return enCab(a, b, .0045 + bulge);
    }, (x, y, z, u, v) => {
      const rib = .86 + .14 * Math.sin(u * PI * 52);
      const edge = .84 + .16 * Math.sin(v * PI);
      return B.map(c => c * rib * edge);
    });
  });
}
/** Pendientes de proporción realista (oro cepillado / plata) colocados sobre los lóbulos reales */
function pendientesReal(o, I, cy, cz, tipo, conMat) {
  const ojoY = (I.ojos[0][1] + I.ojos[1][1]) * .5, ORO = lin('#d6a844'), PLATA = pieza.METAL;
  conMat(TIPO.METAL, () => {
    o.brillo = .95;
    if (tipo === 'aros') {
      for (const l of [-1, 1]) pieza.aro(o, [l * .079, ojoY - .048, cz - .004], .0155, .0016, ORO, { gy: l * .55, nu: 7, n: 22 });
    } else if (tipo === 'bolitas') {
      for (const l of [-1, 1]) pieza.bola(o, [l * .078, ojoY - .034, cz - .004], [.0034, .0034, .0034], ORO, { nu: 9, nv: 7 });
    } else if (tipo === 'piercings') {
      for (const [dy, dz, r] of [[.004, -.016, .0024], [-.006, -.014, .0024], [-.018, -.010, .0026], [-.033, -.004, .0032]]) {
        pieza.bola(o, [-.080, ojoY + dy, cz + dz], [r, r, r], PLATA, { nu: 8, nv: 6 });
      }
      pieza.bola(o, [.079, ojoY - .033, cz - .004], [.0032, .0032, .0032], PLATA, { nu: 8, nv: 6 });
    }
  });
}

// --- Montar a alguien --------------------------------------------------------------------
/** tipo: 0 piel, 1 tela, 2 pelo, 3 ojo, 4 color liso, 5 diente, 6 punto, 7 metal, 8 cristal/laca, 9 cuero */
const TIPO = { PIEL: 0, TELA: 1, PELO: 2, OJO: 3, LISO: 4, DIENTE: 5, PUNTO: 6, METAL: 7, CRISTAL: 8, CUERO: 9 }, ANCHO = 1024;
/** La ficha tal como la lleva el cuerpo de verdad: puede cambiar de prenda, y su estatura ya viene dada */
const ficha = G => G.real.prenda ? { ...G, ropa: [G.real.prenda, G.pantalon, G.ropa[2]], camiseta: G.real.prenda === 'peto' && G.ropa[0] === 'camiseta' ? G.ropa[1] : G.camiseta } : G;
/** Teje a alguien a ratos: suelta el turno cada poco, para poder repartirlo entre varias imágenes. Al acabar devuelve la malla */
export function* tejerGente(ori, lejos = false) {
  const G = ficha(ori), R = G.real, C = cuerpo(R), { P, M, i: I } = C, S = { p: [], c: [], h: [], q: [], uv: [], g: [], i: [], n: [] }, caras = []; // caras: puntos que se mueven con los gestos
  const NB = D.huesos.length, wb = new Float32Array(NB), wj = new Float32Array(HUESOS.length), GE = deGestos();
  function* pon(q, { tipo = TIPO.TELA, brillo = .2, color = () => [1, 1, 1], gesto = false, hueso = null, zonas = null, uv: mapa = null, mueve = null, infla = 0 } = {}) {
    const r = D.de(`p:${q}:r`); if (!r) throw new Error('Falta la pieza ' + q); const w = D.de(`p:${q}:w`), d = D.de(`p:${q}:d`), uv = D.de(`p:${q}:uv`), z = D.de(`p:${q}:z`), ix = D.de(`p:${q}:${lejos ? 'l' : 'i'}`), info = D.partes[q], b0 = S.p.length / 3, nv = r.length / 3, usa = new Int32Array(nv).fill(-1);
    const e = [0, 1, 2].map(j => { const s = info.esc?.[j]; return s && s[2] ? Math.abs(P[s[0] * 3 + j] - P[s[1] * 3 + j]) / s[2] : .1045; }); let n = b0;
    for (let t = 0; t < ix.length; t += 3) { if (zonas && !zonas.includes(z[ix[t]])) continue; for (let k = 0; k < 3; k++) { const v = ix[t + k]; if (usa[v] < 0) usa[v] = n++; S.i.push(usa[v]); } }
    const ord = new Int32Array(n - b0); for (let v = 0; v < nv; v++) if (usa[v] >= 0) ord[usa[v] - b0] = v;
    let van = 0; for (const v of ord) { if (!(++van & 127)) yield;
      let x = d ? d[v * 3] * e[0] : 0, y = d ? d[v * 3 + 1] * e[1] : 0, l = d ? d[v * 3 + 2] * e[2] : 0; wb.fill(0); let dedo = 0;
      for (let k = 0; k < 3; k++) { const a = r[v * 3 + k], g = w[v * 3 + k]; if (!g) continue; x += P[a * 3] * g; y += P[a * 3 + 1] * g; l += P[a * 3 + 2] * g; for (let j = 0; j < 4; j++) { const p = D.peso[a * 4 + j] / 255 * Math.max(0, g); wb[D.hueso[a * 4 + j]] += p; if (p && esDedo(D.hueso[a * 4 + j])) dedo += p; } }
      let s = 0; for (let k = 0; k < NB; k++) s += wb[k]; let X = 0, Y = 0, Z = 0; wj.fill(0);
      for (let k = 0; k < NB; k++) if (wb[k] > 1e-4) { const g = wb[k] / s, m = k * 12; X += g * (M[m] * x + M[m + 1] * y + M[m + 2] * l + M[m + 3]); Y += g * (M[m + 4] * x + M[m + 5] * y + M[m + 6] * l + M[m + 7]); Z += g * (M[m + 8] * x + M[m + 9] * y + M[m + 10] * l + M[m + 11]); wj[D.a[k]] += g; }
      if (mueve) [X, Y, Z] = mueve(X, Y, Z);
      let a = 0, b = 0; for (let k = 1; k < wj.length; k++) if (wj[k] > wj[a]) a = k; b = a ? 0 : 1; for (let k = 0; k < wj.length; k++) if (k !== a && wj[k] > wj[b]) b = k; const h = hueso === null ? null : typeof hueso === 'function' ? hueso(X) : hueso;
      S.p.push(X, Y, Z); if (h === null) S.h.push(a, b, wj[b] / Math.max(1e-6, wj[a] + wj[b])); else S.h.push(h, h, 0); const c = color(z[v], X, Y, Z, dedo); S.c.push(c[0], c[1], c[2]); S.q.push(c[3] ?? tipo, c[4] ?? brillo); let u0 = uv[v * 2] / 65535, v0 = uv[v * 2 + 1] / 65535; if (mapa) [u0, v0] = mapa(u0, v0); S.uv.push(u0, v0); S.n.push(infla);
      if (gesto) { S.g.push(caras.length); const L = new Float64Array(GE.length * 3); for (let j = 0; j < GE.length; j++) { const T = GE[j]; for (let k = 0; k < 3; k++) { const a = r[v * 3 + k] * 3, g = w[v * 3 + k]; L[j * 3] += T[a] * g; L[j * 3 + 1] += T[a + 1] * g; L[j * 3 + 2] += T[a + 2] * g; } } caras.push(L); } else S.g.push(-1);
    }
    return [b0, n];
  }
  const tinta = (q, T) => { const m = D.partes[q].media || {}, C = {}; return z => C[z] ||= (T[z] ? tejido(T[z]).map((v, k) => Math.min(6, v / Math.max(.004, m[z]?.[k] ?? .5))) : [1, 1, 1]); };
  const [tipoR, r1, r2 = '#17131f'] = G.ropa, casco = G.gorro?.[0] === 'casco', capucha = G.gorro?.[0] === 'capucha', corta = ['camiseta', 'chaleco', 'peto'].includes(tipoR), ojoY = (I.ojos[0][1] + I.ojos[1][1]) / 2, ojoZ = (I.ojos[0][2] + I.ojos[1][2]) / 2, cz = ojoZ - .085, cy = ojoY - .008;
  // Piel con oclusión anatómica suave bajo la barbilla, cuello y bajo el borde de gorros/capuchas
  const barbilla = I.boca[1] - .052, sombra = (z, x, y, l) => {
    const bajoBarb = .48 * sua(barbilla + .005, barbilla - .040, y) * sua(-.025, .055, l) * (1 - .52 * sua(barbilla - .05, barbilla - .13, y));
    const bajoGorro = (capucha || (G.gorro && ['beanie', 'gorra', 'marinero', 'atras'].includes(G.gorro[0]))) ? .16 * sua(ojoY + .022, ojoY + .062, y) : 0;
    const k = Math.max(.42, 1 - bajoBarb - bajoGorro);
    return [k, k * (.95 + .05 * k), k * (.93 + .07 * k)];
  };
  let craneoR = null, conPelo = null; if (!casco) { const [d0, h0] = yield* pon('piel:cara', { tipo: 0, brillo: .34, gesto: true, color: sombra }); craneoR = conPelo = contorno(S.p, d0, h0, cy, cz, -.02); yield* pon('piel:dentro', { tipo: 0, brillo: .5, gesto: true, color: () => [.42, .30, .30] }); yield* pon('piel:oreja', { tipo: 0, brillo: .3, gesto: true, color: (z, x, y, l) => { const k = .88 + .12 * sua(.072, .088, Math.abs(x)); return [k, k * .97, k * .96]; } }); }
  yield* pon('piel:cuello', { tipo: 0, brillo: .3, color: sombra, gesto: !casco }); yield* pon('piel:escote', { tipo: 0, brillo: .3, color: sombra, infla: tipoR === 'mono' ? -.008 : 0 });
  const gu = G.guante && lin(G.guante); yield* pon('piel:manos', { tipo: 0, brillo: .32, color: (z, x, y, l, dedo) => gu && !(G.medioGuante && dedo > .55) ? [...gu, TIPO.CUERO, .42] : [1, 1, 1] });
  if (corta) { const ti = G.tatuaje && lin(G.tatuaje); yield* pon('piel:brazo', { tipo: 0, brillo: .3 }); yield* pon('piel:antebrazo', { tipo: 0, brillo: .3, color: (z, x, y) => ti && Math.sin(y * 165) > .1 ? ti.map((v, k) => .25 + v * [.4, .8, 1.2][k]) : [1, 1, 1] }); }
  if (!casco) {
    yield* pon('ojo', { tipo: 3, brillo: 1, color: () => [1, 1, 1], hueso: x => x > 0 ? H.CEJA_I : H.CEJA_D }); yield* pon('dientes', { tipo: 5, brillo: .85, gesto: true, color: () => [.92, .88, .82] }); yield* pon('pestana:' + (G.pestanas ? 'larga' : 'corta'), { tipo: 2, brillo: 0, gesto: true, color: () => [.008, .006, .006] });
    yield* pon('ceja:' + ((G.gordaCeja || 1) > 1.2 ? 'gruesa' : (G.gordaCeja || 1) < .9 ? 'fina' : 'media'), { tipo: 2, brillo: .05, gesto: true, color: (c => () => c)(lin(G.cejas || '#2a1a14')) });
    // Pelo: bajo un gorro se recoge; volumen interior ligeramente más oscuro (oclusión de raíz) para profundidad real
    const p = R.pelo ?? G.pelo?.[0], tapa = G.gorro && !['cinta', 'cascos'].includes(G.gorro[0]), q = PEINADO[p];
    if (q && !(tapa && !/coleta|melena|bob|corto|rastas|lado|flequillo|trenzas/.test(q)) && !capucha) {
      const claro = c => { const m = Math.max(...c); return m > .44 ? c.map(v => v * .44 / m) : c; } /* de noche, el pelo claro no puede brillar más que las farolas */, A = claro(lin(G.pelo[1])), B = claro(lin(G.pelo[2] || G.pelo[1])), mechas = G.pelo[2] && G.pelo[2] !== G.pelo[1] && R.mechas !== 0, linea = ojoY + .030, infla = p === 'afro' ? 1.08 : 1; /* las mechas, de media melena a las puntas */
      const [d0, h0] = yield* pon('pelo:' + q, {
        tipo: 2, brillo: .34,
        color: (z, x, y, l) => {
          const rad = Math.hypot(x, (y - cy) * .85, l - cz);
          const rootAO = .80 + .20 * sua(.084, .118, rad);
          const m = mechas ? p === 'coleta' ? sua(-.095, -.150, l - cz) * .95 : Math.max(sua(cy + .03, cy - .08, y), sua(.105, .150, Math.hypot(x, (y - cy) * .8, l - cz))) * .92 : 0;
          return A.map((v, k) => (v + (B[k] - v) * m) * rootAO);
        },
        mueve: tapa
          ? (x, y, l) => { const f = sua(linea - .01, linea + .02, y); if (!f) return [x, y, l]; const r = Math.hypot(x, y - cy, l - cz), g = 1 + (Math.min(1, craneoR(x, y - cy, l - cz) * 1.004 / r) - 1) * f; return [x * g, cy + (y - cy) * g, cz + (l - cz) * g]; }
          : infla !== 1
            ? (x, y, l) => { const f = sua(ojoY + .018, ojoY + .068, y); const s = 1 + (infla - 1) * f; return [x * s, cy + (y - cy) * (y > cy ? s : 1), cz + (l - cz) * s]; }
            : null,
      });
      conPelo = contorno(S.p, d0, h0, cy, cz, -.02);
    }
    const ba = G.barba?.[0], par = ba === 'larga'; /* barba y bigote se reparten su hueco de la lámina */ if (par) yield* pon('barba:larga', { uv: (u, v) => [.75 + (u - .75) * .7, v], tipo: 2, brillo: .18, gesto: true, color: (c => () => c)(lin(G.barba[1])) }); if (['larga', 'mostacho', 'bigote'].includes(ba)) yield* pon('barba:bigote', { uv: par ? (u, v) => [.925 + (u - .75) * .3, v] : null, tipo: 2, brillo: .18, gesto: true, color: (c => () => c)(lin(G.barba[1])) });
  }
  // Ropa. Con dos prendas, cada una usa media lámina
  const izq = (u, v) => [.375 + (u - .375) * .5, v], der = (u, v) => [.6875 + (u - .375) * .5, v], F = G.camiseta || '#e8e4da', T = G.pantalon || '#262433', dos = LAMINA[tipoR]?.[1];
  if (['cazadora', 'chaleco', 'abrigo'].includes(tipoR)) { const c = tinta(tipoR, [r1, F, T]); const bajo = I.cintura[1] - .19, vuelo = tipoR === 'abrigo' ? (x, y, l) => { /* la falda del abrigo cae con pliegues, no como una tabla */ const t = sua(bajo, bajo - .42, y); if (!t) return [x, y, l]; const a = Math.atan2(x, l), k = 1 + t * (.045 * Math.sin(a * 7 + .6) + .026 * Math.sin(a * 13 + 2.1) - .02); return [x * k, y + .009 * t * Math.sin(a * 5 + 1), l * k]; } : null; yield* pon(tipoR, { brillo: G.lana ? .02 : .10, color: z => z ? [...c(z), 1, .05] : c(z), mueve: vuelo }); }
  else if (tipoR === 'mono') { const q = R.mujer ? 'monoF' : 'mono'; yield* pon(q, { brillo: .13, color: tinta(q, [r1, r2]) }); }
  else if (tipoR === 'peto') yield* pon('peto', { brillo: .07, color: (z => { const f = tinta('peto', [r1, F, null, '#8e96a0']); return k => k === 3 ? [...f(k), TIPO.METAL, .85] : f(k); })() });
  else { if (tipoR !== 'camiseta') yield* pon(tipoR, { brillo: .05, color: tinta(tipoR, [r1]), uv: izq, infla: .004 }); yield* pon('camiseta', { brillo: .05, color: tinta('camiseta', [tipoR === 'camiseta' ? r1 : F, tipoR === 'camiseta' ? r2 : F, T]), zonas: tipoR === 'sudadera' ? [2] : null, uv: dos ? der : null }); }
  const za = R.bota ? 'bota' : 'zapatilla'; yield* pon(za, { tipo: R.bota ? TIPO.CUERO : TIPO.TELA, brillo: R.bota ? .46 : .22, color: tinta(za, [G.zapato]) });
  // --- Complementos 3D esculpidos (cada pieza lleva su tipo físico real: metal, cristal/laca, cuero, tela o punto)
  const o = adornos.nuevo(), matSpans = [], conMat = (mat, fn) => { const a = o.p.length / 3; fn(); matSpans.push([a, o.p.length / 3, mat]); };
  o.borde = .0075; o.fino = lejos ? .58 : 1; const K = adornos.craneo({ cara: 1 }), CY = .205, cab = .53, desde = () => o.p.length, lleva = (a, f) => { for (let k = a; k < o.p.length; k += 3) { const q = f(o.p[k], o.p[k + 1], o.p[k + 2]); o.p[k] = q[0]; o.p[k + 1] = q[1]; o.p[k + 2] = q[2]; } }, aqui = { cab: (x, y, z) => [x * cab, cy + (y - CY) * .62, cz + z * .60] };
  // Franjas de pecho/pierna antes de capucha para poder colgar los cordones sobre la chaqueta real
  let fT = null, fP = null;
  const np = S.p.length, nt = S.i.length;
  const franjasT = () => { if (fT) return fT; fT = new Map(); for (let t = 0; t < nt; t += 3) { const a = S.p[S.i[t] * 3 + 1], b = S.p[S.i[t + 1] * 3 + 1], c = S.p[S.i[t + 2] * 3 + 1]; for (let q = Math.floor(Math.min(a, b, c) * 50), h = Math.floor(Math.max(a, b, c) * 50); q <= h; q++) { const L = fT.get(q); if (L) L.push(t); else fT.set(q, [t]); } } return fT; };
  const franjasP = () => { if (fP) return fP; fP = new Map(); for (let k = 0; k < np; k += 3) { const q = Math.floor(S.p[k + 1] * 50), L = fP.get(q); if (L) L.push(k); else fP.set(q, [k]); } return fP; };
  const hy = I.brazo[0][1], hx = I.brazo[0][0], pecho = (x, y) => { /* la tela que hay justo delante de ese punto */ let z = -9; const p = S.p; for (const t of franjasT().get(Math.floor(y * 50)) || []) { const a = S.i[t] * 3, b = S.i[t + 1] * 3, c = S.i[t + 2] * 3; if ((p[a] < x && p[b] < x && p[c] < x) || (p[a] > x && p[b] > x && p[c] > x) || (p[a + 1] < y && p[b + 1] < y && p[c + 1] < y) || (p[a + 1] > y && p[b + 1] > y && p[c + 1] > y)) continue; const d = (p[b + 1] - p[c + 1]) * (p[a] - p[c]) + (p[c] - p[b]) * (p[a + 1] - p[c + 1]); if (Math.abs(d) < 1e-10) continue; const u = ((p[b + 1] - p[c + 1]) * (x - p[c]) + (p[c] - p[b]) * (y - p[c + 1])) / d, v = ((p[c + 1] - p[a + 1]) * (x - p[c]) + (p[a] - p[c]) * (y - p[c + 1])) / d; if (u < 0 || v < 0 || u + v > 1) continue; const q = u * p[a + 2] + v * p[b + 2] + (1 - u - v) * p[c + 2]; if (q > z && q < .4) z = q; } return [x, y, z > -9 ? z : .13]; }, pierna = (x, y, lado) => { let q = null, m = -9; for (let k = 0; k < S.p.length; k += 3) if (S.p[k] * x > 0 && Math.abs(S.p[k + 1] - y) < .03 && Math.abs(S.p[k]) < .30) { const v = lado ? Math.abs(S.p[k]) : S.p[k + 2]; if (v > m) { m = v; q = [S.p[k], S.p[k + 1], S.p[k + 2]]; } } return q || [x, y, .08]; };
  if (casco) { pieza.con(o, H.CABEZA, [0, 0, 0]); cascoIntegral(o, cy, cz, tejido(G.gorro[1]).map(v => v * .94), lin(G.gorro[2] || '#fff0d2').map(v => v * .78), conMat); }
  else { pieza.con(o, H.CABEZA, [0, 0, 0]); o.brillo = .08; const g = G.gorro;
    // Cada gorro se amolda a la cabeza que lo lleva: conserva su grosor y su dibujo, y la superficie es la de verdad
    const calza = (R, holgura) => (x, y, z) => { y -= CY; const r = Math.hypot(x, y, z) || 1e-6, a = Math.atan2(x / .150, z / .162), b = Math.asin(acotar(y / .186 / Math.hypot(x / .150, y / .186, z / .162), -1, 1)), q = K(a, b, 1), s = r / Math.hypot(q[0], q[1] - CY, q[2]), X = x * .53, Y = y * .62, Z = z * .60, l = Math.hypot(X, Y, Z) || 1e-6, m = R(X, Y, Z) * (1 + (s - 1) * .62) + holgura; return [X / l * m, cy + Y / l * m, cz + Z / l * m]; }, ceja = q => { if (['beanie', 'gorra', 'marinero', 'atras'].includes(g[0]) && q[2] > cz - .02) q[1] = Math.max(q[1], ojoY + .034); return q; };
    if (capucha) capuchaReal(o, cy, cz, I.cuello[1] - .058, tejido(g[1]), pecho, conMat);
    else if (g?.[0] === 'cascos') cascosReal(o, craneoR, conPelo, cy, cz, tejido(g[1]).map(v => v * 1.05), tejido(g[2] || '#17131f'), conMat);
    else if (g && ['beanie', 'marinero'].includes(g[0])) gorroPunto(o, craneoR, cy, cz, ojoY, tejido(g[1]), tejido(g[2] || '#17131f'), g[0] === 'marinero', conMat);
    else if (g && adornos.GORROS[g[0]]) {
      conMat(TIPO.TELA, () => {
        const a = desde(); adornos.GORROS[g[0]](o, K, tejido(g[1]), tejido(g[2] || '#17131f'));
        const en = ['gorra', 'atras'].includes(g[0]) ? calza(craneoR, .0022) : g[0] === 'cinta' ? calza(conPelo, -.005) : (x, y, z) => aqui.cab(x * 1.05, CY + (y - CY) * 1.07, z * 1.07);
        lleva(a, (x, y, z) => ceja(en(x, y, z)));
      });
    }
    yield;
    if (G.gafas) {
      if (G.gafas[0] === 'frente') gafasFrente(o, craneoR, cy, cz, lin(G.gafas[1] || '#ff7a14'), conMat);
      else if (['redondas', 'sol', 'deporte'].includes(G.gafas[0])) gafasReal(o, I, cy, cz, G.gafas[0], lin(G.gafas[1] || '#17131f'), conMat);
    }
    yield;
    if (G.pendiente) pendientesReal(o, I, cy, cz, G.pendiente, conMat);
  }
  yield;
  // Lo cosido a la tela se dobla con ella: toma los huesos del punto más cercano
  const cosido = (x, y, z) => { let m = 9, q = 0; const F = franjasP(), y0 = Math.floor(y * 50); for (let n = 0; n < 150 && Math.max(0, n - 1) ** 2 / 2500 <= m; n++) for (const h of n ? [y0 - n, y0 + n] : [y0]) for (const k of F.get(h) || []) { const d = (S.p[k] - x) ** 2 + (S.p[k + 1] - y) ** 2 + (S.p[k + 2] - z) ** 2; if (d < m || d === m && k < q) { m = d; q = k; } } const [a, b, w] = [S.h[q], S.h[q + 1], S.h[q + 2]]; return a === H.PECHO ? [b, w] : [a, b === H.PECHO ? 1 - w : 1]; };
  o.brillo = .18; pieza.con(o, H.PECHO, [0, 0, 0], cosido); const posa = (x, y, d = .020) => { /* un punto del pecho y hacia dónde mira la tela ahí */ const q = pecho(x, y), a = pecho(x + d, y)[2] - pecho(x - d, y)[2], b = pecho(x, y + d)[2] - pecho(x, y - d)[2]; return [q, { gy: Math.atan2(-a, 2 * d), gx: Math.atan2(b, 2 * d) * .8 }]; };
  yield; if (G.parche) conMat(TIPO.TELA, () => { const [q, g] = posa(.085, hy - .135); pieza.bola(o, q, [.021, .021, .0055], pieza.NEGRO, { ...g, nu: 18, nv: 6 }); pieza.bola(o, [q[0] + .002 * Math.sin(g.gy), q[1], q[2] + .0028], [.0165, .0165, .0055], lin(G.parche), { ...g, nu: 16, nv: 6 }); });
  yield; if (tipoR === 'mono') { // cremallera metálica, franja del pecho y cinturón FIA
    const cinta = (L, c, a, g = .0052) => { const Z = L.map(q => q[2]); pieza.tubo(o, pieza.curva(L.map((q, k) => [q[0], q[1], (Z[Math.max(0, k - 1)] + Z[k] * 2 + Z[Math.min(Z.length - 1, k + 1)]) / 4 + .0095, a, g]), 3), c, { nu: 8, eje: [0, 1, 0] }); }, fila = (y, w, caida = 0) => Array.from({ length: 11 }, (_, k) => { const x = (k / 5 - 1) * w; return pecho(x, y + caida * Math.abs(x)); }), A = tejido(r2);
    conMat(TIPO.TELA, () => { o.brillo = .12; cinta(fila(hy - .062, .128, .22), A, .0165); cinta(fila(hy - .092, .126, .22), pieza.NEGRO, .0055); });
    yield;
    const cy2 = I.cintura[1] + .02;
    conMat(TIPO.CUERO, () => { o.brillo = .35; cinta(fila(cy2, .115), pieza.NEGRO, .016, .0048); });
    conMat(TIPO.METAL, () => {
      const [q, g] = posa(0, cy2); o.brillo = .90;
      pieza.bola(o, [q[0], q[1], q[2] + .011], [.023, .016, .0055], G.hebilla ? lin(G.hebilla) : pieza.METAL, { ...g, e: .45, nu: 16, nv: 8 });
      const L = []; for (let y = cy2 + .03; y < hy + .035; y += .035) { const qp = pecho(0, y); L.push([qp[0], qp[1], qp[2] + .0016, .0036, .0026]); }
      pieza.tubo(o, pieza.curva(L, 2), pieza.METAL, { nu: 6, eje: [1, 0, 0] });
    });
    o.brillo = .18;
  }
  yield; if (G.charretera && tipoR !== 'mono') conMat(TIPO.TELA, () => { for (const l of [-1, 1]) pieza.tubo(o, pieza.curva([[l * (hx - .085), hy + .072, -.012, .0038, .019], [l * (hx - .035), hy + .064, -.012, .0038, .020], [l * (hx + .010), hy + .042, -.012, .0038, .019]], 3), lin(G.charretera), { nu: 10, eje: [0, 1, 0] }); });
  yield; if (G.botones) conMat(TIPO.METAL, () => { o.brillo = .82; for (let k = 0; k < 3; k++) for (const l of G.botones === 2 ? [-1, 1] : [1]) pieza.bola(o, pecho(l * .062, hy - .20 - k * .075), [.0078, .0078, .0035], G.boton ? lin(G.boton) : lin('#c99d42'), { nu: 10, nv: 6 }); });
  pieza.con(o, H.CADERA, [0, 0, 0]);
  for (const l of [-1, 1]) {
    if (G.rodillera && tipoR !== 'abrigo') conMat(TIPO.CUERO, () => { o.brillo = .28; const q = pierna(l * .1, .50, false); pieza.bola(o, [q[0], q[1], q[2] + .0035], [.035, .048, .010], tejido(G.rodillera), { e: .55, nu: 16, nv: 10 }); });
    if (G.cargo && tipoR !== 'abrigo') conMat(TIPO.TELA, () => { o.brillo = .06; const q = pierna(l * .1, .66, true); pieza.bola(o, [q[0] - l * .003, q[1], q[2]], [.010, .056, .042], tejido(T).map(v => v * .88), { e: .42, nu: 14, nv: 8 }); });
  }
  yield; if (R.trae === 'llave' || R.trae === 'martillo') {
    const m = I.mano[1], y = m[1] - .088, z = m[2] + .012, x = m[0]; pieza.con(o, H.ANTE_D, [x, y, z]);
    if (R.trae === 'llave') conMat(TIPO.METAL, () => { o.brillo = .90; pieza.tubo(o, [[0, 0, -.11, .0065, .0042], [0, 0, .11, .0075, .0042]], pieza.METAL, { nu: 10 }); pieza.aro(o, [0, 0, .130], .020, .0065, pieza.METAL, { gy: 1.57, arco: 4.8, desde: 2.2 }); pieza.aro(o, [0, 0, -.124], .014, .0050, pieza.METAL, { gy: 1.57 }); });
    else { conMat(TIPO.CUERO, () => { o.brillo = .28; pieza.tubo(o, [[0, 0, -.12, .012], [0, 0, .15, .0125]], lin('#6c4224'), { nu: 10 }); }); conMat(TIPO.METAL, () => { o.brillo = .86; pieza.bola(o, [0, 0, .18], [.028, .054, .028], [.22, .23, .25], { e: .38, nu: 18, nv: 12 }); }); }
  }
  if (R.trae === 'cuello') panueloReal(o, I, pecho, conMat);
  yield; {
    const nvO = o.p.length / 3, mats = new Uint8Array(nvO).fill(TIPO.LISO);
    for (const [a, b, m] of matSpans) for (let k = a; k < b; k++) mats[k] = m;
    const b0 = S.p.length / 3; for (let k = 0; k < o.p.length; k++) S.p.push(o.p[k]); for (let k = 0; k < o.h.length; k++) S.h.push(o.h[k]);
    for (let k = 0; k < nvO; k++) { S.c.push(o.c[k * 3], o.c[k * 3 + 1], o.c[k * 3 + 2]); S.q.push(mats[k], o.q[k * 2 + 1]); S.uv.push(.34, .96); S.g.push(-1); S.n.push(0); }
    for (const i of o.i) S.i.push(b0 + i);
  }
  // Normales: los puntos partidos por la textura comparten la suya
  const n = S.p.length / 3, N = new Float32Array(n * 3), W = new Map(), mismo = new Int32Array(n); for (let k = 0; k < n; k++) { if (!(k & 511)) yield; const id = `${Math.round(S.p[k * 3] * 9e3)},${Math.round(S.p[k * 3 + 1] * 9e3)},${Math.round(S.p[k * 3 + 2] * 9e3)},${S.q[k * 2]}`; const v = W.get(id); if (v === undefined) W.set(id, mismo[k] = k); else mismo[k] = v; }
  for (let t = 0; t < S.i.length; t += 3) { if (t % 6144 === 0) yield; const [a, b, c] = [S.i[t] * 3, S.i[t + 1] * 3, S.i[t + 2] * 3], p = S.p, ax = p[b] - p[a], ay = p[b + 1] - p[a + 1], az = p[b + 2] - p[a + 2], bx = p[c] - p[a], by = p[c + 1] - p[a + 1], bz = p[c + 2] - p[a + 2], q = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx]; for (const v of [a, b, c]) { const m = mismo[v / 3] * 3; N[m] += q[0]; N[m + 1] += q[1]; N[m + 2] += q[2]; } }
  yield; for (let k = 0; k < n; k++) { const m = mismo[k] * 3; if (m === k * 3) { const l = Math.hypot(N[m], N[m + 1], N[m + 2]) || 1; N[m] /= l; N[m + 1] /= l; N[m + 2] /= l; } else for (let j = 0; j < 3; j++) N[k * 3 + j] = N[m + j]; if (S.n[k]) for (let j = 0; j < 3; j++) S.p[k * 3 + j] += N[k * 3 + j] * S.n[k]; }
  yield; const g = new BufferGeometry(); for (const [k, v, c] of [['position', S.p, 3], ['normal', N, 3], ['color', S.c, 3], ['aH', S.h, 3], ['aQ', S.q, 2], ['uv', S.uv, 2], ['aG', S.g, 1]]) g.setAttribute(k, new BufferAttribute(v instanceof Float32Array ? v : new Float32Array(v), c)); g.setIndex(new BufferAttribute(n > 65535 ? new Uint32Array(S.i) : new Uint16Array(S.i), 1)); g.computeBoundingSphere();
  // Lo que mueve cada gesto, en una textura: un bloque de filas por gesto
  yield; const filas = Math.ceil(Math.max(1, caras.length) / ANCHO), t = new Float32Array(ANCHO * filas * GE.length * 4); for (let k = 0; k < caras.length; k++) for (let j = 0, L = caras[k]; j < GE.length; j++) { const q = ((j * filas + Math.floor(k / ANCHO)) * ANCHO + k % ANCHO) * 4; t[q] = L[j * 3]; t[q + 1] = L[j * 3 + 1]; t[q + 2] = L[j * 3 + 2]; }
  const tg = new DataTexture(t, ANCHO, filas * GE.length, RGBAFormat, FloatType); tg.minFilter = tg.magFilter = NearestFilter; tg.needsUpdate = true; g.addEventListener('dispose', () => tg.dispose());
  const s = Array.from({ length: HUESOS.length }, () => [0, 0, 0]), po = (k, v) => { s[H[k]] = v; }; po('PECHO', I.cintura); po('CABEZA', [0, I.cabeza[1] - .012, I.cabeza[2]]); po('BRAZO_I', I.brazo[0]); po('BRAZO_D', I.brazo[1]); po('ANTE_I', I.ante[0]); po('ANTE_D', I.ante[1]); po('OJOS', [0, ojoY, ojoZ]); po('PARPADO', [0, ojoY, ojoZ]); po('CEJA_I', I.ojos[0]); po('CEJA_D', I.ojos[1]); for (const k of ['BOCA', 'LABIO_S', 'LABIO_I']) po(k, I.boca); po('DEDO', I.dedo); po('YEMA', I.yema); po('TELA', [0, I.cuello[1] - .01, I.cuello[2] - .10]);
  return { g, G, real: true, gestos: tg, filas, ojosY: ojoY, nx: hx, boca: I.boca, cejas: [I.ojos[0], I.ojos[1]], ojos: [0, ojoY, ojoZ], sitios: s };
}
/** Qué pieza de pelo lleva cada peinado del editor */
const PEINADO = { corto: 'corto', rizado: 'afro', afro: 'afro', trenzas: 'trenzas', rastas: 'rastas', cresta: 'cresta', flequillo: 'flequillo', lado: 'lado', coleta: 'coleta', mono: 'mono', bob: 'bob2', bob2: 'bob', melena: 'melena' };
const LAMINA = { cazadora: ['cazadora'], chaleco: ['cazadora'], camiseta: ['camiseta'], peto: ['peto'], sudadera: ['sudadera', 'camiseta'], abrigo: ['abrigo'] };

/** Lo mismo, de una vez */
export function hacerGente(ori, lejos = false) { const g = tejerGente(ori, lejos); let q; do q = g.next(); while (!q.done); return q.value; }

// --- La lámina: piel, ojos, pelo y telas de alguien, juntos en una sola textura -------------------------
const imagenes = new Map(), laminas = new Map(); let traer = null, lado = 1024, uso = 0, masc = null;
/** bajar: de recursos.js. grande: láminas de 2048 */
export function prepararGente(bajar, grande) { traer = bajar; lado = grande ? 2048 : 1024; }
const imagen = f => { let q = imagenes.get(f); if (!q) { q = traer('gente/' + f).then(r => r.blob()).then(b => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); imagenes.set(f, q); q.catch(() => imagenes.delete(f)); if (imagenes.size > 26) for (const [k, v] of imagenes) { if (k === f) break; imagenes.delete(k); v.then(i => setTimeout(() => i.close?.(), 4000)); break; } } return q; };
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
async function mascaras() { // de una hoja en gris a manchas con transparencia
  return masc ||= imagen('mascaras.png').then(im => { const w = im.width / 5, h = im.height / 2, M = {}; D.mascaras.forEach((n, k) => { const c = lienzo(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, -(k % 5) * w, -Math.floor(k / 5) * h); const d = x.getImageData(0, 0, w, h); for (let i = 0; i < d.data.length; i += 4) { d.data[i + 3] = d.data[i]; d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; } x.putImageData(d, 0, 0); M[n] = c; }); return M; });
}
const hex = c => '#' + c.map(v => Math.round(acotar(v, 0, 1) ** (1 / 2.2) * 255).toString(16).padStart(2, '0')).join('');
async function pintar(ori, x, k) {
  const G = ficha(ori);
  const R = G.real, S = D.sitio, pon = async (f, s, r = null) => { const im = await imagen(f), [a, b, w, h] = S[s]; if (r) x.drawImage(im, ...r, a * k, b * k, w * k, h * k); else x.drawImage(im, a * k, b * k, w * k, h * k); }, tr = G.ropa[0], casco = G.gorro?.[0] === 'casco', capucha = G.gorro?.[0] === 'capucha';
  const piel = await imagen(`piel_${R.piel}.webp`), M = await mascaras(); x.drawImage(piel, 0, 0, 768 * k, 1880 * k);
  // Calibración natural de tono de piel preservando las variaciones subdérmicas y los labios de la textura
  x.globalCompositeOperation = 'multiply'; x.fillStyle = hex(lin(G.piel).map((v, j) => Math.min(1, v * [.86, .93, 1.20][j] / D.pieles[R.piel][j]))); x.fillRect(0, 0, 768 * k, 1880 * k); x.globalCompositeOperation = 'source-over';
  const [cx, cy, cw, ch] = S.cara, mancha = (n, color, alfa, modo = 'source-over') => { const c = lienzo(M[n].width, M[n].height), y = c.getContext('2d'); y.drawImage(M[n], 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = color; y.fillRect(0, 0, c.width, c.height); x.globalAlpha = alfa; x.globalCompositeOperation = modo; x.drawImage(c, cx * k, cy * k, cw * k, ch * k); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; };
  if (!casco) {
    const p = R.pelo ?? G.pelo?.[0], osc = c => hex(lin(c).map(v => v * .55));
    if (p && p !== 'calvo') mancha('cuero', osc(G.pelo[1]), capucha ? .48 : p === 'rapado' ? .84 : p === 'trenzas' ? .52 : p === 'afro' ? .66 : .76);
    if (G.rubor) mancha('rubor', '#c44c38', .22 * G.rubor); if (G.labio && G.labio !== '#8a4a3a') mancha('labios', G.labio, G.labios ? .62 : .30, 'multiply'); if (G.labios) mancha('labios', G.labio, .32); if (G.sombraOjos) mancha('parpado', G.sombraOjos, .64); else if (G.pestanas) mancha('parpado', '#281818', .28);
    const b = G.barba; if (b) mancha('barba', osc(b[1]), ({ sombra: .44, perilla: .30, bigote: .20, mostacho: .24, barba: .54, larga: .44 }[b[0]] ?? .35) * (lin(b[1])[0] > .3 ? .45 : 1));
    for (const m of G.marcas || []) if (M[m]) mancha(m, { pecas: '#66321e', cicatriz: '#e4aa9a', tizne: '#1a181c', tirita: '#d9b48c' }[m], { pecas: .34, cicatriz: .44, tizne: .54, tirita: 1 }[m]);
    if (G.pintura) mancha('pintura', G.pintura, .88);
    const o = OJO[R.ojo] ?? 0, imOjo = await imagen('ojos.webp'), so = imOjo.height;
    { const [a, b, w, h] = S.ojo; x.drawImage(imOjo, so * o, 0, so, so, a * k, b * k, w * k, h * k); }
    if (R.ojo === 'violeta') {
      const [a, b, w, h] = S.ojo;
      x.globalCompositeOperation = 'color'; x.globalAlpha = .72; x.fillStyle = '#7e48ff';
      for (const [eu, ev] of [[.7001, .2985], [.2822, .7111]]) { x.beginPath(); x.arc((a + w * eu) * k, (b + h * ev) * k, w * .128 * k, 0, 7); x.fill(); }
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    }
    await pon('dientes.webp', 'dientes'); await pon(`pestana_${G.pestanas ? 'larga' : 'corta'}.webp`, 'pestana'); await pon(`ceja_${(G.gordaCeja || 1) > 1.2 ? 'gruesa' : (G.gordaCeja || 1) < .9 ? 'fina' : 'media'}.webp`, 'ceja'); if (PEINADO[p]) await pon(`pelo_${PEINADO[p]}.webp`, 'pelo');
    if (b?.[0] === 'larga') { const [a, c, w, h] = S.barba; x.drawImage(await imagen('barba_larga.webp'), a * k, c * k, w * .7 * k, h * k); x.drawImage(await imagen('barba_bigote.webp'), (a + w * .7) * k, c * k, w * .3 * k, h * k); } else if (['mostacho', 'bigote'].includes(b?.[0])) await pon('barba_bigote.webp', 'barba');
  }
  x.fillStyle = '#fff'; { const [a, b, w, h] = S.liso; x.fillRect(a * k, b * k, w * k, h * k); }
  const L = LAMINA[tr] || [tr === 'mono' && R.mujer ? 'monoF' : tr], [a, b, w, h] = S.ropa; for (let j = 0; j < L.length; j++) x.drawImage(await imagen(`ropa_${L[j]}.webp`), (a + w / L.length * j) * k, b * k, w / L.length * k, h * k); await pon(`zapato_${R.bota ? 'bota' : 'zapatilla'}.webp`, 'zapato');
}
const OJO = { cafe: 0, miel: 1, verde: 2, azul: 3, gris: 4, violeta: 3 };
/** La lámina de una ficha. listo(textura) se llama cuando está pintada; suelta() cuando ya no hace falta */
export function pedirLamina(id, G, listo) {
  let q = laminas.get(id); if (!q) { const c = lienzo(lado, lado); q = { usan: 0, t: null, hecha: pintar(G, c.getContext('2d'), lado / 2048).then(() => { const t = new CanvasTexture(c); t.flipY = false; t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4; t.onUpdate = () => { c.width = c.height = 1; t.onUpdate = null; }; q.t = t; }) }; laminas.set(id, q); q.hecha.catch(() => { if (laminas.get(id) === q) laminas.delete(id); }); }
  q.usan++; q.uso = ++uso; let viva = true; q.hecha.then(() => { if (viva) listo(q.t); }, () => {});
  return () => { if (!viva) return; viva = false; q.usan--; q.uso = ++uso; const libres = [...laminas].filter(([, v]) => !v.usan && v.t).sort((a, b) => a[1].uso - b[1].uso); while (libres.length > 2) { const [k, v] = libres.shift(); v.t.dispose(); laminas.delete(k); } };
}
