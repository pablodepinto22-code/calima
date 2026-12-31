// Personas realistas: un cuerpo humano de verdad con su piel, su pelo y su ropa puestos encima. Los recursos los prepara scripts/recursos/gente.py.
// Cada pieza (pelo, chaqueta, botas, cejas) guarda a qué puntos del cuerpo va cogida, así que se ajusta sola a cualquier figura y a cualquier gesto.
import { BufferAttribute, BufferGeometry, CanvasTexture, DataTexture, FloatType, LinearMipmapLinearFilter, NearestFilter, RGBAFormat, SRGBColorSpace } from './three.min.js';
import { BORDADO, VISOR, CALOTA, RIZOS, cascoIntegral, gafasTaller, coserParche, pintarParche } from './equipo-piloto.js';
import { cargarTez } from './tez.js';
import { modelarCara, pulirCara } from './rostro.js';
import { costuras, materialPrenda } from './vestuario.js';
import { peinar } from './mechas.js';
import { adornos, H, HUESOS, lin, pieza } from './persona-malla.js';
import { hipo } from './hipo.js';

let D = null; export const hayGente = () => !!D;
/** El color de una tela de verdad: el de la ficha, menos vivo */
const tejido = c => { const q = lin(c), l = q[0] * .3 + q[1] * .59 + q[2] * .11; return q.map(v => (l + (v - l) * .80) * .64); };
const acotar = (v, a, b) => Math.min(b, Math.max(a, v)), sua = (a, b, x) => { const t = acotar((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
async function abrir(crudo) {
  const b = await new Response(new Blob([crudo]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(b).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), T = { Int16: Int16Array, Uint16: Uint16Array, Uint8: Uint8Array, Float32: Float32Array };
  const de = k => { const q = J.dir[k]; return q && new T[q[1]](b, 4 + n + q[0], q[2]); };
  return { ...J, de };
}
export async function leerGente(crudo, sombras = null) {
  const J = await abrir(crudo), { de } = J;
  // De los 53 huesos con que se posa el cuerpo a los que mueve el juego
  const A = J.huesos.map(k => { const l = k.endsWith('_l'), s = k.replace(/_[lr]$/, ''); if (k === 'head') return H.CABEZA; if (s === 'upperarm') return l ? H.BRAZO_I : H.BRAZO_D; if (k === 'index_01_r') return H.DEDO; if (/^index_0[23]_r$/.test(k)) return H.YEMA; if (/^(lowerarm|hand|index|middle|ring|pinky|thumb)/.test(s)) return l ? H.ANTE_I : H.ANTE_D; return /^(neck|spine_0[23]|clavicle)/.test(s) ? H.PECHO : H.CADERA; });
  D = { ...J, sombra: sombras?.de, hueso: de('hueso'), peso: de('peso'), a: A }; return D;
}
// La oclusión precalculada es opcional, también cuando se abre una copia antigua sin red.
export async function leerSombras(bajar) {
  try { return await abrir(await (await bajar('gente/sombra.bin')).arrayBuffer()); }
  catch { return null; }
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
  const NA = 40, NB = 20, R = new Float32Array(NA * NB); for (let k = desde * 3; k < hasta * 3; k += 3) { const x = p[k], y = p[k + 1] - cy, z = p[k + 2] - cz, r = hipo(x, y, z); if (y < suelo || r > .30) continue; const i = Math.floor((Math.atan2(x, z) / Math.PI / 2 + .5) * NA) % NA, j = Math.min(NB - 1, Math.floor((Math.asin(y / r) / Math.PI + .5) * NB)); R[j * NA + i] = Math.max(R[j * NA + i], r); }
  for (let v = 0; v < 12; v++) { const A = R.slice(); for (let j = 0; j < NB; j++) for (let i = 0; i < NA; i++) if (!A[j * NA + i]) { let s = 0, n = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = A[acotar(j + b, 0, NB - 1) * NA + (i + a + NA) % NA]; if (q) { s += q; n++; } } if (n) R[j * NA + i] = s / n; } }
  const A = R.slice(); for (let j = 0; j < NB; j++) for (let i = 0; i < NA; i++) { let s = A[j * NA + i] * 2; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) s += A[acotar(j + b, 0, NB - 1) * NA + (i + a + NA) % NA]; R[j * NA + i] = s / 6; }
  return (x, y, z) => { const r = hipo(x, y, z) || 1e-6, u = (Math.atan2(x, z) / Math.PI / 2 + .5) * NA - .5, v = acotar((Math.asin(acotar(y / r, -1, 1)) / Math.PI + .5) * NB - .5, 0, NB - 1), i = Math.floor(u), j = Math.floor(v), q = (a, b) => R[Math.min(NB - 1, b) * NA + (a + NA) % NA], fu = u - i, fv = v - j; return (q(i, j) * (1 - fu) + q(i + 1, j) * fu) * (1 - fv) + (q(i, j + 1) * (1 - fu) + q(i + 1, j + 1) * fu) * fv; };
}
/** Capucha de tela: un túnel de arcos que va de la frente a la nuca y baja a los lados del cuello */
function capuchaReal(o, cy, cz, yb, A) {
  const PI = Math.PI, arco = (s, t, g = 0) => { const w = (.096 + g) * Math.sqrt(Math.max(.02, 1 - .96 * t ** 3.2)), alto = cy + .128 + g - .09 * t ** 3, z = cz + .078 - .213 * Math.sin(t * PI / 2) + .012 * Math.sin(t * PI), yc = cy + .020 - .03 * t; let x, y, l = 0;
    if (s < .27 || s > .73) { const q = s < .27 ? s / .27 : (1 - s) / .27, lado = s < .27 ? -1 : 1, e = q * q * (3 - 2 * q), wb = w * .84 + .010 * (1 - t); x = lado * (wb + (w - wb) * e); y = yb + (yc - yb) * q; l = -.030 * (1 - e) * (1 - t) + .020 * (1 - e) * t; } else { const f = (s - .27) / .46 * PI; x = -w * Math.cos(f); y = yc + (alto - yc) * Math.sin(f) ** .92; }
    const pl = .0035 * Math.sin(t * 17 + s * 9) * sua(.1, .5, t); return [x * (1 + pl * 4), y + pl, z + l]; };
  pieza.con(o, H.CABEZA, [0, 0, 0], (x, y) => [H.PECHO, sua(cy - .085, yb + .01, y)]); o.brillo = .04; pieza.piel(o, 44, 22, (u, w) => arco(u, w), A, { abierta: true }); pieza.piel(o, 36, 16, (u, w) => arco(1 - u, w, -.004), A.map(v => v * .30), { abierta: true }); // por fuera y el forro
  // La nuca cierra el hueco entre el dobladillo, la espalda y la cara interna de la capucha.
  pieza.piel(o, 24, 10, (u, v) => {
    const a = (.5 - u) * Math.PI, ancho = .088 + v * .007;
    return [Math.sin(a) * ancho, yb + v * (cy - yb + .035), cz - .016 - Math.cos(a) * .104];
  }, A.map(v => v * .22), { abierta: true });
  const L = []; for (let k = 0; k <= 44; k++) L.push([...arco(k / 44, 0, -.001), .0095, .0055]); pieza.tubo(o, L, A.map(v => v * .72), { nu: 8, eje: [0, 0, 1] }); // el dobladillo
}
// Bajo las láminas del pelo rizado hay una masa compacta. El borde irregular queda anclado al cráneo.
function rizos(o, cy, cz, color, contorno, exterior) {
  const inicio = o.p.length / 3;
  pieza.con(o, H.CABEZA, [0, 0, 0]);
  pieza.piel(o, 60, 26, (u, v) => {
    const a = u * Math.PI * 2, frente = Math.cos(a), bajo = .07 + .42 * frente + .09 * frente * frente;
    const b = bajo + (Math.PI / 2 - bajo) * v, x = Math.sin(a) * Math.cos(b), y = Math.sin(b), z = frente * Math.cos(b);
    const onda = Math.sin(x * 37 + y * 13) * Math.sin(z * 33 - x * 11) + .4 * Math.sin(x * 70 + z * 44);
    const base = Math.max(.081, contorno(x, y, z)) + .001;
    const r = base + (Math.max(.022, exterior(x, y, z) - base) + .005 * onda) * sua(0, .19, v);
    return [x * r, cy + y * r, cz + z * r];
  }, lin(color));
  return [inicio, o.p.length / 3];
}

// --- Montar a alguien --------------------------------------------------------------------
/** tipo: 0 piel, 1 tela, 2 pelo, 3 ojo, 4 color liso, 5 diente */
const TIPO = { PIEL: 0, TELA: 1, PELO: 2, OJO: 3, LISO: 4, DIENTE: 5 }, ANCHO = 1024;
/** La ficha tal como la lleva el cuerpo de verdad: puede cambiar de prenda, y su estatura ya viene dada */
const ficha = G => G.real.prenda ? { ...G, ropa: [G.real.prenda, G.pantalon, G.ropa[2]], camiseta: G.real.prenda === 'peto' && G.ropa[0] === 'camiseta' ? G.ropa[1] : G.camiseta } : G;
/** Teje a alguien a ratos: suelta el turno cada poco, para poder repartirlo entre varias imágenes. Al acabar devuelve la malla */
export function* tejerGente(ori, lejos = false, registro = null) {
  const G = ficha(ori), R = G.real, C = cuerpo(R), { P, M, i: I } = C, S = { p: [], c: [], h: [], q: [], uv: [], g: [], i: [], n: [] }, caras = []; // caras: puntos que se mueven con los gestos
  const NB = D.huesos.length, wb = new Float32Array(NB), wj = new Float32Array(HUESOS.length), GE = deGestos();
  function* pon(q, { tipo = TIPO.TELA, brillo = .2, color = () => [1, 1, 1], gesto = false, hueso = null, zonas = null, uv: mapa = null, mueve = null, infla = 0 } = {}) {
    const r = D.de(`p:${q}:r`); if (!r) throw new Error('Falta la pieza ' + q); const w = D.de(`p:${q}:w`), d = D.de(`p:${q}:d`), uv = D.de(`p:${q}:uv`), z = D.de(`p:${q}:z`), ix = D.de(`p:${q}:${lejos ? 'l' : 'i'}`), info = D.partes[q], b0 = S.p.length / 3, nv = r.length / 3, usa = new Int32Array(nv).fill(-1);
    const e = [0, 1, 2].map(j => { const s = info.esc?.[j]; return s && s[2] ? Math.abs(P[s[0] * 3 + j] - P[s[1] * 3 + j]) / s[2] : .1045; }); let n = b0;
    for (let t = 0; t < ix.length; t += 3) { if (zonas && !zonas.includes(z[ix[t]])) continue; for (let k = 0; k < 3; k++) { const v = ix[t + k]; if (usa[v] < 0) usa[v] = n++; S.i.push(usa[v]); } }
    const ord = new Int32Array(n - b0); for (let v = 0; v < nv; v++) if (usa[v] >= 0) ord[usa[v] - b0] = v;
    // La versión de lejos comparte los índices de origen y las sombras de la cercana.
    registro?.push({ q, b0, ord, nv });
    const sombra = D.sombra?.(R.cuerpo + '/' + q) || D.sombra?.(q);
    let van = 0; for (const v of ord) { if (!(++van & 127)) yield;
      let x = d ? d[v * 3] * e[0] : 0, y = d ? d[v * 3 + 1] * e[1] : 0, l = d ? d[v * 3 + 2] * e[2] : 0; wb.fill(0); let dedo = 0;
      for (let k = 0; k < 3; k++) { const a = r[v * 3 + k], g = w[v * 3 + k]; if (!g) continue; x += P[a * 3] * g; y += P[a * 3 + 1] * g; l += P[a * 3 + 2] * g; for (let j = 0; j < 4; j++) { const p = D.peso[a * 4 + j] / 255 * Math.max(0, g); wb[D.hueso[a * 4 + j]] += p; if (p && esDedo(D.hueso[a * 4 + j])) dedo += p; } }
      let s = 0; for (let k = 0; k < NB; k++) s += wb[k]; let X = 0, Y = 0, Z = 0; wj.fill(0);
      for (let k = 0; k < NB; k++) if (wb[k] > 1e-4) { const g = wb[k] / s, m = k * 12; X += g * (M[m] * x + M[m + 1] * y + M[m + 2] * l + M[m + 3]); Y += g * (M[m + 4] * x + M[m + 5] * y + M[m + 6] * l + M[m + 7]); Z += g * (M[m + 8] * x + M[m + 9] * y + M[m + 10] * l + M[m + 11]); wj[D.a[k]] += g; }
      if (mueve) [X, Y, Z] = mueve(X, Y, Z);
      let a = 0, b = 0; for (let k = 1; k < wj.length; k++) if (wj[k] > wj[a]) a = k; b = a ? 0 : 1; for (let k = 0; k < wj.length; k++) if (k !== a && wj[k] > wj[b]) b = k; const h = hueso === null ? null : typeof hueso === 'function' ? hueso(X) : hueso;
      S.p.push(X, Y, Z); if (h === null) S.h.push(a, b, wj[b] / Math.max(1e-6, wj[a] + wj[b])); else S.h.push(h, h, 0); const c = color(z[v], X, Y, Z, dedo); S.c.push(c[0], c[1], c[2]); S.q.push(c[3] ?? tipo, c[4] ?? brillo, (sombra?.[v] || 0) / 255); let u0 = uv[v * 2] / 65535, v0 = uv[v * 2 + 1] / 65535; if (mapa) [u0, v0] = mapa(u0, v0); if (tipo === TIPO.TELA) S.q[S.q.length-2] += materialPrenda(q,z[v],u0,v0);
      S.uv.push(u0, v0); S.n.push(infla);
      if (gesto) { S.g.push(caras.length); const L = new Float64Array(GE.length * 3); for (let j = 0; j < GE.length; j++) { const T = GE[j]; for (let k = 0; k < 3; k++) { const a = r[v * 3 + k] * 3, g = w[v * 3 + k]; L[j * 3] += T[a] * g; L[j * 3 + 1] += T[a + 1] * g; L[j * 3 + 2] += T[a + 2] * g; } } caras.push(L); } else S.g.push(-1);
    }
    return [b0, n];
  }
  const tinta = (q, T) => { const m = D.partes[q].media || {}, C = {}; return z => C[z] ||= (T[z] ? tejido(T[z]).map((v, k) => Math.min(6, v / Math.max(.004, m[z]?.[k] ?? .5))) : [1, 1, 1]); };
  const [tipoR, r1, r2 = '#17131f'] = G.ropa, casco = G.gorro?.[0] === 'casco', capucha = G.gorro?.[0] === 'capucha', corta = ['camiseta', 'chaleco', 'peto'].includes(tipoR), ojoY = (I.ojos[0][1] + I.ojos[1][1]) / 2, ojoZ = (I.ojos[0][2] + I.ojos[1][2]) / 2, cz = ojoZ - .085, cy = ojoY - .008;
  // Piel. Bajo la barbilla y dentro del cuello hay menos luz
  const barbilla = I.boca[1] - .052, sombra = (z, x, y, l) => { const k = 1 - .55 * sua(barbilla + .004, barbilla - .040, y) * sua(-.02, .05, l) * (1 - .5 * sua(barbilla - .05, barbilla - .13, y)); return [k, k * (.96 + .04 * k), k]; };
  let craneoR = null, conPelo = null, finCara = 0, indicesCara = 0;
  if (!casco) {
    const [d0, h0] = yield* pon('piel:cara', {
      tipo: 0, brillo: .34, gesto: true, color: sombra, mueve: modelarCara(R.cuerpo, ojoY, ojoZ),
    });
    finCara = h0; indicesCara = S.i.length;
    craneoR = conPelo = contorno(S.p, d0, h0, cy, cz, -.02);
    yield* pon('piel:dentro', { tipo: 0, brillo: .5, gesto: true, color: () => [.45, .34, .34] }); yield* pon('piel:oreja', { tipo: 0, brillo: .3, gesto: true }); }
  yield* pon('piel:cuello', { tipo: 0, brillo: .3, color: sombra, gesto: !casco }); yield* pon('piel:escote', { tipo: 0, brillo: .3, color: sombra, infla: tipoR === 'mono' ? -.008 : 0 });
  const gu = G.guante && lin(G.guante); yield* pon('piel:manos', { tipo: 0, brillo: .32, color: (z, x, y, l, dedo) => gu && !(G.medioGuante && dedo > .55) ? [...gu, 4, .34] : [1, 1, 1] });
  if (corta) { const ti = G.tatuaje && lin(G.tatuaje); yield* pon('piel:brazo', { tipo: 0, brillo: .3 }); yield* pon('piel:antebrazo', { tipo: 0, brillo: .3, color: (z, x, y) => ti && Math.sin(y * 165) > .1 ? ti.map((v, k) => .25 + v * [.4, .8, 1.2][k]) : [1, 1, 1] }); }
  if (!casco) {
    yield* pon('ojo', { tipo: 3, brillo: 1, color: (z, x) => [1, 1, 1], hueso: x => x > 0 ? H.CEJA_I : H.CEJA_D }); yield* pon('dientes', { tipo: 5, brillo: .8, gesto: true, color: () => [.92, .88, .82] }); yield* pon('pestana:' + (G.pestanas ? 'larga' : 'corta'), { tipo: 2, brillo: 0, gesto: true, color: () => [.008, .006, .006] });
    yield* pon('ceja:' + ((G.gordaCeja || 1) > 1.2 ? 'gruesa' : (G.gordaCeja || 1) < .9 ? 'fina' : 'media'), { tipo: 2, brillo: .05, gesto: true, color: (c => () => c)(lin(G.cejas || '#2a1a14')) });
    // Pelo: bajo un gorro se recoge
    const p = R.pelo ?? G.pelo?.[0], tapa = G.gorro && !['cinta', 'cascos'].includes(G.gorro[0]), q = PEINADO[p]; if (q && !(tapa && !/coleta|melena|bob|corto|rastas|lado|flequillo|trenzas/.test(q)) && !capucha) { const claro = c => { const m = Math.max(...c); return m > .33 ? c.map(v => v * .33 / m) : c; } /* de noche, el pelo claro no puede brillar más que las farolas */, A = claro(lin(G.pelo[1])), B = claro(lin(G.pelo[2] || G.pelo[1])), mechas = G.pelo[2] && G.pelo[2] !== G.pelo[1] && R.mechas !== 0, linea = ojoY + .030, infla = p === 'afro' ? 1.16 : 1; /* las mechas, de media melena a las puntas */
      const [d0, h0] = yield* pon('pelo:' + q, { tipo: 2, brillo: .30, color: (z, x, y, l) => { const m = mechas ? p === 'coleta' ? sua(-.095, -.150, l - cz) * .95 : /* en la coleta, solo la cola */ Math.max(sua(cy + .03, cy - .08, y), sua(.105, .150, hipo(x, (y - cy) * .8, l - cz))) * .92 : 0; return A.map((v, k) => v + (B[k] - v) * m); }, mueve: tapa ? (x, y, l) => { const frontal = (q === 'flequillo' || q === 'lado') ? sua(cz + .005, cz + .055, l) * sua(ojoY - .04, ojoY + .005, y) : 0, f = Math.max(sua(linea - .01, linea + .02, y), frontal); if (!f) return [x, y, l]; const r = hipo(x, y - cy, l - cz), margen = frontal > .1 ? .992 : 1.004, g = 1 + (Math.min(1, craneoR(x, y - cy, l - cz) * margen / r) - 1) * f; return [x * g, cy + (y - cy) * g, cz + (l - cz) * g]; } : p === 'corto' && R.cuerpo === 'bentor' ? (x,y,l) => {
        const frontal = sua(ojoZ+.003, ojoZ+.037,l) * sua(ojoY+.092, ojoY+.048,y);
        return [x, y+frontal*.006, l-frontal*.009];
      } : p === 'bob' ? (x, y, l) => {
        // Retirar el flequillo del ojo manteniendo la raíz y las puntas en su sitio.
        const m = sua(cz + .06, ojoZ + .006, l) * sua(.063, -.041, x) * Math.exp(-(((y - ojoY) / .068) ** 2));
        return [x - m * .026, y + m * .054, l - m * .015];
      } : infla !== 1 ? (x, y, l) => [x * infla, cy + (y - cy) * (y > cy ? infla : 1), cz + (l - cz) * infla] : null }); conPelo = contorno(S.p, d0, h0, cy, cz, -.02); }
    const ba = G.barba?.[0], par = ba === 'larga'; /* barba y bigote se reparten su hueco de la lámina */ if (par) yield* pon('barba:larga', { uv: (u, v) => [.75 + (u - .75) * .7, v], tipo: 2, brillo: .18, gesto: true, color: (c => () => c)(lin(G.barba[1])) }); if (['larga', 'mostacho', 'bigote'].includes(ba)) yield* pon('barba:bigote', { uv: par ? (u, v) => [.925 + (u - .75) * .3, v] : null, tipo: 2, brillo: .18, gesto: true, color: (c => () => c)(lin(G.barba[1])) });
  }
  // Ropa. Con dos prendas, cada una usa media lámina
  const inicioRopa = S.i.length;
  const izq = (u, v) => [.375 + (u - .375) * .5, v], der = (u, v) => [.6875 + (u - .375) * .5, v], F = G.camiseta || '#e8e4da', T = G.pantalon || '#262433', dos = LAMINA[tipoR]?.[1];
  if (['cazadora', 'chaleco', 'abrigo'].includes(tipoR)) { const c = tinta(tipoR, [r1, F, T]); const bajo = I.cintura[1] - .19, vuelo = tipoR === 'abrigo' ? (x, y, l) => { /* la falda del abrigo cae con pliegues, no como una tabla */ const t = sua(bajo, bajo - .42, y); if (!t) return [x, y, l]; const a = Math.atan2(x, l), k = 1 + t * (.050 * Math.sin(a * 7 + .6) + .030 * Math.sin(a * 13 + 2.1) - .03); return [x * k, y + .010 * t * Math.sin(a * 5 + 1), l * k]; } : null; yield* pon(tipoR, { brillo: G.lana ? .015 : .09, color: z => z ? [...c(z), 1, .05] : c(z), mueve: vuelo }); }
  else if (tipoR === 'mono') { const q = R.mujer ? 'monoF' : 'mono'; yield* pon(q, { brillo: .11, color: tinta(q, [r1, r2]) }); }
  else if (tipoR === 'peto') yield* pon('peto', { brillo: .06, color: tinta('peto', [r1, F, null, '#22242a']) });
  else { if (tipoR !== 'camiseta') yield* pon(tipoR, { brillo: .05, color: tinta(tipoR, [r1]), uv: izq, infla: .004 }); yield* pon('camiseta', { brillo: .05, color: tinta('camiseta', [tipoR === 'camiseta' ? r1 : F, tipoR === 'camiseta' ? r2 : F, T]), zonas: tipoR === 'sudadera' ? [2] : null, uv: dos ? der : null }); }
  const finRopa = S.i.length;
  const za = R.bota ? 'bota' : 'zapatilla'; yield* pon(za, { brillo: R.bota ? .45 : .22, color: tinta(za, [G.zapato]) });
  // --- Lo que no es de tela ni de piel: gorros, gafas y adornos, hechos a mano en la cabeza de siempre y llevados a esta
  const o = adornos.nuevo(); o.borde = .0075; o.fino = lejos ? .58 : 1; const K = adornos.craneo({ cara: 1 }), CY = .205, cab = .53, desde = () => o.p.length, lleva = (a, f) => { for (let k = a; k < o.p.length; k += 3) { const q = f(o.p[k], o.p[k + 1], o.p[k + 2]); o.p[k] = q[0]; o.p[k + 1] = q[1]; o.p[k + 2] = q[2]; } }, aqui = { cab: (x, y, z) => [x * cab, cy + (y - CY) * .62, cz + z * .60] };
  const frente = (x, y) => [x, y, .162 * 1.04 - 2.4 * x * x]; // la cara de siempre, sin relieve
  let punto = null, integral = null, bucles = null;
  if (casco) { pieza.con(o, H.CABEZA, [0, 0, 0]); integral = cascoIntegral(o, cy, cz, tejido(G.gorro[1]).map(v => v * .9), lin(G.gorro[2] || '#fff0d2').map(v => v * .7)); }
  else { pieza.con(o, H.CABEZA, [0, 0, 0]); o.brillo = .08; const g = G.gorro;
    if (R.pelo === 'afro' && (!g || g[0] === 'cascos')) bucles = rizos(o, cy, cz, G.pelo[1], craneoR, conPelo);
    // Cada gorro se amolda a la cabeza que lo lleva: conserva su grosor y su dibujo, y la superficie es la de verdad
    const calza = (R, holgura) => (x, y, z) => { y -= CY; const r = hipo(x, y, z) || 1e-6, a = Math.atan2(x / .150, z / .162), b = Math.asin(acotar(y / .186 / hipo(x / .150, y / .186, z / .162), -1, 1)), q = K(a, b, 1), s = r / hipo(q[0], q[1] - CY, q[2]), X = x * .53, Y = y * .62, Z = z * .60, l = hipo(X, Y, Z) || 1e-6, m = R(X, Y, Z) * (1 + (s - 1) * .72) + holgura; return [X / l * m, cy + Y / l * m, cz + Z / l * m]; }, ceja = q => { if (['beanie', 'gorra', 'marinero', 'atras'].includes(g[0]) && q[2] > cz - .02) q[1] = Math.max(q[1], ojoY + .034); return q; }; if (capucha) capuchaReal(o, cy, cz, I.cuello[1] - .035, tejido(g[1])); else if (g && adornos.GORROS[g[0]]) { const a = desde(); adornos.GORROS[g[0]](o, K, tejido(g[1]), tejido(g[2] || '#17131f')); const en = ['beanie', 'gorra', 'marinero', 'atras'].includes(g[0]) ? calza(craneoR, .0025) : g[0] === 'cinta' ? calza(conPelo, -.006) : g[0] === 'cascos' && conPelo !== craneoR ? (x, y, z) => { /* la diadema, por encima del pelo; las orejeras, en su sitio */ const q = aqui.cab(x * 1.05, CY + (y - CY) * 1.07, z * 1.07), Y = q[1] - cy, l = hipo(q[0], Y, q[2] - cz), t = sua(.035, .075, Y), m = 1 + (Math.max(l, conPelo(q[0], Y, q[2] - cz) + .006) / l - 1) * t; return [q[0] * m, cy + Y * m, cz + (q[2] - cz) * m]; } : (x, y, z) => aqui.cab(x * 1.05, CY + (y - CY) * 1.07, z * 1.07); lleva(a, (x, y, z) => ceja(en(x, y, z))); if (['beanie', 'marinero'].includes(g[0])) punto = [a / 3, o.p.length / 3]; }
    yield; o.brillo = .9;
    if (G.gafas?.[0] === 'frente') integral = gafasTaller(o, cy, cz, lin(G.gafas[1] || '#ffaa32'), craneoR);
    else if (G.gafas) { const a = desde(); adornos.GAFAS[G.gafas[0]]?.(o, (x, h, s = 0) => frente(x, h + CY).map((v, k) => k === 2 ? v + s : v), lin(G.gafas[1] || '#17131f'), G); lleva(a, (x, y, z) => { const q = aqui.cab(x, y, z); q[2] = cz + z * .60 + (z > .13 ? .010 : .010 * z / .13); if (G.gafas[0] === 'redondas') q[2] += .004 * sua(.04, .15, z);
      q[1] -= .003; return q; }); }
    yield; if (G.pendiente) { const a = desde(); adornos.PENDIENTES[G.pendiente]?.(o, K); lleva(a, (x, y, z) => [Math.sign(x) * (.078 + (Math.abs(x) - .150) * .5), cy + (y - CY) * .62 - .010, cz - .008 + z * .6]); } }
  let fT = null, fP = null; // triángulos y puntos ordenados por altura, para no mirarlos todos cada vez
  const franjasT = () => { if (fT) return fT; fT = new Map(); for (let t = 0; t < nt; t += 3) { const a = S.p[S.i[t] * 3 + 1], b = S.p[S.i[t + 1] * 3 + 1], c = S.p[S.i[t + 2] * 3 + 1]; for (let q = Math.floor(Math.min(a, b, c) * 50), h = Math.floor(Math.max(a, b, c) * 50); q <= h; q++) { const L = fT.get(q); if (L) L.push(t); else fT.set(q, [t]); } } return fT; };
  const franjasP = () => { if (fP) return fP; fP = new Map(); for (let k = 0; k < np; k += 3) { const q = Math.floor(S.p[k + 1] * 50), L = fP.get(q); if (L) L.push(k); else fP.set(q, [k]); } return fP; };
  yield; const hy = I.brazo[0][1], hx = I.brazo[0][0], nt = S.i.length, pecho = (x, y) => { /* la tela que hay justo delante de ese punto */ let z = -9; const p = S.p; for (const t of franjasT().get(Math.floor(y * 50)) || []) { const a = S.i[t] * 3, b = S.i[t + 1] * 3, c = S.i[t + 2] * 3; if ((p[a] < x && p[b] < x && p[c] < x) || (p[a] > x && p[b] > x && p[c] > x) || (p[a + 1] < y && p[b + 1] < y && p[c + 1] < y) || (p[a + 1] > y && p[b + 1] > y && p[c + 1] > y)) continue; const d = (p[b + 1] - p[c + 1]) * (p[a] - p[c]) + (p[c] - p[b]) * (p[a + 1] - p[c + 1]); if (Math.abs(d) < 1e-10) continue; const u = ((p[b + 1] - p[c + 1]) * (x - p[c]) + (p[c] - p[b]) * (y - p[c + 1])) / d, v = ((p[c + 1] - p[a + 1]) * (x - p[c]) + (p[a] - p[c]) * (y - p[c + 1])) / d; if (u < 0 || v < 0 || u + v > 1) continue; const q = u * p[a + 2] + v * p[b + 2] + (1 - u - v) * p[c + 2]; if (q > z && q < .4) z = q; } return [x, y, z > -9 ? z : .13]; }, pierna = (x, y, lado) => { let q = null, m = -9; for (let k = 0; k < S.p.length; k += 3) if (S.p[k] * x > 0 && Math.abs(S.p[k + 1] - y) < .03 && Math.abs(S.p[k]) < .30) { const v = lado ? Math.abs(S.p[k]) : S.p[k + 2]; if (v > m) { m = v; q = [S.p[k], S.p[k + 1], S.p[k + 2]]; } } return q || [x, y, .08]; };
  // Lo cosido a la tela se dobla con ella: toma los huesos del punto más cercano
  const np = S.p.length, cosido = (x, y, z) => { let m = 9, q = 0; const F = franjasP(), y0 = Math.floor(y * 50); for (let n = 0; n < 150 && Math.max(0, n - 1) ** 2 / 2500 <= m; n++) for (const h of n ? [y0 - n, y0 + n] : [y0]) for (const k of F.get(h) || []) { const d = (S.p[k] - x) ** 2 + (S.p[k + 1] - y) ** 2 + (S.p[k + 2] - z) ** 2; if (d < m || d === m && k < q) { m = d; q = k; } } const [a, b, w] = [S.h[q], S.h[q + 1], S.h[q + 2]]; return a === H.PECHO ? [b, w] : [a, b === H.PECHO ? 1 - w : 1]; };
  o.brillo = .25; pieza.con(o, H.PECHO, [0, 0, 0], cosido); const posa = (x, y, d = .020) => { /* un punto del pecho y hacia dónde mira la tela ahí */ const q = pecho(x, y), a = pecho(x + d, y)[2] - pecho(x - d, y)[2], b = pecho(x, y + d)[2] - pecho(x, y - d)[2]; return [q, { gy: Math.atan2(-a, 2 * d), gx: Math.atan2(b, 2 * d) * .8 }]; };
  yield; const parche = casco ? null : coserParche(o, G, pecho, hy, hx);
  o.brillo = .25;
  yield; if (tipoR === 'mono') { // cremallera y cinturón: lo que hace de un mono blanco un mono de carreras
    const cinta = (L, c, a, g = .0055) => { const Z = L.map(q => q[2]); pieza.tubo(o, pieza.curva(L.map((q, k) => [q[0], q[1], (Z[Math.max(0, k - 1)] + Z[k] * 2 + Z[Math.min(Z.length - 1, k + 1)]) / 4 + .0105, a, g]), 3), c, { nu: 8, eje: [0, 1, 0] }); };
    const cy2 = I.cintura[1] + .02, cintura = Array.from({ length: 11 }, (_, k) => pecho((k / 5 - 1) * .115, cy2));
    cinta(cintura, pieza.NEGRO, .017, .005); { const [q, g] = posa(0, cy2); o.brillo = .8; pieza.bola(o, [q[0], q[1], q[2] + .012], [.024, .017, .006], G.hebilla ? lin(G.hebilla) : pieza.METAL, { ...g, e: .5, nu: 16, nv: 8 }); o.brillo = .25; }
    yield; { const L = []; for (let y = cy2 + .03; y < hy + .035; y += .035) { const q = pecho(0, y); L.push([q[0], q[1], q[2] + .0015, .0042, .0030]); } o.brillo = .7; pieza.tubo(o, pieza.curva(L, 2), pieza.METAL, { nu: 6, eje: [1, 0, 0] }); o.brillo = .25; }
  }
  yield; if (G.charretera && tipoR !== 'mono') for (const l of [-1, 1]) pieza.tubo(o, pieza.curva([[l * (hx - .085), hy + .072, -.012, .004, .020], [l * (hx - .035), hy + .064, -.012, .004, .021], [l * (hx + .010), hy + .042, -.012, .004, .020]], 3), lin(G.charretera), { nu: 10, eje: [0, 1, 0] });
  yield; if (G.botones) for (let k = 0; k < 3; k++) for (const l of G.botones === 2 ? [-1, 1] : [1]) pieza.bola(o, pecho(l * .062, hy - .20 - k * .075), [.0085, .0085, .004], G.boton ? lin(G.boton) : pieza.ORO, { nu: 10, nv: 6 });
  pieza.con(o, H.CADERA, [0, 0, 0]); for (const l of [-1, 1]) { if (G.rodillera && tipoR !== 'abrigo') { const q = pierna(l * .1, .50, false); pieza.bola(o, [q[0], q[1], q[2] + .004], [.036, .050, .011], tejido(G.rodillera), { e: .6, nu: 16, nv: 10 }); } if (G.cargo && tipoR !== 'abrigo') { const q = pierna(l * .1, .66, true); pieza.bola(o, [q[0] - l * .003, q[1], q[2]], [.011, .058, .044], tejido(T).map(v => v * .85), { e: .45, nu: 14, nv: 8 }); } }
  yield; if (R.trae === 'llave' || R.trae === 'martillo') { const m = I.mano[1], y = m[1] - .088, z = m[2] + .012, x = m[0]; o.brillo = .75; pieza.con(o, H.ANTE_D, [x, y, z]); if (R.trae === 'llave') { pieza.tubo(o, [[0, 0, -.11, .0085], [0, 0, .11, .0085]], pieza.METAL, { nu: 10 }); pieza.aro(o, [0, 0, .132], .021, .0085, pieza.METAL, { gy: 1.57, arco: 4.8, desde: 2.2 }); } else { pieza.tubo(o, [[0, 0, -.12, .013], [0, 0, .15, .013]], lin('#7a4e2c'), { nu: 10 }); pieza.bola(o, [0, 0, .18], [.032, .058, .030], pieza.METAL, { e: .45, nu: 18, nv: 12 }); } }
  // Un pañuelo cruzado bajo la barbilla. La caída sigue la superficie de la camisa.
  const inicioPanuelo = o.p.length/3;
  if (R.trae === 'cuello') {
    const A = tejido('#28252a'), B = tejido('#413934'), [, y0, z0] = I.cuello;
    o.brillo = .09;
    pieza.con(o, H.PECHO, [0, 0, 0]);
    for (let k=0; k<3; k++) {
      const L = [];
      for (let i=0; i<=40; i++) {
        const a = i/40*Math.PI*2, frente = Math.max(0,Math.cos(a));
        const r = .083 + .003*Math.sin(a*7+k) - k*.003;
        L.push([Math.sin(a)*r, y0-.045+k*.017-.046*frente+.013*Math.sin(a*2+k),
          z0-.006+Math.cos(a)*r, .018+.004*Math.sin(5*a+k), .012]);
      }
      pieza.tubo(o,L,k===1?B:A,{nu:10,eje:[0,1,0]});
    }
    pieza.piel(o,26,10,(u,v)=>{
      const x = (1-2*u)*(.069-.055*v)-.013*v;
      const y = y0-.058-.081*v+.37*Math.abs(x)+.10*x;
      const onda = Math.sin(19*u+2*v)*.004+Math.sin(v*17+u*5)*.002;
      const z = pecho(x,y)[2]+.013+onda;
      return [x,y,z];
    },A,{abierta:true});
  }
  yield; { const b0 = S.p.length / 3; for (let k = 0; k < o.p.length; k++) S.p.push(o.p[k]); for (let k = 0; k < o.h.length; k++) S.h.push(o.h[k]); for (let k = 0; k < o.p.length / 3; k++) { S.c.push(o.c[k * 3], o.c[k * 3 + 1], o.c[k * 3 + 2]); const uv = parche?.uv[k - parche.inicio];
      let tipo = TIPO.LISO;
      if (k >= inicioPanuelo) tipo = 6;
      else if (uv) tipo = BORDADO;
      else if (punto && k >= punto[0] && k < punto[1]) tipo = 6;
      else if (integral && k >= integral.inicio && k < integral.fin) tipo = CALOTA;
      else if (integral && k >= integral.visor && k < integral.cierre) tipo = VISOR;
      else if (bucles && k >= bucles[0] && k < bucles[1]) tipo = RIZOS;
      S.q.push(tipo, o.q[k * 2 + 1], 0);
      S.uv.push(uv?.[0] ?? .34, uv?.[1] ?? .96); S.g.push(-1); S.n.push(0); } for (const i of o.i) S.i.push(b0 + i); }
  // Normales: los puntos partidos por la textura comparten la suya
  const n = S.p.length / 3, N = new Float32Array(n * 3), W = new Map(), mismo = new Int32Array(n); for (let k = 0; k < n; k++) { if (!(k & 511)) yield; const id = `${Math.round(S.p[k * 3] * 9e3)},${Math.round(S.p[k * 3 + 1] * 9e3)},${Math.round(S.p[k * 3 + 2] * 9e3)},${S.q[k * 3]}`; const v = W.get(id); if (v === undefined) W.set(id, mismo[k] = k); else mismo[k] = v; }
  for (let t = 0; t < S.i.length; t += 3) { if (t % 6144 === 0) yield; const [a, b, c] = [S.i[t] * 3, S.i[t + 1] * 3, S.i[t + 2] * 3], p = S.p, ax = p[b] - p[a], ay = p[b + 1] - p[a + 1], az = p[b + 2] - p[a + 2], bx = p[c] - p[a], by = p[c + 1] - p[a + 1], bz = p[c + 2] - p[a + 2], q = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx]; for (const v of [a, b, c]) { const m = mismo[v / 3] * 3; N[m] += q[0]; N[m + 1] += q[1]; N[m + 2] += q[2]; } }
  yield; for (let k = 0; k < n; k++) { const m = mismo[k] * 3; if (m === k * 3) { const l = hipo(N[m], N[m + 1], N[m + 2]) || 1; N[m] /= l; N[m + 1] /= l; N[m + 2] /= l; } else for (let j = 0; j < 3; j++) N[k * 3 + j] = N[m + j]; if (S.n[k]) for (let j = 0; j < 3; j++) S.p[k * 3 + j] += N[k * 3 + j] * S.n[k]; }
  let normales = N;
  if (finCara && !lejos && detalle) {
    const extra = [];
    yield* peinar(S,G,extra,{ ojoY, ojoZ, fin: finCara, contorno: conPelo, nivel: detalle });
    const pulidas = detalle === 2 ? yield* pulirCara(S,N,caras,finCara,indicesCara) : [];
    normales = new Float32Array(S.p.length);
    normales.set(N); normales.set(extra,N.length); normales.set(pulidas,N.length+extra.length);
  }
  const cantos = yield* costuras(S,inicioRopa,finRopa);
  yield; const g = new BufferGeometry();
  g.setAttribute('aCanto',new BufferAttribute(cantos,1));
  for (const [k, v, c] of [['position', S.p, 3], ['normal', normales, 3], ['color', S.c, 3], ['aH', S.h, 3], ['aQ', S.q, 3], ['uv', S.uv, 2], ['aG', S.g, 1]]) g.setAttribute(k, new BufferAttribute(v instanceof Float32Array ? v : new Float32Array(v), c)); g.setIndex(new BufferAttribute(S.g.length > 65535 ? new Uint32Array(S.i) : new Uint16Array(S.i), 1)); g.computeBoundingSphere();
  // Lo que mueve cada gesto, en una textura: un bloque de filas por gesto
  yield; const filas = Math.ceil(Math.max(1, caras.length) / ANCHO), t = new Float32Array(ANCHO * filas * GE.length * 4); for (let k = 0; k < caras.length; k++) for (let j = 0, L = caras[k]; j < GE.length; j++) { const q = ((j * filas + Math.floor(k / ANCHO)) * ANCHO + k % ANCHO) * 4; t[q] = L[j * 3]; t[q + 1] = L[j * 3 + 1]; t[q + 2] = L[j * 3 + 2]; }
  const tg = new DataTexture(t, ANCHO, filas * GE.length, RGBAFormat, FloatType); tg.minFilter = tg.magFilter = NearestFilter; tg.needsUpdate = true; g.addEventListener('dispose', () => tg.dispose());
  const s = Array.from({ length: HUESOS.length }, () => [0, 0, 0]), po = (k, v) => { s[H[k]] = v; }; po('PECHO', I.cintura); po('CABEZA', [0, I.cabeza[1] - .012, I.cabeza[2]]); po('BRAZO_I', I.brazo[0]); po('BRAZO_D', I.brazo[1]); po('ANTE_I', I.ante[0]); po('ANTE_D', I.ante[1]); po('OJOS', [0, ojoY, ojoZ]); po('PARPADO', [0, ojoY, ojoZ]); po('CEJA_I', I.ojos[0]); po('CEJA_D', I.ojos[1]); for (const k of ['BOCA', 'LABIO_S', 'LABIO_I']) po(k, I.boca); po('DEDO', I.dedo); po('YEMA', I.yema); po('TELA', [0, I.cuello[1] - .01, I.cuello[2] - .10]);
  return { g, G, real: true, gestos: tg, filas, ojosY: ojoY, nx: hx, boca: I.boca, cejas: [I.ojos[0], I.ojos[1]], ojos: [0, ojoY, ojoZ], sitios: s };
}
/** Qué pieza de pelo lleva cada peinado del editor */
const PEINADO = { corto: 'corto', rizado: 'afro', afro: 'afro', trenzas: 'trenzas', rastas: 'rastas', cresta: 'cresta', flequillo: 'flequillo', lado: 'lado', coleta: 'coleta', mono: 'mono', bob: 'bob2', bob2: 'bob', melena: 'melena' };
const LAMINA = { cazadora: ['cazadora'], chaleco: ['cazadora'], camiseta: ['camiseta'], peto: ['peto'], sudadera: ['sudadera', 'camiseta'], abrigo: ['cazadora'] };

/** Lo mismo, de una vez */
export function hacerGente(ori, lejos = false, registro = null) { const g = tejerGente(ori, lejos, registro); let q; do q = g.next(); while (!q.done); return q.value; }

// --- La lámina: piel, ojos, pelo y telas de alguien, juntos en una sola textura -------------------------
const imagenes = new Map(), laminas = new Map(); let traer = null, detalle = 0, lado = 1024, uso = 0, masc = null;
/** bajar: de recursos.js. grande: láminas de 2048 */
export function prepararGente(bajar, grande, nivel = grande ? 2 : 0) {
  traer = bajar; lado = grande ? 2048 : 1024; detalle = nivel;
}
const imagen = f => { let q = imagenes.get(f); if (!q) { q = traer('gente/' + f).then(r => r.blob()).then(b => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); imagenes.set(f, q); q.catch(() => imagenes.delete(f)); if (imagenes.size > 26) for (const [k, v] of imagenes) { if (k === f) break; imagenes.delete(k); v.then(i => setTimeout(() => i.close?.(), 4000)); break; } } return q; };
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
async function mascaras() { // de una hoja en gris a manchas con transparencia
  return masc ||= imagen('mascaras.png').then(im => { const w = im.width / 5, h = im.height / 2, M = {}; D.mascaras.forEach((n, k) => { const c = lienzo(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, -(k % 5) * w, -Math.floor(k / 5) * h); const d = x.getImageData(0, 0, w, h); for (let i = 0; i < d.data.length; i += 4) { d.data[i + 3] = d.data[i]; d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; } x.putImageData(d, 0, 0); M[n] = c; }); return M; });
}
const hex = c => '#' + c.map(v => Math.round(acotar(v, 0, 1) ** (1 / 2.2) * 255).toString(16).padStart(2, '0')).join('');
async function pintar(ori, x, k) {
  const G = ficha(ori);
  const R = G.real, S = D.sitio, pon = async (f, s, r = null) => { const im = await imagen(f), [a, b, w, h] = S[s]; if (r) x.drawImage(im, ...r, a * k, b * k, w * k, h * k); else x.drawImage(im, a * k, b * k, w * k, h * k); }, tr = G.ropa[0], casco = G.gorro?.[0] === 'casco';
  const piel = await imagen(`piel_${R.piel}.webp`), M = await mascaras(); x.drawImage(piel, 0, 0, 768 * k, 1880 * k);
  x.globalCompositeOperation = 'multiply'; x.fillStyle = hex(lin(G.piel).map((v, j) => Math.min(1, v * [.84, .92, 1.30][j] / D.pieles[R.piel][j]))); x.fillRect(0, 0, 768 * k, 1880 * k); if (R.piel === 'el3') { /* esta foto trae la frente amarilla y los ojos anaranjados: un solo tono para todo */ x.globalCompositeOperation = 'color'; x.globalAlpha = .62; x.fillStyle = hex(lin(G.piel).map(v => v * .8)); x.fillRect(0, 0, 768 * k, 1676 * k); x.globalAlpha = 1; } x.globalCompositeOperation = 'source-over';
  const [cx, cy, cw, ch] = S.cara, mancha = (n, color, alfa, modo = 'source-over') => { const c = lienzo(M[n].width, M[n].height), y = c.getContext('2d'); y.drawImage(M[n], 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = color; y.fillRect(0, 0, c.width, c.height); x.globalAlpha = alfa; x.globalCompositeOperation = modo; x.drawImage(c, cx * k, cy * k, cw * k, ch * k); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; };
  if (!casco) {
    const p = R.pelo ?? G.pelo?.[0], osc = c => hex(lin(c).map(v => v * .55)); if (p && p !== 'calvo') mancha('cuero', osc(G.pelo[1]), p === 'rapado' ? .86 : p === 'trenzas' ? .55 : .80);
    if (G.rubor) mancha('rubor', '#c8503c', .22 * G.rubor); if (G.labio && G.labio !== '#8a4a3a') mancha('labios', G.labio, G.labios ? .38 : .18, 'multiply'); if (G.labios) mancha('labios', G.labio, .19); if (G.sombraOjos) mancha('parpado', G.sombraOjos, .46); else if (G.pestanas) mancha('parpado', '#2a1a1a', .30);
    const b = G.barba; if (b) mancha('barba', osc(b[1]), ({ sombra: .50, perilla: .30, bigote: .22, mostacho: .30, barba: .92, larga: .80, recortada: .48 }[b[0]] ?? .4) * (lin(b[1])[0] > .3 ? .45 : 1)); for (const m of G.marcas || []) if (M[m]) mancha(m, { pecas: '#6a3420', cicatriz: '#e2a696', tizne: '#1c1a1e', tirita: '#d9b48c' }[m], { pecas: .34, cicatriz: .42, tizne: .52, tirita: 1 }[m]); if (G.pintura) mancha('pintura', G.pintura, .88);
    const o = OJO[R.ojo] ?? 0; await pon('ojos.webp', 'ojo', [168 * o, 0, 168, 168]); if (R.ojo === 'violeta') { const [a, b, w, h] = S.ojo; x.globalCompositeOperation = 'color'; x.globalAlpha = .55; x.fillStyle = '#7a4cff'; x.beginPath(); x.arc((a + w / 2) * k, (b + h / 2) * k, w * .24 * k, 0, 7); x.fill(); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
    await pon('dientes.webp', 'dientes'); await pon(`pestana_${G.pestanas ? 'larga' : 'corta'}.webp`, 'pestana'); await pon(`ceja_${(G.gordaCeja || 1) > 1.2 ? 'gruesa' : (G.gordaCeja || 1) < .9 ? 'fina' : 'media'}.webp`, 'ceja'); if (PEINADO[p]) await pon(`pelo_${PEINADO[p]}.webp`, 'pelo');
    if (b?.[0] === 'larga') { const [a, c, w, h] = S.barba; x.drawImage(await imagen('barba_larga.webp'), a * k, c * k, w * .7 * k, h * k); x.drawImage(await imagen('barba_bigote.webp'), (a + w * .7) * k, c * k, w * .3 * k, h * k); } else if (['mostacho', 'bigote'].includes(b?.[0])) await pon('barba_bigote.webp', 'barba');
  }
  pintarParche(x, k, G);
  const L = LAMINA[tr] || [tr === 'mono' && R.mujer ? 'monoF' : tr], [a, b, w, h] = S.ropa; for (let j = 0; j < L.length; j++) x.drawImage(await imagen(`ropa_${L[j]}.webp`), (a + w / L.length * j) * k, b * k, w / L.length * k, h * k); await pon(`zapato_${R.bota ? 'bota' : 'zapatilla'}.webp`, 'zapato');
}
const OJO = { cafe: 0, miel: 1, verde: 2, azul: 3, gris: 4, violeta: 3 };
/** La lámina de una ficha. listo(textura) se llama cuando está pintada; suelta() cuando ya no hace falta */
export function pedirLamina(id, G, listo) {
  const tez = cargarTez(G, traer, lado === 2048);
  let q = laminas.get(id); if (!q) { const c = lienzo(lado, lado); q = { usan: 0, t: null, hecha: pintar(G, c.getContext('2d'), lado / 2048).then(() => { const t = new CanvasTexture(c); t.flipY = false; t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4; t.onUpdate = () => { c.width = c.height = 1; t.onUpdate = null; }; q.t = t; }) }; laminas.set(id, q); q.hecha.catch(() => { if (laminas.get(id) === q) laminas.delete(id); }); }
  q.usan++; q.uso = ++uso; let viva = true; Promise.all([q.hecha,tez]).then(([,mapa]) => { if (viva) listo(q.t,mapa); }, () => {});
  return () => { if (!viva) return; viva = false; q.usan--; q.uso = ++uso; const libres = [...laminas].filter(([, v]) => !v.usan && v.t).sort((a, b) => a[1].uso - b[1].uso); while (libres.length > 2) { const [k, v] = libres.shift(); v.t.dispose(); laminas.delete(k); } };
}
