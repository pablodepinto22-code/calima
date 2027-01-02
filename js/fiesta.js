// La fiesta de las victorias que cuentan: un rótulo grande y papelillos. Se va sola o con un toque.
const COLORES = ['#ff4f93', '#ffd93b', '#2fb4ff', '#8fdc5a', '#ff8a1e', '#b592ff'];
export const papelillos = (n = 44, color = null) => Array.from({ length: n }, (_, k) => { const u = document.createElement('u'), a = (k * 137.5) % 360 * Math.PI / 180, d = 26 + (k * 61 % 100) * .34; u.style.cssText = `background:${color && k % 3 === 0 ? color : COLORES[k % 6]};--x:${(Math.cos(a) * d).toFixed(1)}vw;--y:${(Math.sin(a) * d * .7 - 8).toFixed(1)}vh;--g:${(k * 83 % 720) - 360}deg;animation-delay:${(k % 7) * 28}ms`; return u; });
export function crearFiesta(caja, { calma = false } = {}) {
  let fin = null; const T = caja.querySelector('b'), S = caja.querySelector('span'), P = caja.querySelector('i'); let reloj = 0;
  const acabar = () => { clearTimeout(reloj); caja.hidden = true; P.replaceChildren(); const f = fin; fin = null; f?.(); };
  return {
    /** Devuelve una promesa: se cumple al acabar */
    lanzar(titulo, sub, color = '#ffd93b', ms = 2600) {
      acabar(); T.textContent = titulo; S.textContent = sub; caja.style.setProperty('--c', color); caja.hidden = false;
      if (!calma) P.replaceChildren(...papelillos());
      return new Promise(si => { fin = si; reloj = setTimeout(acabar, ms); });
    }, acabar, get en() { return !!fin; },
  };
}
