// El juego en otro idioma. Se escribe en español y, si toca inglés, un observador traduce lo que va llegando a la pantalla.
// En español no se carga ni se vigila nada. Los rótulos de la isla se quedan en español, que para eso es una isla española.
const CLAVE = 'calima-idioma', LETRA = /[a-záéíóúñü]/i, NUMERO = /^[\s\d.,:+×x/%°-]*(?:km\/h|km|m|s|ms|Hz|FPS|%)?$|^[A-Z] \d+$/ /* y el nivel de un coche: «B 40» */, HUECO = /\{(\w+)\}/g;
const CORTES = [' · ', ': ', '. '];
export const IDIOMAS = { es: 'Español', en: 'English' };
/** El que eligió el jugador o, si no ha elegido, el del móvil: español para quien lo hable y para las demás lenguas de España */
export const queIdioma = (guardado, delMovil) => Object.hasOwn(IDIOMAS, guardado) ? guardado : /^(es|ca|gl|eu|ast|an)\b/i.test(delMovil || 'es') ? 'es' : 'en';
const leer = () => { try { return localStorage.getItem(CLAVE); } catch { return null; } };
export const IDIOMA = typeof document === 'undefined' ? 'es' : queIdioma(leer(), globalThis.navigator?.language);
export const ponerIdioma = id => { try { localStorage.setItem(CLAVE, id); return true; } catch { return false; } };

/** Las cifras: 1.250 y 3,7 pasan a 1,250 y 3.7 */
export const cifras = s => s.replace(/\d+(?:[.,]\d+)*/g, n => /^\d{1,3}(\.\d{3})+$/.test(n) ? n.replaceAll('.', ',') : /^\d+,\d{1,2}$/.test(n) ? n.replace(',', '.') : n);
/** Hace un traductor con las frases (español → otro) y los nombres que no se tocan. Las frases llevan huecos: «Ganas {0} más.» */
export function crearTraductor(frases, igual = new Set(), falta = null) {
  const moldes = [], pegadas = [], hecho = new Map();
  for (const [de, a] of frases) {
    if (/^\s|\s$/.test(de) && !/\{0\}$|^\{0\}/.test(de)) pegadas.push([de, a]);
    if (!HUECO.test(de)) continue; HUECO.lastIndex = 0;
    const trozos = de.split(HUECO), fijo = trozos.filter((_, i) => i % 2 === 0), huecos = trozos.filter((_, i) => i % 2);
    /* huecos pegados, {0}{1}: se toman juntos y luego se busca por dónde partirlos */ const grupos = []; for (let i = 0; i < huecos.length; i++) if (i && !fijo[i]) grupos.at(-1).push(huecos[i]); else grupos.push([huecos[i]]);
    moldes.push({ de, a, grupos, rotulo: /^\p{Lu}\p{L}+: \{0\}$/u.test(de), /* «Móvil: …» vale aunque no se conozca lo que sigue */ peso: fijo.join('').replace(/[^a-záéíóúñü]/gi, '').length, largo: fijo.join('').length, seña: fijo.reduce((m, t) => t.length > m.length ? t : m, ''), re: new RegExp('^' + trozos.map((t, i) => i % 2 ? i > 1 && !trozos[i - 1] ? '' : '([^]*?)' : t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('') + '$') });
  }
  moldes.sort((p, q) => q.peso - p.peso || q.largo - p.largo);
  /** Reparte un texto entre varios huecos pegados cortando por espacios y comas. Nulo si no hay reparto en el que se conozca todo */
  const partir = (t, n, hondo) => {
    if (!t) return Array(n).fill(''); if (n === 1) { const r = partes(t, hondo); return r === null ? null : [r]; }
    for (let i = t.length; i >= 0; i--) { if (i && i < t.length && !/[\s,.]/.test(t[i]) && !/\s/.test(t[i - 1])) continue; const x = i ? entera(t.slice(0, i), hondo) : ''; if (x === null) continue; const y = partir(t.slice(i), n - 1, hondo); if (y) return [x, ...y]; } return null;
  };
  const entera = (t, hondo) => {
    if (igual.has(t)) return t; const x = frases.get(t); if (x !== undefined) return x; if (NUMERO.test(t) || t && !/\p{L}/u.test(t)) return cifras(t); if (hondo > 5) return null;
    const dp = t.indexOf(': '); if (dp > 0) { const a = frases.get(t.slice(0, dp)), r = t.slice(dp + 2), b = frases.get(r) ?? (igual.has(r) ? r : undefined); if (a !== undefined && b !== undefined) return `${a}: ${b}`; } // «Derrape: Cruce de Las Torres»
    for (const M of moldes) {
      if (!t.includes(M.seña)) continue; const m = M.re.exec(t); if (!m) continue; if (M.peso < 8 && CORTES.some(c => !M.de.includes(c) && m.slice(1).some(s => s?.includes(c)))) continue; /* «{0} de {1}» no se lleva por delante un « · » ni unos dos puntos ni otra frase: antes se parte por ahí */ const v = {}; let bien = true;
      M.grupos.forEach((G, i) => { const s = m[i + 1]; if (G.length > 1) { const q = partir(s, G.length, hondo + 1) || [s]; G.forEach((h, k) => { v[h] = q[k] || ''; }); return; } const h = G[0], r = !s || h === 'n' || h === 'a' ? s : partes(s, hondo + 1); if (r === null && M.peso < 8 && !M.rotulo) bien = false; v[h] = r ?? s; });
      if (bien) return M.a.replace(HUECO, (_, h) => v[h] ?? '');
    }
    if (/^[a-záéíóúñ]/.test(t)) { const x = frases.get(t[0].toUpperCase() + t.slice(1)); if (x) return x[0].toLowerCase() + x.slice(1); } /* «sube un nivel de motor» */
    if (/[^.]\.$/.test(t)) { const r = entera(t.slice(0, -1), hondo + 1); if (r !== null) return r + '.'; }
    const l = t.trim(); if (l !== t && l) { const r = entera(l, hondo + 1); if (r !== null) return t.replace(l, () => r); }
    for (const [de, a] of pegadas) { if (t.length <= de.length) continue; const va = t.startsWith(de), resto = va ? t.slice(de.length) : t.endsWith(de) ? t.slice(0, -de.length) : null; if (resto === null) continue; const r = partes(resto, hondo + 1) ?? (hondo ? null : resto); /* un trozo a medias dentro de otro no vale */ if (r !== null) return va ? a + r : r + a; }
    return null;
  };
  /** Entera si se puede. Si no, frase a frase, con el trozo más largo que se conozca cada vez */
  function partes(t, hondo = 0) {
    const r = entera(t, hondo); if (r !== null) return r;
    if (hondo <= 4 && t.includes(' · ')) { const segs = t.split(' · '), out = segs.map(s => partes(s, hondo + 1)); if (out.some(Boolean)) return segs.map((s, i) => out[i] ?? s).join(' · '); }
    if (hondo <= 4 && t.includes(': ') && !/[.!?] /.test(t.slice(0, t.indexOf(': ')))) { const k = t.indexOf(': '), iz = partes(t.slice(0, k), hondo + 1), de = partes(t.slice(k + 2), hondo + 1); if (iz !== null && de !== null || (iz !== null || de !== null) && !/[.!?] /.test(t)) return `${iz ?? t.slice(0, k)}: ${de ?? t.slice(k + 2)}`; }
    const p = t.split(/(?<=[.!?…:·\n]) +|(?<=\n)/); if (p.length >= 2) { const sale = []; let alguna = false, resto = false;
      for (let i = 0; i < p.length;) { let j = p.length, q = null; for (; j > i; j--) if ((j - i < p.length) && (q = entera(p.slice(i, j).join(' '), hondo + 1)) !== null) break; if (q === null) { if (alguna || i) resto = true; sale.push(p[i++]); continue; } alguna = true; sale.push(q); i = j; }
      if (alguna && !hondo && falta && (resto || sale[0] === p[0])) falta.add('a medias: ' + t); if (alguna) return sale.join(' ');
    }
    if (hondo <= 4 && t.includes(', ')) { const segs = t.split(', '), out = segs.map(s => partes(s, hondo + 1)); if (out.every(Boolean)) return out.join(', '); if (segs.length === 2 && out[1] && /^(?:a \d|justo aquí$)/.test(segs[1])) return `${out[0] ?? segs[0]}, ${out[1]}`; }
    return null;
  }
  return t => {
    if (typeof t !== 'string' || !t) return t; if (!LETRA.test(t)) return cifras(t); let r = hecho.get(t); if (r !== undefined) return r;
    r = partes(t); if (r === null) { if (/[a-záéíóúñ]{2}/i.test(t)) falta?.add(t); r = t; } if (hecho.size > 4000) hecho.clear(); hecho.set(t, r); return r;
  };
}

let traducir = null, propios = null;
/** Lo que no pasa por la pantalla, como el texto que se comparte */
export const decir = t => traducir ? t.split('\n').map(traducir).join('\n') : t;
/** El nombre del jugador no se traduce aunque se llame como un color */
export const nombrePropio = n => { if (n) propios?.add(n); };
const ATRIBUTOS = ['aria-label', 'placeholder', 'title'];
function vigilar(raiz) {
  const puesto = new WeakMap(), texto = n => { if (puesto.get(n) === n.data) return; /* un trozo ya traducido que solo cambia de sitio */ const r = traducir(n.data); if (r !== n.data) n.data = r; puesto.set(n, r); };
  const rasgos = n => { for (const k of ATRIBUTOS) { const v = n.getAttribute(k); if (!v) continue; let P = puesto.get(n); if (!P) puesto.set(n, P = {}); if (P[k] === v) continue; P[k] = traducir(v); if (P[k] !== v) n.setAttribute(k, P[k]); } };
  const todo = n => { if (n.nodeType === 3) return texto(n); if (n.nodeType !== 1 || n.localName === 'script' || n.localName === 'style') return; rasgos(n); for (let h = n.firstChild; h; h = h.nextSibling) todo(h); };
  todo(raiz); new MutationObserver(L => { for (const m of L) if (m.type === 'attributes') rasgos(m.target); else for (const n of m.addedNodes) if (n.isConnected) todo(n); }).observe(raiz, { subtree: true, childList: true, attributes: true, attributeFilter: ATRIBUTOS });
}
if (IDIOMA !== 'es') try {
  const { INGLES, IGUAL } = await import('./ingles.js'), falta = globalThis.calimaFalta = new Set();
  propios = new Set(IGUAL); traducir = crearTraductor(INGLES, propios, falta); document.documentElement.lang = IDIOMA; vigilar(document.body);
} catch (e) { console.warn('Sin traducción', e); /* se juega en español */ }
