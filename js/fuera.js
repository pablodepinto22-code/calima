// Lo que sale del juego y lo que entra: guardar un archivo, abrirlo y compartir un texto. En la aplicación lo hace Android; en el navegador, el navegador.
// Cada función devuelve { ok, ... }. ok es falso si quien juega se echa atrás o no se puede.
const app = globalThis.calimaApp; let pendiente = null; const aparte = {}; // aparte: lo de la versión, que puede tardar y no debe cruzarse con un archivo a medio elegir
const oir = m => { let r; try { r = JSON.parse(m.data); } catch { r = { ok: false }; } if (r.de) { const f = aparte[r.de]; delete aparte[r.de]; f?.(r); return; } const f = pendiente; pendiente = null; f?.(r); };
function pedir(q) { return new Promise(si => { pendiente?.({ ok: false }); pendiente = si; app.onmessage = oir; app.postMessage(JSON.stringify(q)); }); }
const preguntarAparte = que => app ? new Promise(si => { aparte[que]?.({ ok: false }); aparte[que] = si; app.onmessage = oir; app.postMessage(JSON.stringify({ que })); }) : Promise.resolve({ ok: false });

/** ¿Hay en Google Play una versión más nueva que esta? ok: la hay. Fuera de la aplicación, nunca */
export const mirarVersion = () => preguntarAparte('version');
/** Abre la pantalla de Google Play que la instala. ok: se ha abierto */
export const ponerVersion = () => preguntarAparte('actualizar');

export async function guardarArchivo(nombre, texto) {
  if (app) return pedir({ que: 'guardar', nombre, texto });
  try { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([texto], { type: 'application/json' })); a.href = u; a.download = nombre; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); return { ok: true }; } catch { return { ok: false }; }
}
export async function abrirArchivo(tope) {
  if (app) return pedir({ que: 'abrir', tope });
  return new Promise(si => { const n = document.createElement('input'); n.type = 'file'; n.accept = '.json,application/json'; n.oncancel = () => si({ ok: false }); n.onchange = async () => { const f = n.files[0]; if (!f || f.size > tope * 4) return si({ ok: !!f, texto: '' }); si({ ok: true, texto: await f.text().catch(() => '') }); }; n.click(); });
}
export async function compartir(titulo, texto) {
  if (app) return pedir({ que: 'compartir', titulo, texto });
  if (navigator.share) try { await navigator.share({ title: titulo, text: texto }); return { ok: true }; } catch (q) { if (q?.name === 'AbortError') return { ok: false }; }
  try { await navigator.clipboard.writeText(texto); return { ok: true, copiado: true }; } catch { return { ok: false }; }
}
