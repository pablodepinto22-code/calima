// Filtrado anisótropo: mantiene nítido el suelo visto de refilón, y es de lo más caro de cada imagen. Aquí se decide cuánto, según la calidad.
const TOPE = { baja: 1, media: 2, alta: 4, maxima: 8 }, vivas = new Set();
let tope = 8;
/** Apunta una textura con el filtrado que le gustaría tener */
export function filtrar(t, quiere) { t.anisotropy = Math.min(quiere, tope); const w = new WeakRef(t); vivas.add(w); t.userData.filtro = quiere; t.addEventListener('dispose', () => vivas.delete(w)); return t; }
/** Cambia el filtrado de todas. Las que ya están en la gráfica no se vuelven a subir: basta con ajustar su parámetro */
export function ponerFiltro(R, calidad) {
  tope = TOPE[calidad] || 8; const gl = R.getContext(), ext = gl.getExtension('EXT_texture_filter_anisotropic'), max = R.capabilities.getMaxAnisotropy();
  for (const w of vivas) {
    const t = w.deref(); if (!t) { vivas.delete(w); continue; } const k = Math.min(t.userData.filtro, tope); if (k === t.anisotropy) continue; t.anisotropy = k;
    const q = R.properties.get(t).__webglTexture; if (q && ext) { const d = t.isDataArrayTexture || t.isCompressedArrayTexture ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D; R.state.bindTexture(d, q); gl.texParameterf(d, ext.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(k, max)); }
  }
}
