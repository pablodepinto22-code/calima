// Teclado, mando y pantalla táctil reunidos en los mismos mandos que usa la física.
import { hipo } from './hipo.js';
const TECLAS = {
  gas: ['ArrowUp', 'KeyW'], freno: ['ArrowDown', 'KeyS'], izq: ['ArrowLeft', 'KeyA'], der: ['ArrowRight', 'KeyD'],
  mano: ['Space'], nitro: ['ShiftLeft', 'ShiftRight', 'KeyN'], atras: ['KeyB'], equipo: ['KeyF', 'KeyE'],
};
const ACCIONES = { KeyC: 'camara', KeyR: 'reponer', KeyP: 'pausa', Escape: 'pausa', KeyM: 'mapa', KeyO: 'sonido' };

// Eje analógico: zona muerta en el centro y respuesta casi recta: medio recorrido gira cerca de la mitad.
export function ejeAnalogico(x, zona = .05, curva = 1.08) {
  const a = Math.min(1, Math.abs(x)); return a <= zona ? 0 : Math.sign(x) * ((a - zona) / (1 - zona)) ** curva;
}
// El turbo también acelera, porque lo pulsa el mismo pulgar. El freno manda sobre el gas.
export function mandosTactiles({ giro = 0, gas = 0, freno = 0, nitro = 0 }) {
  return { giro: ejeAnalogico(giro), gas: !freno && (gas || nitro) ? 1 : 0, freno: freno ? 1 : 0, nitro: !!nitro && !freno };
}

// Joystick: el centro es siempre el punto donde se apoya el pulgar, así que apoyar nunca gira. Si hay poco sitio hasta
// el borde de la pantalla, el recorrido de ese lado se acorta. Al pasarse del círculo, el centro sigue al dedo
// sin holgura: en cuanto el pulgar vuelve, el volante vuelve.
export function crearPalanca(x, y, R, ancho = Infinity) {
  const borde = d => Math.max(R * .42, Math.min(R, d - 3));
  const p = { x0: x, y0: y, dx: 0, dy: 0, giro: 0, mover(px, py) {
    const izq = borde(p.x0), der = borde(ancho - p.x0); let dx = px - p.x0;
    if (dx > der) { p.x0 = px - der; dx = der; } else if (dx < -izq) { p.x0 = px + izq; dx = -izq; }
    p.giro = Math.max(-1, Math.min(1, dx / (dx > 0 ? der : izq))); const dy = py - p.y0, l = hipo(dx, dy), k = l > R ? R / l : 1; p.dx = dx * k; p.dy = dy * k; return p.giro;
  } };
  return p;
}
// Botón que corresponde a un toque: el más cercano. El que ya está pulsado se conserva hasta que otro gana con claridad.
export function botonCercano(x, y, botones, actual = null, alcance = 74) {
  let m = null, d = Infinity;
  for (const b of botones) {
    const dist = b.hw != null && b.hh != null
      ? (() => { const dx = Math.abs(x - b.x) - b.hw, dy = Math.abs(y - b.y) - b.hh; return dx > 0 || dy > 0 ? hipo(Math.max(0, dx), Math.max(0, dy)) : Math.max(dx, dy); })()
      : hipo(x - b.x, y - b.y) - b.r;
    const q = dist - (b.id === actual ? 9 : 0);
    if (q < d) { d = q; m = b.id; }
  }
  return d <= alcance ? m : actual;
}

export function crearEntrada(alActuar) {
  const pulsadas = new Set(), tactil = { giro: 0, gas: 0, freno: 0, nitro: 0, equipo: 0, fijo: false }, previos = {}, deJuego = new Set(Object.values(TECLAS).flat());
  let activa = false, sensible = 1, ayuda = 0, modoGiro = 'palanca', soltarTodo = () => {}, retomar = () => {}, olvidar = () => {}, medir = () => {};
  const soltar = () => { pulsadas.clear(); soltarTodo(); };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (activa && deJuego.has(e.code)) { e.preventDefault(); pulsadas.add(e.code); }
    if (ACCIONES[e.code] && !e.repeat) alActuar(ACCIONES[e.code]);
  });
  addEventListener('keyup', e => pulsadas.delete(e.code));
  // En pantalla táctil perder el foco no significa salir del juego: solo cuenta que la página se oculte
  addEventListener('blur', () => { if (matchMedia('(pointer: coarse)').matches) return; soltar(); alActuar('desenfoque'); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { soltar(); olvidar(); alActuar('desenfoque'); } });
  const hay = k => TECLAS[k].some(c => pulsadas.has(c)) ? 1 : 0;

  // La capa ocupa toda la pantalla y reparte los dedos: a la izquierda, joystick o flechas fijas; a la derecha, el botón más cercano.
  function conectarTactil({ capa, palanca, pomo, botones, flechas = [] }) {
    const dedos = new Map(); let B = [], F = [], R = 50, W = 1, X0 = 0, Y0 = 0, mitad = 1, ultimos = [], pintado = '';
    medir = () => {
      const c = capa.getBoundingClientRect(); if (!c.width) return;
      B = botones.map(n => { const q = n.getBoundingClientRect(); return { id: n.dataset.mando, x: q.left + q.width / 2, y: q.top + q.height / 2, hw: q.width / 2, hh: q.height / 2, r: Math.min(q.width, q.height) / 2 }; }).filter(b => b.r > 0);
      F = flechas.map(n => { const q = n.getBoundingClientRect(); return { id: n.dataset.giro, x: q.left + q.width / 2, y: q.top + q.height / 2, hw: q.width / 2, hh: q.height / 2, r: Math.min(q.width, q.height) / 2 }; }).filter(b => b.r > 0);
      R = Math.max(34, palanca.offsetWidth * .37); W = c.width; X0 = c.left; Y0 = c.top; mitad = Math.min(W * .5, ...B.map(b => b.x - (b.hw ?? b.r) - 14));
    };
    const pintar = () => {
      const p = [...dedos.values()].find(d => d.palanca)?.palanca, sitio = p ? `${p.x0.toFixed(1)} ${p.y0.toFixed(1)}` : ''; // recolocar el círculo obliga a rehacer la página: solo si se mueve
      if (sitio !== pintado) { pintado = sitio; palanca.classList.toggle('activa', !!p); palanca.style.left = p ? p.x0 - X0 + 'px' : ''; palanca.style.top = p ? p.y0 - Y0 + 'px' : ''; } pomo.style.transform = p ? `translate3d(${p.dx.toFixed(1)}px, ${p.dy.toFixed(1)}px, 0)` : '';
    };
    const aplicar = () => {
      let giro = 0, izq = 0, der = 0; const v = { gas: 0, freno: 0, nitro: 0, equipo: 0 };
      for (const d of dedos.values()) {
        if (d.palanca) giro = d.palanca.giro;
        else if (d.flecha === '-1') izq = 1;
        else if (d.flecha === '1') der = 1;
        else if (d.boton) v[d.boton] = 1;
      }
      tactil.fijo = modoGiro === 'botones';
      tactil.giro = tactil.fijo ? der - izq : giro;
      for (const n of flechas) {
        const on = tactil.fijo && (n.dataset.giro === '-1' ? !!izq : !!der);
        if (on !== n.classList.contains('pulsado')) { if (on) navigator.vibrate?.(8); n.classList.toggle('pulsado', on); }
      }
      for (const n of botones) { const k = n.dataset.mando; if (v[k] !== tactil[k]) { if (v[k]) navigator.vibrate?.(10); tactil[k] = v[k]; n.classList.toggle('pulsado', !!v[k]); } }
      pintar();
    };
    // `lista`: todos los dedos apoyados ahora mismo. Así un toque perdido por el sistema nunca se queda pegado.
    const atender = lista => {
      ultimos = lista; if (!activa) return; if (!B.length || (modoGiro === 'botones' && flechas.length && !F.length)) medir();
      const vivos = new Set(lista.map(q => q.id)); for (const id of dedos.keys()) if (!vivos.has(id)) dedos.delete(id);
      for (const { id, x, y } of lista) {
        let d = dedos.get(id); if (!d) dedos.set(id, d = x < mitad ? {} : { boton: null, der: true });
        if (d.der) d.boton = botonCercano(x, y, B, d.boton);
        else if (modoGiro === 'botones') { d.palanca = null; d.flecha = botonCercano(x, y, F, d.flecha, 88); }
        else {
          d.flecha = null;
          // Cualquier dedo de la izquierda coge el joystick si está libre: también uno que ya esperaba cuando se levantó el otro
          if (!d.palanca && ![...dedos.values()].some(q => q.palanca)) d.palanca = crearPalanca(x, y, R * sensible, W);
          if (d.palanca) d.palanca.mover(x, y);
        }
      }
      aplicar();
    };
    const deDedos = e => { e.preventDefault(); atender([...e.touches].filter(q => capa.contains(q.target)).map(q => ({ id: q.identifier, x: q.clientX, y: q.clientY }))); };
    for (const ev of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) capa.addEventListener(ev, deDedos, { passive: false });
    const raton = abajo => e => { if (e.pointerType !== 'mouse') return; if (abajo === 1) capa.setPointerCapture?.(e.pointerId); if (abajo === 2 && !dedos.has('raton')) return; atender(abajo ? [{ id: 'raton', x: e.clientX, y: e.clientY }] : []); };
    capa.addEventListener('pointerdown', raton(1)); capa.addEventListener('pointermove', raton(2)); for (const ev of ['pointerup', 'pointercancel']) capa.addEventListener(ev, raton(0));
    capa.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('resize', () => { B = []; F = []; });
    soltarTodo = () => { dedos.clear(); aplicar(); };
    olvidar = () => { ultimos = []; }; // con la página oculta no se sabe si el dedo sigue ahí
    retomar = () => { if (ultimos.length) atender(ultimos); }; // los dedos que ya estaban apoyados al empezar o al volver de una pausa
  }

  return {
    conectarTactil, tactil, medir() { medir(); },
    set activa(v) { activa = v; if (v) { medir(); retomar(); } else soltar(); }, get activa() { return activa; },
    // sensible: tamaño del recorrido del joystick (menor, más rápido). ayuda: el coche acompaña la curva. modoGiro: 'palanca' o 'botones'
    ajustar({ sensible: a = sensible, ayuda: b = ayuda, modoGiro: g = modoGiro }) { sensible = a; ayuda = b; if (g !== modoGiro) { modoGiro = g; soltarTodo(); medir(); } },
    leer() {
      const q = mandosTactiles(tactil), giro = hay('der') - hay('izq');
      const m = { gas: Math.max(hay('gas'), q.gas), freno: Math.max(hay('freno'), q.freno), giro: giro || q.giro, mano: !!hay('mano'), nitro: !!hay('nitro') || q.nitro, atras: !!hay('atras'), equipo: !!hay('equipo') || !!tactil.equipo, directo: !giro && !tactil.fijo && q.giro !== 0, quema: !!((tactil.gas || tactil.nitro) && tactil.freno), ayuda };
      const g = navigator.getGamepads ? [...navigator.getGamepads()].find(p => p && p.connected && p.mapping === 'standard') : null;
      if (g) {
        const b = i => g.buttons[i]?.value || 0, x = ejeAnalogico(g.axes[0] || 0, .10, 1.3);
        if (x) { m.giro = x; m.directo = true; } else if (b(14) || b(15)) m.giro = b(15) - b(14);
        m.gas = Math.max(m.gas, b(7)); m.freno = Math.max(m.freno, b(6)); m.mano ||= b(0) > .5 || b(5) > .5; m.nitro ||= b(1) > .5; m.equipo ||= b(2) > .5; m.atras ||= b(4) > .5;
        for (const [i, a] of [[3, 'camara'], [8, 'reponer'], [9, 'pausa']]) { const v = b(i) > .5; if (v && !previos[i]) alActuar(a); previos[i] = v; }
      }
      return m;
    },
  };
}
