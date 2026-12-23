// Teclado, mando y pantalla táctil reunidos en los mismos mandos que usa la física.
const TECLAS = {
  gas: ['ArrowUp', 'KeyW'], freno: ['ArrowDown', 'KeyS'], izq: ['ArrowLeft', 'KeyA'], der: ['ArrowRight', 'KeyD'],
  mano: ['Space'], nitro: ['ShiftLeft', 'ShiftRight', 'KeyN'], atras: ['KeyB'],
};
const ACCIONES = { KeyC: 'camara', KeyR: 'reponer', KeyP: 'pausa', Escape: 'pausa', KeyM: 'sonido' };

// Eje analógico: zona muerta en el centro y respuesta suave para corregir poco sin dar bandazos.
export function ejeAnalogico(x, zona = .10, curva = 1.45) {
  const a = Math.min(1, Math.abs(x)); return a <= zona ? 0 : Math.sign(x) * ((a - zona) / (1 - zona)) ** curva;
}
// El turbo también acelera, porque lo pulsa el mismo pulgar. El freno manda sobre el gas.
export function mandosTactiles({ giro = 0, gas = 0, freno = 0, nitro = 0 }) {
  return { giro: ejeAnalogico(giro), gas: !freno && (gas || nitro) ? 1 : 0, freno: freno ? 1 : 0, nitro: !!nitro && !freno };
}

export function crearEntrada(alActuar) {
  const pulsadas = new Set(), tactil = { giro: 0, gas: 0, freno: 0, nitro: 0 }, previos = {}, deJuego = new Set(Object.values(TECLAS).flat());
  let activa = false, soltarTodo = () => {};
  const soltar = () => { pulsadas.clear(); soltarTodo(); };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (activa && deJuego.has(e.code)) { e.preventDefault(); pulsadas.add(e.code); }
    if (ACCIONES[e.code] && !e.repeat) alActuar(ACCIONES[e.code]);
  });
  addEventListener('keyup', e => pulsadas.delete(e.code));
  addEventListener('blur', () => { soltar(); alActuar('desenfoque'); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { soltar(); alActuar('desenfoque'); } });
  const hay = k => TECLAS[k].some(c => pulsadas.has(c)) ? 1 : 0;

  // Joystick: nace donde se apoya el pulgar, dentro de su zona, y sigue al dedo si se sale del círculo.
  function conectarTactil({ zona, palanca, pomo, pedales }) {
    let dedo = null, x0 = 0, y0 = 0; const radio = () => palanca.offsetWidth * .40;
    const mover = e => {
      const R = radio(); let dx = e.clientX - x0, dy = e.clientY - y0; const l = Math.hypot(dx, dy);
      if (Math.abs(dx) > R * 1.35) { x0 += dx - Math.sign(dx) * R * 1.35; palanca.style.left = x0 - zona.getBoundingClientRect().left + 'px'; dx = Math.sign(dx) * R * 1.35; }
      const k = l > R ? R / l : 1; pomo.style.transform = `translate(${dx * k}px, ${dy * k}px)`; tactil.giro = Math.max(-1, Math.min(1, dx / R));
    };
    const dejar = () => { dedo = null; tactil.giro = 0; pomo.style.transform = ''; palanca.style.left = palanca.style.top = ''; palanca.classList.remove('activa'); };
    zona.addEventListener('pointerdown', e => {
      e.preventDefault(); if (dedo !== null) return; dedo = e.pointerId; zona.setPointerCapture?.(dedo); const c = zona.getBoundingClientRect(), m = palanca.offsetWidth / 2;
      x0 = Math.max(c.left + m, Math.min(c.right - m, e.clientX)); y0 = Math.max(c.top + m, Math.min(c.bottom - m, e.clientY)); palanca.style.left = x0 - c.left + 'px'; palanca.style.top = y0 - c.top + 'px'; palanca.classList.add('activa'); mover(e);
    });
    zona.addEventListener('pointermove', e => { if (e.pointerId === dedo) mover(e); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) zona.addEventListener(ev, e => { if (e.pointerId === dedo) dejar(); });
    // Pedales: el pulgar puede resbalar de uno a otro sin levantarse
    const dedos = new Map(), botones = [...pedales.querySelectorAll('[data-mando]')];
    const repasar = () => { for (const b of botones) { const v = [...dedos.values()].includes(b) ? 1 : 0; if (v && !tactil[b.dataset.mando]) navigator.vibrate?.(8); tactil[b.dataset.mando] = v; b.classList.toggle('pulsado', !!v); } };
    const cual = e => { let m = null, d = Infinity; for (const b of botones) { const c = b.getBoundingClientRect(), q = Math.hypot(e.clientX - c.left - c.width / 2, e.clientY - c.top - c.height / 2) - c.width / 2; if (q < d) { d = q; m = b; } } return d < 26 ? m : null; };
    pedales.addEventListener('pointerdown', e => { const b = cual(e); if (!b) return; e.preventDefault(); pedales.setPointerCapture?.(e.pointerId); dedos.set(e.pointerId, b); repasar(); });
    pedales.addEventListener('pointermove', e => { if (!dedos.has(e.pointerId)) return; const b = cual(e); if (b && b !== dedos.get(e.pointerId)) { dedos.set(e.pointerId, b); repasar(); } });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) pedales.addEventListener(ev, e => { if (dedos.delete(e.pointerId)) repasar(); });
    for (const n of [zona, pedales]) n.addEventListener('contextmenu', e => e.preventDefault());
    soltarTodo = () => { dejar(); dedos.clear(); repasar(); };
  }

  return {
    conectarTactil, tactil,
    set activa(v) { activa = v; if (!v) soltar(); }, get activa() { return activa; },
    leer() {
      const q = mandosTactiles(tactil), giro = hay('der') - hay('izq');
      const m = { gas: Math.max(hay('gas'), q.gas), freno: Math.max(hay('freno'), q.freno), giro: giro || q.giro, mano: !!hay('mano'), nitro: !!hay('nitro') || q.nitro, atras: !!hay('atras') };
      const g = navigator.getGamepads ? [...navigator.getGamepads()].find(p => p && p.connected && p.mapping === 'standard') : null;
      if (g) {
        const b = i => g.buttons[i]?.value || 0, x = ejeAnalogico(g.axes[0] || 0, .12, 1.4);
        if (x) m.giro = x; else if (b(14) || b(15)) m.giro = b(15) - b(14);
        m.gas = Math.max(m.gas, b(7)); m.freno = Math.max(m.freno, b(6)); m.mano ||= b(0) > .5 || b(5) > .5; m.nitro ||= b(1) > .5 || b(2) > .5; m.atras ||= b(4) > .5;
        for (const [i, a] of [[3, 'camara'], [8, 'reponer'], [9, 'pausa']]) { const v = b(i) > .5; if (v && !previos[i]) alActuar(a); previos[i] = v; }
      }
      return m;
    },
  };
}
