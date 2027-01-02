// Saca del código todos los textos que se leen en pantalla, para traducirlos y para vigilar que no falte ninguno.
// Uso: node scripts/textos.mjs        los que faltan por traducir
//      node scripts/textos.mjs todos  todos, uno por línea
import { readdirSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const RAIZ = new URL('../', import.meta.url), SIN = /three\.min|meshopt|ingles\.js|idioma\.js/;
/** Las cadenas de un archivo, en orden. En una plantilla, cada hueco se escribe {0}, {1}… y lo que hay dentro se mira aparte */
export function cadenas(s) {
  const L = []; let i = 0, antes = '';
  const simple = q => { let t = ''; i++; while (s[i] !== q) { if (s[i] === '\\') { i++; t += { n: '\n', t: '\t' }[s[i]] ?? s[i]; } else t += s[i]; i++; } i++; L.push(t); antes = 'x'; };
  const plantilla = () => { const k = L.length; L.push(null); let t = '', n = 0; i++; while (s[i] !== '`') { if (s[i] === '\\') { t += s[i + 1] === 'n' ? '\n' : s[i + 1]; i += 2; } else if (s[i] === '$' && s[i + 1] === '{') { i += 2; t += `{${n++}}`; codigo('}'); } else t += s[i++]; } i++; L[k] = t; antes = 'x'; };
  function codigo(fin) {
    let hondo = 0; antes = '(';
    while (i < s.length) {
      const c = s[i]; if (c === fin && !hondo) { i++; return; } if (c === '{') hondo++; if (c === '}') hondo--;
      if (c === "'" || c === '"') simple(c); else if (c === '`') plantilla();
      else if (c === '/' && s[i + 1] === '/') { while (i < s.length && s[i] !== '\n') i++; } else if (c === '/' && s[i + 1] === '*') i = s.indexOf('*/', i) + 2;
      else if (c === '/' && /[(,=:[!&|?{};\n>+]|^$/.test(antes)) { let clase = false; i++; while (s[i] !== '/' || clase) { if (s[i] === '\\') i++; else if (s[i] === '[') clase = true; else if (s[i] === ']') clase = false; i++; } i++; antes = 'x'; }
      else { if (!/\s/.test(c)) antes = /\w/.test(c) && /return$/.test(s.slice(Math.max(0, i - 5), i + 1)) ? '(' : c; i++; }
    }
  }
  codigo(null); return L.filter(q => q !== null);
}
// Mallas, cruces y avisos de programación: lo que empieza en minúscula no se lee. Y las clases de estilo con espacios tampoco
const INTERNO = /^(afueras|altos|callejero|cierre|ciudades|rutas|coche-malla|gente|mallas|pradera|recursos|destrozos-malla|materiales|carretera|vegetacion|texturas)\.js$/, CLASES = new Set(['clasifica corta', 'uno cruce', 'como mal', 'chapa cima{0}{1}', 'prueba fila ', 'correr alarma', 'ir vuelta', 'pruebas escalera', 'aviso ver ', 'tono nada', 'pir-piso p{0}{1}', 'pir-piso p4 abierto', 'pir-piso p{0}', 'sal rank-acc', 'Georgia, "Noto Serif", serif', '"Archivo", "Helvetica Neue", Arial, sans-serif', 'C A L I M A', 'Space', 'Enter']);
const PALABRA = /[A-Za-zÁÉÍÓÚÑáéíóúñü]/, CODIGO = /gl_|vec[234]|float |uniform |varying |#include|#define|=>|\bvoid\b|[;{]\s*\n|^[.#[*]|var\(|calc\(|px|url\(|^M[\d -]|<svg|<path|<img|<\/|<i |https?:|^\w+\/|\.js$|\.bin$|\.webp$|\.jpg$|function|return |;$|^[a-z0-9_:+-]+$|^[a-z]+[A-Z]\w*$|rgba?\(|^@|\(prefers|^[a-z]+(-[a-z{}0-9]+)+$|^aria|^data-/;
/** ¿Es algo que se lee? Lleva letras, no es código y empieza como empieza una frase o un nombre, o tiene espacios */
export const seLee = t => PALABRA.test(t.replace(/\{\w+\}/g, '')) && !CODIGO.test(t) && (/^[^a-z]*[A-ZÁÉÍÓÚÑ][a-záéíóúñü]/.test(t) || /[a-záéíóúñü,.] [a-záéíóúñü{¿¡]/i.test(t) || /^\{0\} [a-záéíóúñ]+\./.test(t)) && !/^[A-Z][a-z]*[A-Z]/.test(t);
export function textos() {
  const L = new Map(), de = (f, l) => { for (const t of l) if (seLee(t) && !L.has(t) && !CLASES.has(t) && !(INTERNO.test(f) && !/^[^a-záéíóúñ]*[A-ZÁÉÍÓÚÑ]/.test(t))) L.set(t, f); };
  for (const f of readdirSync(new URL('js/', RAIZ)).sort()) if (f.endsWith('.js') && !SIN.test(f)) de(f, cadenas(readFileSync(new URL('js/' + f, RAIZ), 'utf8')));
  const h = readFileSync(new URL('index.html', RAIZ), 'utf8').replace(/^[\s\S]*<body>/, ''); de('index.html', [...h.matchAll(/>([^<>]+)</g), ...h.matchAll(/aria-label="([^"]+)"/g)].map(m => m[1].trim()).filter(Boolean)); return L;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { const T = textos(); if (process.argv[2] === 'todos') for (const [t, f] of T) console.log(f + '\t' + JSON.stringify(t)); else { const { INGLES, IGUAL } = await import('../js/ingles.js'); for (const [t, f] of T) if (!INGLES.has(t) && !IGUAL.has(t)) console.log(f + '\t' + JSON.stringify(t)); } }
