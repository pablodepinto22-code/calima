// Descompresor de mallas (meshoptimizer, archivos oficiales sin tocar). Va en WebAssembly; si el navegador o la página no lo permiten, se usa el de JavaScript puro, más lento e idéntico en resultado.
let D = null, espera = null;
export const prepararMallas = () => espera ||= (async () => {
  try { const { MeshoptDecoder: M } = await import('./meshopt_decoder.js'); if (!M.supported) throw new Error('sin WebAssembly'); await M.ready; D = M; }
  catch { D = (await import('./meshopt_decoder_reference.js')).MeshoptDecoder; }
})().catch(e => { espera = null; throw e; });
// `trozo` es [posición, longitud] dentro del archivo
export const vertices = (b, base, [pos, largo], cuantos) => { const s = new Int16Array(cuantos * 4); D.decodeVertexBuffer(new Uint8Array(s.buffer), cuantos, 8, new Uint8Array(b, base + pos, largo)); return s; };
export const indices = (b, base, [pos, largo], cuantos) => { const s = new Uint16Array(cuantos); D.decodeIndexBuffer(new Uint8Array(s.buffer), cuantos, 2, new Uint8Array(b, base + pos, largo)); return s; };
