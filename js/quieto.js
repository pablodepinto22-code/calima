// Lo que no se mueve no se recalcula. three.js repasa en cada imagen la posición de todos los objetos, y la isla tiene casi dos mil que nunca cambian de sitio.
const FIJO = 35044; // StaticDrawUsage
/** Mallas que se suben a la gráfica una vez y no se repasan más (el retoque de scripts/three.mjs). Las copias y las que declaran datos cambiantes se dejan como están */
const fijar = o => { const g = o.geometry; if (o.isMesh && g.quieta === undefined && !o.isInstancedMesh && !g.isInstancedBufferGeometry) g.quieta = Object.values(g.attributes).every(a => a.usage === FIJO && !a.isInstancedBufferAttribute) ? 1 : 0; };
/** El grupo se coloca una vez; después solo se repasan las piezas con movimiento propio (`matrixAutoUpdate`). Al añadir o quitar algo se vuelve a mirar entero */
export function aquietar(grupo) {
  const todo = grupo.updateMatrixWorld; let vivos = null; const mirar = () => { vivos = null; }; grupo.addEventListener('childadded', mirar); grupo.addEventListener('childremoved', mirar);
  grupo.updateMatrixWorld = function (forzar) {
    if (vivos && !forzar) { for (const o of vivos) o.updateMatrixWorld(); return; }
    todo.call(grupo, true); vivos = []; grupo.traverse(fijar); const busca = o => { for (const h of o.children) if (h.matrixAutoUpdate) vivos.push(h); else busca(h); }; busca(grupo);
  };
  return grupo;
}
/** Un material que usan mallas sueltas y copias a la vez cambia de programa dos veces por imagen, y cada cambio lo prepara de cero. Las copias llevan su gemelo */
export function gemelo(m) { const g = m.clone(); g.onBeforeCompile = m.onBeforeCompile; g.customProgramCacheKey = m.customProgramCacheKey; return g; }
