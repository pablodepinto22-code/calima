// Las conversaciones, de coche a coche: la tarjeta dice quién habla y la partida no se para. Tocarla pasa a lo siguiente.
import { GENTE } from './historia.js';
import { vineta } from './vinetas.js';

/** Segundos que hace falta para leer una frase sin prisa */
export const leer = txt => Math.max(2.3, Math.min(8, 1.1 + txt.length * .058));
/** Las frases de una escena: primero lo que se cuenta con dibujo y después lo que dice cada cual */
export const frasesDe = S => [...(S.vinetas || []).map(([dibujo, txt]) => ({ dibujo, txt })), ...S.lineas.map(([quien, gesto, txt]) => ({ quien, gesto, txt }))];

export function crearCharla(caja, { alHablar = () => {}, alAcabar = () => {}, retratar = () => {}, decirlo = q => q } = {}) {
  let cola = [], dura = 0, ahora = null; const cara = caja.querySelector('i'), nombre = caja.querySelector('b'), texto = caja.querySelector('span');
  function sacar() {
    const q = ahora; ahora = cola.shift() || null; if (!ahora) retratar(cara, null); if (q?.fin && !(ahora && ahora.de === q.de)) q.fin(true); if (!ahora) { caja.classList.remove('ver'); alHablar(null); alAcabar(); return; }
    const Q = GENTE[ahora.quien]; caja.style.setProperty('--c', Q ? Q.color : '#ffc92e'); caja.classList.toggle('foto', !Q); cara.innerHTML = Q ? '' : vineta(ahora.dibujo); retratar(cara, Q ? ahora.quien : null, ahora.gesto || 'normal', Q?.color); nombre.textContent = Q ? Q.nombre : 'Hace veinticinco años'; texto.textContent = decirlo(ahora.txt); caja.classList.add('ver'); dura = ahora.dura || leer(ahora.txt); alHablar(ahora);
  }
  caja.addEventListener('click', () => { if (ahora) sacar(); });
  const e = {
    get habla() { return ahora; }, get quedan() { return cola.length + (ahora ? 1 : 0); },
    /** Una frase suelta, como las de las carreras: si hay una conversación en marcha, se calla */
    decir(q) { if (ahora || cola.length) return false; cola.push(q); sacar(); return true; },
    /** Una conversación entera. Devuelve una promesa: true al acabar, false si se corta */
    contar(L) { return new Promise(fin => { const de = {}; cola.push(...L.map(q => ({ ...q, de, fin }))); if (!ahora) sacar(); }); },
    callar() { const F = new Set([ahora, ...cola].filter(q => q?.fin).map(q => q.fin)); cola = []; ahora = null; retratar(cara, null); caja.classList.remove('ver'); alHablar(null); for (const f of F) f(false); },
    saltar() { if (ahora) sacar(); },
    paso(dt) { if (ahora && (dura -= dt) <= 0) sacar(); },
  };
  return e;
}
