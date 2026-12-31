// Las escenas en pie: coloca a los personajes en la calle, los hace hablar y lleva la cámara de cara en cara.
import { crearReparto } from './personas.js';
import { GENTE } from './historia.js';
import { hipo } from './hipo.js';

const env = a => Math.atan2(Math.sin(a), Math.cos(a)), acotar = (v, a, b) => Math.min(b, Math.max(a, v)), suave = k => k * k * (3 - 2 * k);
// Sitios frente al coche: metros hacia delante y hacia la izquierda. Los primeros, los mejores
const SITIOS = [[5.4, 1.25], [5.6, -1.35], [6.7, 0], [6.4, 2.9], [6.6, -3.0], [7.8, 1.5], [7.9, -1.6]];
const lente = (cam, fov) => { const n = fov + (cam.aspect < 1 ? 20 : 0); if (Math.abs(cam.fov - n) > .01) { cam.fov = n; cam.updateProjectionMatrix(); } };

/** suelo(x, z, y): altura del suelo cerca de y. charla(): lo que se está diciendo */
export function crearCareo(escena, { suelo, charla, diccion = () => null, calma = false, alCortar = () => {} }) {
  const R = crearReparto(escena); let B = null, dicho = null, n = 0, t = 0, ultimo = null;
  const e = {
    reparto: R, get activo() { return R.lista.length > 0; }, get hay() { return R.lista.map(a => a.quien); },
    /** Todo se mide desde aquí: { x, y, z, rumbo } */
    base(b) { B = { x: b.x, y: b.y, z: b.z, rumbo: b.rumbo }; dicho = ultimo = null; n = 0; t = 0; },
    punto(f, l) { const s = Math.sin(B.rumbo), c = Math.cos(B.rumbo), x = B.x + f * s + l * c, z = B.z + f * c - l * s; return { x, y: suelo(x, z, B.y), z }; },
    /** De pie en (f, l). mira: a qué punto da la cara; si no, a la base */
    poner(quien, f, l, { mira = null, ...mas } = {}) { const p = e.punto(f, l), m = mira ? e.punto(...mira) : B; return R.traer(quien, { ...p, rumbo: Math.atan2(m.x - p.x, m.z - p.z) }, { filo: GENTE[quien]?.color || '#4fd8ff', ...mas }); },
    /** Coloca a varios donde quepan, sin meterse en ningún coche */
    llenar(L, coches) { const libres = SITIOS.filter(q => { const p = e.punto(...q); return coches.every(c => { const dx = p.x - c.x, dz = p.z - c.z, s = Math.sin(c.rumbo), k = Math.cos(c.rumbo); return Math.abs(dx * s + dz * k) > 2.9 || Math.abs(dx * k - dz * s) > 1.5; }); }); L.forEach((q, k) => { const S = libres[k] || SITIOS[k % SITIOS.length]; e.poner(q, S[0], S[1]); }); },
    quitar() { R.echar(); dicho = ultimo = null; },
    /** Espera a que todos tengan la ropa puesta, para que no salgan de uno en uno. Con tope, por si algo no llega */
    async listos(ms = 4000) { const fin = performance.now() + ms; while (R.lista.some(a => a.lista === false) && performance.now() < fin) await new Promise(r => setTimeout(r, 30)); },
    paso(dt) {
      if (!R.lista.length) return; t += dt; for (const a of R.lista) a.raiz.visible = true; const h = charla(); if (h !== dicho) { dicho = h; if (h?.quien) { if (h.quien !== ultimo || n % 3 === 0) { n++; t = 0; alCortar(); } if (h.quien === 'bentor' && R.de('polvo')) { /* se quita el casco */ const a = R.de('polvo').raiz; R.traer('bentor', { ...a.position, rumbo: a.rotation.y }, { filo: '#e0b07a' }); R.echar('polvo'); } ultimo = h.quien; const a = R.de(h.quien); a?.actua(h.gesto || 'normal'); } }
      const q = R.de(dicho?.quien); for (const a of R.lista) { a.habla = a === q; a.diccion = a.habla ? diccion() : null; a.ligera = R.lista.length > 3 && a.quien !== ultimo; let m = 0; if (q && a !== q) { const p = a.raiz.position, o = q.raiz.position; m = acotar(env(Math.atan2(o.x - p.x, o.z - p.z) - a.raiz.rotation.y), -1, 1); if (a.gesto !== 'normal' && t > .6 && !a.fijo) { a.actua('normal'); a.pose = null; } } a.mira += (m - a.mira) * (1 - Math.exp(-dt * 5)); } R.paso(dt);
    },
    /** La cámara mira a quien habla. Cambia de plano con cada persona y se acerca un poco mientras dura la frase */
    camara(cam) {
      const a = R.de(ultimo) || R.lista[0]; if (!a) return false; const al = a.raiz.scale.x, p = a.raiz.position, r = a.raiz.rotation.y, k = calma ? .5 : suave(Math.min(1, t / 5)), l = n % 2 ? 1 : -1;
      // Alturas respecto a los ojos. Plano corto, medio y primer plano, con espacio hacia la mirada.
      const ojos = a.K.ojosY || 1.665;
      const [an, d, h, m, fov] = [[.39, 1.48, -.04, -.126, 30], [.53, 2.15, -.31, -.224, 34], [.29, 1.32, .042, -.080, 29]][n % 3];
      const g = r + l * (an - .075 * k), D = d * (1 - .062 * k) * al;
      const aire = Math.min(1, cam.aspect) * l * D * .048;
      cam.position.set(p.x + Math.sin(g) * D, p.y + (ojos + h) * al, p.z + Math.cos(g) * D);
      lente(cam, fov);
      cam.lookAt(p.x - Math.cos(g) * aire, p.y + (ojos + m) * al, p.z + Math.sin(g) * aire);
      cam.userData.focoActor = D - .105 * al;
      for (const o of R.lista) if (o !== a) o.raiz.visible = hipo(o.raiz.position.x - cam.position.x, o.raiz.position.z - cam.position.z) > 1.75;
      return true;
    },
    /** Toma libre medida desde la base: de y a son [f, l, altura]; mira, el punto al que apunta */
    toma: (de, a, m0, m1 = m0, fov = 44) => (cam, k) => { const q = suave(k), v = i => de[i] + (a[i] - de[i]) * q, w = i => m0[i] + (m1[i] - m0[i]) * q, p = e.punto(v(0), v(1)), o = e.punto(w(0), w(1)); cam.position.set(p.x, p.y + v(2), p.z); lente(cam, fov); cam.lookAt(o.x, o.y + w(2), o.z); },
  };
  return e;
}
