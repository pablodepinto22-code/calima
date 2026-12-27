// Lo que no se mueve no se recalcula. three.js repasa en cada imagen la posición de todos los objetos, y la isla tiene casi dos mil que nunca cambian de sitio.
/** El grupo se coloca una vez; después solo se repasan las piezas con movimiento propio (`matrixAutoUpdate`). Al añadir o quitar algo se vuelve a mirar entero */
export function aquietar(grupo) {
  const todo = grupo.updateMatrixWorld; let vivos = null; const mirar = () => { vivos = null; }; grupo.addEventListener('childadded', mirar); grupo.addEventListener('childremoved', mirar);
  grupo.updateMatrixWorld = function (forzar) {
    if (vivos && !forzar) { for (const o of vivos) o.updateMatrixWorld(); return; }
    todo.call(grupo, true); vivos = []; const busca = o => { for (const h of o.children) if (h.matrixAutoUpdate) vivos.push(h); else busca(h); }; busca(grupo);
  };
  return grupo;
}
/** Un material que usan mallas sueltas y copias a la vez cambia de programa dos veces por imagen, y cada cambio lo prepara de cero. Las copias llevan su gemelo */
export function gemelo(m) { const g = m.clone(); g.onBeforeCompile = m.onBeforeCompile; g.customProgramCacheKey = m.customProgramCacheKey; return g; }
