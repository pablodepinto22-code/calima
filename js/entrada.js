// Teclado, mando y pantalla táctil reunidos en los mismos mandos que usa la física.
const TECLAS = {
  gas: ['ArrowUp', 'KeyW'], freno: ['ArrowDown', 'KeyS'], izq: ['ArrowLeft', 'KeyA'], der: ['ArrowRight', 'KeyD'],
  mano: ['Space'], nitro: ['ShiftLeft', 'ShiftRight', 'KeyN'], atras: ['KeyB'],
};
const ACCIONES = { KeyC: 'camara', KeyR: 'reponer', KeyP: 'pausa', Escape: 'pausa', KeyM: 'sonido' };

export function crearEntrada(alActuar) {
  const pulsadas = new Set(), tactil = { izq: 0, der: 0, freno: 0, mano: 0, nitro: 0, activo: false }, previos = {};
  const deJuego = new Set(Object.values(TECLAS).flat());
  let activa = false;
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (activa && deJuego.has(e.code)) { e.preventDefault(); pulsadas.add(e.code); }
    if (ACCIONES[e.code] && !e.repeat) alActuar(ACCIONES[e.code]);
  });
  addEventListener('keyup', e => pulsadas.delete(e.code));
  addEventListener('blur', () => { pulsadas.clear(); for (const k of ['izq', 'der', 'freno', 'mano', 'nitro']) tactil[k] = 0; alActuar('desenfoque'); });
  const hay = k => TECLAS[k].some(c => pulsadas.has(c)) ? 1 : 0;

  function conectarTactil(raiz) {
    for (const b of raiz.querySelectorAll('[data-mando]')) {
      const k = b.dataset.mando, poner = v => e => { e.preventDefault(); if (v) b.setPointerCapture?.(e.pointerId); tactil[k] = v; tactil.activo = true; b.classList.toggle('pulsado', !!v); };
      b.addEventListener('pointerdown', poner(1));
      for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, poner(0));
      b.addEventListener('contextmenu', e => e.preventDefault());
    }
  }

  return {
    conectarTactil, tactil,
    set activa(v) { activa = v; if (!v) pulsadas.clear(); }, get activa() { return activa; },
    leer() {
      const m = { gas: hay('gas'), freno: Math.max(hay('freno'), tactil.freno), giro: Math.max(hay('der'), tactil.der) - Math.max(hay('izq'), tactil.izq), mano: !!(hay('mano') || tactil.mano), nitro: !!(hay('nitro') || tactil.nitro), atras: !!hay('atras') };
      // Con pantalla táctil el gas es automático
      if (tactil.activo && !m.freno) m.gas = 1;
      const g = navigator.getGamepads ? [...navigator.getGamepads()].find(p => p && p.connected && p.mapping === 'standard') : null;
      if (g) {
        const b = i => g.buttons[i]?.value || 0, x = g.axes[0] || 0, zona = .12;
        if (Math.abs(x) > zona) m.giro = Math.sign(x) * ((Math.abs(x) - zona) / (1 - zona)) ** 1.4;
        else if (b(14) || b(15)) m.giro = b(15) - b(14);
        m.gas = Math.max(m.gas, b(7)); m.freno = Math.max(m.freno, b(6)); m.mano ||= b(0) > .5 || b(5) > .5; m.nitro ||= b(1) > .5 || b(2) > .5; m.atras ||= b(4) > .5;
        for (const [i, a] of [[3, 'camara'], [8, 'reponer'], [9, 'pausa']]) { const v = b(i) > .5; if (v && !previos[i]) alActuar(a); previos[i] = v; }
      }
      return m;
    },
  };
}
