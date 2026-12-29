// Lo que está dibujado dentro de una malla grande y se puede romper. En pie no cuesta nada: es parte de la malla de su calle.
// Al golpearlo, sus caras salen de ahí y pasan a una malla propia que sigue a la pieza de la física; las luces que llevara se apagan.
import { BufferAttribute, BufferGeometry, Group, Matrix4, Mesh, Quaternion, Vector3 } from './three.min.js';
import { SUELTA } from './destruccion.js';

/** Apunta en cada pieza qué caras de la malla son suyas. Los tramos los deja Malla.parte en userData */
export function colgar(malla, tramos = malla.geometry.userData.sueltas) { for (const { p, a, b } of tramos || []) if (b > a) (p.dibujo ||= []).push({ malla, a, b }); return malla; }

// Copia de unas caras, con los atributos que hagan falta y sin luces encendidas
function recorte(g, a, b) {
  const ix = g.index.array, de = new Map(), nx = []; for (let i = a; i < b; i++) { const v = ix[i]; let n = de.get(v); if (n === undefined) de.set(v, n = de.size); nx.push(n); }
  const o = new BufferGeometry(); for (const [k, at] of Object.entries(g.attributes)) { const N = at.itemSize, d = new at.array.constructor(de.size * N); for (const [v, n] of de) for (let q = 0; q < N; q++) d[n * N + q] = k === 'aEmi' && q < 3 ? 0 : at.array[v * N + q]; const c = new BufferAttribute(d, N, at.normalized); if (at.isFloat16BufferAttribute) c.isFloat16BufferAttribute = true; o.setAttribute(k, c); }
  o.setIndex(nx); return o;
}

export function crearSueltas(escena) {
  const grupo = new Group(), fuera = new Map(), M = new Matrix4(), N = new Matrix4(), V = new Vector3(), Q = new Quaternion(), UNO = new Vector3(1, 1, 1); let ant = null; grupo.matrixAutoUpdate = false; escena.add(grupo);
  const estorba = (p, o, c) => {
    const T = p.T, r = Math.min(1.2, Math.max(T.hx, T.hy, T.hz)), x = p.x - o.x, y = p.y - o.y, z = p.z - o.z; if (x * x + y * y + z * z < (1.6 + r) ** 2) return true; if (!c) return false;
    const a = c.x - o.x, b = c.y + .6 - o.y, d = c.z - o.z, l = a * a + b * b + d * d, u = (x * a + y * b + z * d) / l; return l < 260 && u > 0 && u < .86 && (x - a * u) ** 2 + (y - b * u) ** 2 + (z - d * u) ** 2 < (1.15 * u + .35 + r) ** 2;
  };
  const tocar = (g, a, n) => { g.quieta = 0; /* deja de ser de las que no cambian (quieto.js) */ g.index.addUpdateRange(a, n); g.index.needsUpdate = true; };
  function arrancar(p) {
    const s = { partes: [], quieta: false }; N.compose(V.set(p.x0, p.y0, p.z0), Q.set(...p.q0), UNO).invert();
    for (const { malla, a, b } of p.dibujo) {
      const g = malla.geometry, ix = g.index.array, m = new Mesh(recorte(g, a, b), malla.material), antes = ix.slice(a, b); ix.fill(0, a, b); tocar(g, a, b - a); malla.updateWorldMatrix(true, false);
      m.matrixAutoUpdate = false; m.frustumCulled = false; m.castShadow = malla.castShadow; m.receiveShadow = malla.receiveShadow; grupo.add(m); s.partes.push({ m, malla, a, antes, base: new Matrix4().multiplyMatrices(N, malla.matrixWorld) });
    }
    fuera.set(p, s); return s;
  }
  function volver(p, s) { for (const { m, malla, a, antes } of s.partes) { grupo.remove(m); m.geometry.dispose(); malla.geometry.index.array.set(antes, a); tocar(malla.geometry, a, antes.length); } fuera.delete(p); }
  return {
    /** ojo: la cámara; coche: a quién sigue. Lo que queda entre los dos no se dibuja, que tapa la carretera */
    actualizar(E, ojo = null, coche = null) {
      if (E !== ant) { for (const [p, s] of [...fuera]) volver(p, s); ant = E; } if (!E) return;
      for (const p of E.activas) if (p.dibujo && !fuera.has(p)) arrancar(p);
      if (E.partidas.length) { for (const p of E.partidas) if (p.dibujo && !fuera.has(p)) arrancar(p); E.partidas.length = 0; } // las que se hacen astillas en el mismo golpe
      for (const [p, s] of fuera) {
        const suelta = p.estado === SUELTA; if (!suelta && !p.g.roto) { volver(p, s); continue; } // la han vuelto a poner en pie
        const tapa = ojo && estorba(p, ojo, coche); for (const o of s.partes) o.m.visible = p.estado !== 2 && !tapa;
        if (s.quieta && !suelta) continue; s.quieta = !suelta; M.compose(V.set(p.x, p.y, p.z), Q.set(...p.q), UNO); for (const o of s.partes) { o.m.matrix.multiplyMatrices(M, o.base); o.m.matrixWorldNeedsUpdate = true; o.m.material = o.malla.material; }
      }
    },
    get cuantas() { return fuera.size; },
  };
}
