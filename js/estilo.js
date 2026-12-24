// Aspecto del juego: dibujado (colores planos, tinta y luz por escalones) o realista. Se elige en Ajustes y se aplica al recargar,
// porque decide qué texturas se cargan y cómo se compila cada material.
export const ASPECTOS = { dibujo: { nombre: 'Dibujado', texto: 'Colores planos y contorno de tinta. Va más fluido' }, real: { nombre: 'Realista', texto: 'Texturas de fotografía, reflejos y relieve. Pide más móvil' } };
let elegido = 'real';
try { if (typeof document !== 'undefined') elegido = JSON.parse(localStorage.getItem('calima') || '{}').aspecto === 'real' ? 'real' : 'dibujo'; } catch { elegido = 'dibujo'; }
export const ASPECTO = elegido, DIBUJO = elegido === 'dibujo';
