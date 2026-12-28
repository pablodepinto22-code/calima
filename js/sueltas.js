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
  const tocar = (g, a, n) => { g.index.addUpdateRange(a, n); g.index.needsUpdate = true; };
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
    actualizar(E) {
      if (E !== ant) { for (const [p, s] of [...fuera]) volver(p, s); ant = E; } if (!E) return;
      for (const p of E.activas) if (p.dibujo && !fuera.has(p)) arrancar(p);
      for (const [p, s] of fuera) {
        const suelta = p.estado === SUELTA; if (!suelta && !p.g.roto) { volver(p, s); continue; } // la han vuelto a poner en pie
        if (s.quieta && !suelta) continue; s.quieta = !suelta; M.compose(V.set(p.x, p.y, p.z), Q.set(...p.q), UNO); for (const o of s.partes) { o.m.visible = p.estado !== 2; o.m.matrix.multiplyMatrices(M, o.base); o.m.matrixWorldNeedsUpdate = true; o.m.material = o.malla.material; }
      }
    },
    get cuantas() { return fuera.size; },
  };
}
