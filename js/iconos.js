// Los iconos del mapa, uno distinto para cada cosa. Los usan el mapa grande, el minimapa, las fichas y las pestañas.
// Cada uno: [lo que va relleno, lo que va a trazo], en una caja de 24 por 24.
const bola = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0-${2 * r} 0z`, cuadro = (x, y, a, b = a) => `M${x} ${y}h${a}v${b}h-${a}z`;

/** Tiendas y servicios: casilla cuadrada */
const TIENDAS = {
  taller: ['M20.8 6.3l-3.5 3.5-3-3 3.5-3.5a5.7 5.7 0 0 0-7.4 7.3l-7.1 7.1a2.3 2.3 0 0 0 3.2 3.2l7.1-7.1a5.7 5.7 0 0 0 7.2-7.5z', ''], // llave inglesa
  pintura: ['M5.5 10.5h9.5V22H5.5zM8 13.6v4.6h4.5v-4.6zM7.8 5.6h5v3.4h-5z', 'M16.5 6.2h.01M19.6 4h.01M19.6 8.4h.01M22 6.2h.01'], // bote de espray
  ruedas: [bola(12, 12, 10) + bola(12, 12, 6.3) + bola(12, 12, 2.2), 'M12 6v4M17.7 10.1l-3.8 1.3M15.5 16.8l-2.3-3.2M8.5 16.8l2.3-3.2M6.3 10.1l3.8 1.3'], // rueda
  luces: ['M11.5 4.5C5.8 4.5 2.5 7.6 2.5 12s3.3 7.5 9 7.5z', 'M15 6.8l6-1.4M15 12h6.5M15 17.2l6 1.4'], // faro encendido
  piezas: ['M1.8 5h20.4v4.6H1.8zM3.5 17h17v3.6h-17z', 'M6.3 9l1.4 8.5M17.7 9l-1.4 8.5'], // alerón
  coches: ['M6 4.5h12l2 5.7c1.3.5 2 1.5 2 2.8v7h-3.8v-2.2H5.8V20H2v-7c0-1.3.7-2.3 2-2.8zM7.6 6.8l-1.1 3.4h11l-1.1-3.4zM4.6 12.8v2.1h3.3v-2.1zM16.1 12.8v2.1h3.3v-2.1z', ''], // coche de frente
  equipo: [bola(8.4, 7.2, 3.8) + bola(17.2, 8.6, 3) + 'M1.5 21c0-5.6 2.8-8.4 6.9-8.4s6.9 2.8 6.9 8.4zM17 21h5.6c0-4.7-2-7.4-5.4-7.4-.8 0-1.5.1-2.1.4 1.3 1.7 1.9 4 1.9 7z', ''], // dos personas
  emisora: [bola(12, 8, 2.6), 'M12 10v11.5M7.5 21.5h9M7.4 12.4a6.2 6.2 0 0 1 0-8.8M16.6 3.6a6.2 6.2 0 0 1 0 8.8M4 15.4A10.6 10.6 0 0 1 4 .9M20 .9a10.6 10.6 0 0 1 0 14.5'], // antena
  ferri: ['M1.5 14.2h21l-3.4 6.6H5.2zM5.5 8.8h11.7v4H5.5zM11.2 3.6h4v4h-4z', ''], // barco
  escuela: ['M10.3 2.4h3.4l1.4 4.8H8.9zM8.2 9.6h7.6l1.3 4.4H6.9zM6.2 16.4h11.6l.7 2.4h3.3v2.8H2.2v-2.8h3.3z', ''], // cono
  gasolina: ['M3.5 2.5h10.6v19H3.5zM6 5v5.4h5.6V5z', 'M14 12.5h2.3v5a1.9 1.9 0 0 0 3.8 0V8.8L16.8 5.5'], // surtidor
};
/** Pruebas, por modo: ficha redonda */
const PRUEBAS = {
  circuito: ['M3.5 2h2.5v20H3.5z' + cuadro(6, 3, 15, 12) + [[10, 3], [18, 3], [6, 7], [14, 7], [10, 11], [18, 11]].map(([x, y]) => cuadro(x, y, x > 17 ? 3 : 4, 4)).join(''), ''], // bandera a cuadros
  travesia: [bola(5, 18.5, 3.2), 'M7 18.5c7.5 0 2-10.5 9.5-10.5h3M15.5 3.8L20 8l-4.5 4.2'], // de un punto a otro
  eliminacion: ['M12 2c-5.3 0-9 3.6-9 8.4 0 3 1.4 5 3.5 6.3V21.5h11v-4.8c2.1-1.3 3.5-3.3 3.5-6.3C21 5.6 17.3 2 12 2z' + bola(8.3, 11, 2.2) + bola(15.7, 11, 2.2) + 'M12 13.6l1.5 2.7h-3z', ''], // calavera
  crono: ['M9 .8h6v3H9z', 'M4.3 13.7a7.7 7.7 0 1 0 15.4 0a7.7 7.7 0 1 0-15.4 0M12 13.7V9.2M18 6l1.8-1.8'], // cronómetro
  tropel: ['', 'M4.5 9L12 3l7.5 6M4.5 15L12 9l7.5 6M4.5 21L12 15l7.5 6'], // la banda entera
  mixta: [null, 'M2.5 7h3.6c5.6 0 6 10 11.4 10h2.8M2.5 17h3.6c1.7 0 2.9-.9 3.9-2.2M13.6 9.3c1-1.4 2.2-2.3 3.9-2.3h2.8M17.6 3.6L21 7l-3.4 3.4M17.6 13.6L21 17l-3.4 3.4'], // dos caminos que se cruzan
  caza: [bola(12, 12, 2.4), 'M5.5 12a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0-13 0M12 1.8v5M12 17.2v5M1.8 12h5M17.2 12h5'], // diana
  radares: [bola(12, 16, 2.6), 'M3.2 18.5a9.3 9.3 0 1 1 17.6 0M12 16l5-7'], // velocímetro
  puertas: ['M3 3.5h18v6H3z', 'M4.5 5v16.5M19.5 5v16.5M12 21.5v-8M8.8 16.3l3.2-3.2 3.2 3.2'], // arco de paso
  duelo: [bola(12, 12, 3.6), 'M2 12h5.5M16.5 12H22M5.5 8L1.8 12l3.7 4M18.5 8l3.7 4-3.7 4'], // el hilo, de lado a lado
  cara: ['M3 18.3h18v3.2H3zM2.5 6.5l5 4L12 3l4.5 7.5 5-4-1.9 9.8H4.4z', ''], // corona: un jefe
  mando: ['M5 1.5h4.4L12 7l2.6-5.5H19l-4 8.6a7 7 0 1 1-6 0zM12 12l-1.3 2.6-2.9.4 2.1 2-.5 2.9 2.6-1.4 2.6 1.4-.5-2.9 2.1-2-2.9-.4z', ''], // la chapa de un teniente
  defensa: ['M12 1.8l8.8 3v6.7c0 5.2-3.4 8.7-8.8 10.7-5.4-2-8.8-5.5-8.8-10.7V4.8zM10.6 6.5v7h2.8v-7zM10.6 15.3v2.7h2.8v-2.7z', ''], // escudo
  final: ['M7.5 6.8a5.2 5.2 0 1 0 4.9 6.9h3.1v3.4h3v-3.4h1.2v2.7h2.8v-6H12.4A5.2 5.2 0 0 0 7.5 6.8zM7.4 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4z', ''], // la llave de la verja
  podio: ['M9 9h6v12.5H9zM2 13.5h6v8H2zM16 15.5h6v6h-6zM12 .8l1.3 2.6 2.9.4-2.1 2 .5 2.9L12 7.3 9.4 8.7l.5-2.9-2.1-2 2.9-.4z', ''], // podio
  apuesta: [bola(12, 12, 10.4) + bola(12, 12, 7) + bola(12, 12, 4.6), 'M12 1.6v3.4M12 19v3.4M1.6 12H5M19 12h3.4'], // ficha de casino
  cierre: ['M4 10.5h16V22H4zM10.8 14v4.5h2.4V14z', 'M7.5 10.5V7.5a4.5 4.5 0 0 1 9 0v3'], // candado
};
/** Lo que hace cada cual por su teniente */
const OFICIOS = {
  mecanico: ['M12 2.2l2 .3.7 2.6 1.6.9 2.6-.8 1.3 1.6-1.2 2.4.5 1.8 2.3 1.2-.2 2.1-2.5.9-.9 1.6.6 2.6-1.7 1.2-2.3-1.2-1.9.5-1.3 2.3-2-.3-.7-2.6-1.6-.9-2.6.8L3.4 17.6l1.2-2.4-.5-1.8-2.3-1.2.2-2.1 2.5-.9.9-1.6-.6-2.6 1.7-1.2 2.3 1.2 1.9-.5z' + bola(12, 12, 3.4), ''], // engranaje
  vigia: ['M1.5 12C4 7.6 7.7 5.2 12 5.2S20 7.6 22.5 12C20 16.4 16.3 18.8 12 18.8S4 16.4 1.5 12z' + bola(12, 12, 4.4) + bola(12, 12, 1.8), ''], // ojo
  maton: ['M3 9.5h3.6V7.6c0-1 .8-1.8 1.8-1.8s1.8.8 1.8 1.8c0-1 .8-1.8 1.8-1.8s1.8.8 1.8 1.8c0-1 .8-1.8 1.8-1.8s1.8.8 1.8 1.8v.6c0-1 .8-1.6 1.7-1.6s1.7.7 1.7 1.6V14c0 4.2-2.7 6.8-7 6.8-3.6 0-6-1.6-7.3-4.6L3 12.6z', ''], // puño
};
/** Emblema de cada banda: escudo */
const BANDAS = {
  alisios: ['', 'M2 9h11.5a3.2 3.2 0 1 0-3.2-3.2M2 13.5h16a3.2 3.2 0 1 1-3.2 3.2M2 18h7.5'], // viento
  bajamar: [bola(12, 4.8, 2.8) + bola(12, 4.8, .9), 'M12 7.5V21M7.5 11h9M3 13.5c.9 4.6 4.2 7.5 9 7.5s8.1-2.9 9-7.5'], // ancla
  risco: ['M1 21L8.5 5l4.3 7.5L15.5 8 23 21zM8.5 9.6L6.3 14l2.2-1.2 2 1.4z', ''], // peñas
  picon: ['M12.6 1.5c.6 4.2 6.9 6.8 6.9 13 0 4.5-3.2 7.5-7.5 7.5s-7.5-3-7.5-7.3c0-3 1.5-5 3.3-6.7.2 2 .8 3.1 2 3.9-.4-4 .4-7.7 2.8-10.4zM12.2 13.5c-1.8 1.5-2.7 2.7-2.7 4.2a2.6 2.6 0 0 0 5.2 0c0-1.5-1-2.7-2.5-4.2z', ''], // llama
  brezo: ['M12 1.5l5.5 7h-2.8l4.3 5.5h-3l4.5 5h-17L8 14H5l4.3-5.5H6.5zM10.5 19h3v3.5h-3z', ''], // pino
  cero: ['M8.3 2h7.4L21 22H3zM11 4.5v3.5h2V4.5zM10.7 10.5v4h2.6v-4zM10.4 17v3.5h3.2V17z', ''], // autopista
  tu: ['M12 1.5l3.2 6.7 7.3 1-5.3 5.1 1.3 7.3L12 18.1l-6.5 3.5 1.3-7.3L1.5 9.2l7.3-1z', ''], // estrella: es tuyo
};
export const ICONOS = { tienda: TIENDAS, prueba: PRUEBAS, banda: BANDAS, oficio: OFICIOS };
const CALLE = { bajar: ['M9.4 2h5.2v8.2h4.6L12 17.6l-7.2-7.4h4.6z', 'M3.5 16.5v4.8h17v-4.8'], caja: ['M2.5 7.2L12 2.5l9.5 4.7L12 12zM2.5 9.6l8.3 4.1v8.1l-8.3-4.2zM21.5 9.6v8l-8.3 4.2v-8.1z', ''], parada: ['M8 2.5h8L21.5 8v8L16 21.5H8L2.5 16V8zM10.6 6.5v7.2h2.8V6.5zM10.6 15.4v2.6h2.8v-2.6z', ''], aguante: [bola(12, 15, 2.1), 'M3.6 17.5a9 9 0 1116.8 0M12 15l4.6-5.4M12 6v2.2M5 12.6l2 .8M19 12.6l-2 .8'], lado: ['', 'M5 21c-1-6 1-9 6-10.5S19 7 18 3M11 21c-.6-3.6.6-5.6 4-6.6s5-2.4 5-4.4'] }; // un paquete y las dos marcas de goma de un derrape
const TODOS = { ...CALLE, ...TIENDAS, ...PRUEBAS, ...BANDAS, ...OFICIOS, atajo: [bola(5, 19, 2.6) + bola(19, 5, 2.6), 'M7.5 18c5.5-1.5 1.5-6.5 5-9.2 1.6-1.2 2.8-1.6 4-2M10.5 4.5L14 8M4 10.5L7.5 14'] };

/** Qué icono le toca a un sitio de la calle */
export const iconoDe = s => s.clase === 'tienda' ? s.tienda : s.icono ? s.icono : s.copa ? s.copa === 'camp' ? 'final' : s.k ? s.modo : 'podio' : s.urge ? 'defensa' : s.jefe ? s.gesto === 'hilo' ? 'duelo' : s.id.startsWith('final.') || s.id === 'vuelta' ? 'final' : 'cara' : s.manda ? 'mando' : s.modo;
/** Como texto SVG, del color de la letra */
export const svg = id => { const [r, t] = TODOS[id] || TODOS.circuito; return `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${r ? `<path d="${r}" fill="currentColor" fill-rule="evenodd" stroke="none"/>` : ''}${t ? `<path d="${t}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` : ''}</svg>`; };

const TINTA = '#17131f', hechos = new Map();
const caminos = id => { let q = hechos.get(id); if (!q) hechos.set(id, q = (TODOS[id] || TODOS.circuito).map(d => d ? new Path2D(d) : null)); return q; };
/** En un lienzo: la ficha de radio r con su icono. Cuadrada para las tiendas, redonda para las pruebas y en rombo para los jefes */
export function ficha(g, id, x, y, r, color, forma = TIENDAS[id] ? 'cuadro' : 'bola') {
  g.beginPath(); if (forma === 'bola') g.arc(x, y, r, 0, 7); else if (forma === 'rombo') { const k = r * 1.32; g.moveTo(x, y - k); g.lineTo(x + k, y); g.lineTo(x, y + k); g.lineTo(x - k, y); g.closePath(); } else g.rect(x - r * .94, y - r * .94, r * 1.88, r * 1.88);
  g.fillStyle = color; g.fill(); g.lineJoin = 'round'; g.lineWidth = r * .26; g.strokeStyle = TINTA; g.stroke();
  const e = r * (forma === 'cuadro' ? 1.44 : 1.26) / 24, [a, b] = caminos(id); g.save(); g.translate(x - 12 * e, y - 12 * e); g.scale(e, e); g.fillStyle = g.strokeStyle = TINTA; if (a) g.fill(a, 'evenodd'); if (b) { g.lineWidth = 2.8; g.lineCap = 'round'; g.stroke(b); } g.restore();
}
