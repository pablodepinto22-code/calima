// Minimapa redondo: gira con el coche, enseña la calle y a los demás, y su aro se llena con la vuelta.
import { ficha, iconoDe } from './iconos.js';
import { lineaDe } from './atajos.js';
import { hipo } from './hipo.js';
const COLOR = { via: '#fff4e2', borde: 'rgba(8, 13, 16, .9)', yo: '#fff4e2', rival: '#ff4a5f', amigo: '#3fe6d2', aro: '#ff6a2b', guia: '#3fe6d2', garaje: '#ffc21a', atajo: '#ffc21a', calle: 'rgba(255, 244, 226, .30)' };

// Mapa entero dibujado una vez, a `K` píxeles por metro
function dibujarPlano(t, K) {
  const M = 260; // en carrera basta con lo que rodea al circuito
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const v of [t, ...t.atajos]) for (let i = 0; i < v.n; i++) { x0 = Math.min(x0, v.x[i]); x1 = Math.max(x1, v.x[i]); z0 = Math.min(z0, v.z[i]); z1 = Math.max(z1, v.z[i]); }
  const red = (t.plano?.calles || []).filter(c => !c.callejon && !c.tierra /* los atajos se pintan aparte, y solo los que ya has encontrado */ && (t.paseo || c.P.some(([x, z]) => x > x0 - M && x < x1 + M && z > z0 - M && z < z1 + M))); if (t.paseo) for (const c of red) for (const [x, z] of c.P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  const m = t.paseo ? 60 : t.plano ? M : 40, c = document.createElement('canvas'); c.width = Math.ceil((x1 - x0 + 2 * m) * K); c.height = Math.ceil((z1 - z0 + 2 * m) * K); const g = c.getContext('2d'); g.scale(K, K); g.translate(m - x0, m - z0); g.lineJoin = g.lineCap = 'round';
  const traza = (v, color, w) => { g.beginPath(); for (let i = 0; i < v.n; i += 3) g.lineTo(v.x[i], v.z[i]); if (!v.abierta) g.closePath(); g.strokeStyle = color; g.lineWidth = w; g.stroke(); };
  // En la ciudad se ven todas las calles; la de la carrera va encima y bien clara
  for (const c of red) { g.beginPath(); for (const [x, z] of c.P) g.lineTo(x, z); g.strokeStyle = t.paseo ? 'rgba(255, 244, 226, .62)' : COLOR.calle; g.lineWidth = c.w * .8; g.stroke(); } if (t.paseo) return { c, x0: x0 - m, z0: z0 - m };
  traza(t, COLOR.borde, 32); traza(t, COLOR.via, 17);
  const i = Math.round(60 / t.paso), w = 17; g.save(); g.translate(t.x[i], t.z[i]); g.rotate(Math.atan2(t.tz[i], t.tx[i])); for (let a = 0; a < 2; a++) for (let b = 0; b < 4; b++) { g.fillStyle = (a + b) % 2 ? '#10191d' : '#fff'; g.fillRect(a * 5 - 5, b * w / 2 - w, 5, w / 2); } g.restore();
  return { c, x0: x0 - m, z0: z0 - m };
}

// Píxeles por metro: los justos para que el dibujo quepa en la memoria de un móvil
function medida(t, tope) {
  if (t.paseo) return tope / (t.plano.mundo.X1 - t.plano.mundo.X0); if (!t.plano) return .8; let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (let i = 0; i < t.n; i += 4) { x0 = Math.min(x0, t.x[i]); x1 = Math.max(x1, t.x[i]); z0 = Math.min(z0, t.z[i]); z1 = Math.max(z1, t.z[i]); } return Math.min(.8, tope / (Math.max(x1 - x0, z1 - z0) + 600));
}

// Los atajos encontrados: una línea de puntos encima de las calles
const sendas = new Map(), senda = (P, id) => { let q = sendas.get(id); if (!q) { q = new Path2D(); for (const [x, z] of lineaDe(P, id)) q.lineTo(x, z); sendas.set(id, q); } return q; };

export function crearMinimapa(lienzo) {
  const g = lienzo.getContext('2d'), MAX = 2048; let K = .8, P = null, t = null, zoom = 1, N = 0;
  return {
    preparar(e) { if (t !== e.t) { t = e.t; K = medida(t, MAX); P = dibujarPlano(t, K); } zoom = 1; },
    pintar(e, alfa = 1) {
      const lado = lienzo.clientWidth; if (!lado || !P) return; const n = Math.round(lado * Math.min(2, devicePixelRatio || 1)); if (n !== N) { N = lienzo.width = lienzo.height = n; }
      const c = e.jugador, R = N / 2, r = R * .90, x = c.xa + (c.x - c.xa) * alfa, z = c.za + (c.z - c.za) * alfa, giro = -Math.PI / 2 - Math.atan2(Math.cos(c.rumbo), Math.sin(c.rumbo)); zoom += (1 - Math.min(.42, c.vel / 170) - zoom) * .04;
      const S = r / 135 * zoom, cy = R + r * .30; // metros que caben: más cuanto más corres. El coche va algo bajo, para ver lo que viene
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, N, N); g.save(); g.beginPath(); g.arc(R, R, r, 0, 7); g.fillStyle = 'rgba(16, 25, 29, .74)'; g.fill(); g.clip();
      g.translate(R, cy); g.rotate(giro); g.scale(S, S); g.translate(-x, -z); g.drawImage(P.c, P.x0, P.z0, P.c.width / K, P.c.height / K); if (e.hallados && t.plano) { g.lineCap = 'round'; for (const id of e.hallados) { const q = senda(t.plano, id); g.setLineDash([]); g.strokeStyle = COLOR.borde; g.lineWidth = 13; g.stroke(q); g.setLineDash([.1, 13]); g.strokeStyle = COLOR.atajo; g.lineWidth = 8; g.stroke(q); } g.setLineDash([]); } if (e.guia?.length) { g.beginPath(); for (const [u, v] of e.guia) g.lineTo(u, v); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = COLOR.borde; g.lineWidth = 17; g.stroke(); g.strokeStyle = COLOR.guia; g.lineWidth = 10; g.stroke(); } g.restore();
      const cs = Math.cos(giro), sn = Math.sin(giro), punto = (px, pz) => { const dx = (px - x) * S, dz = (pz - z) * S; let u = dx * cs - dz * sn, v = dx * sn + dz * cs + cy - R; const d = hipo(u, v), l = r - R * .07; const fuera = d > l; if (fuera) { u *= l / d; v *= l / d; } return [R + u, R + v, fuera]; };
      if (e.sitios) { const pon = s => { const [u, v, f] = punto(s.x, s.z), va = s === e.destino; if (f && !va) return; if (va) { g.beginPath(); g.arc(u, v, R * .25, 0, 7); g.fillStyle = '#fff4e2'; g.fill(); } ficha(g, iconoDe(s), u, v, R * (va ? .17 : .135), s.color, s.clase === 'tienda' ? 'cuadro' : s.jefe || s.manda ? 'rombo' : 'bola'); }; for (const s of e.desafios || []) if (s !== e.destino) pon(s); for (const s of e.sitios) if (s !== e.destino) pon(s); if (e.destino) pon(e.destino); }
      { const S0 = e.radares || e.puertas, va = e.radares ? c.radar : e.puerta; if (S0) S0.forEach((s, k) => { if (k < va) return; const [u, v, f] = punto(s.x, s.z); if (f && k !== va) return; g.beginPath(); g.arc(u, v, R * (k === va ? .10 : .065), 0, 7); g.fillStyle = e.radares ? '#ffc21a' : '#3fe6d2'; g.fill(); g.lineWidth = R * .03; g.strokeStyle = '#10191d'; g.stroke(); }); }
      for (const o of e.coches) if (o !== c && !(o.fuera && e.tiempo - o.fuera > 3)) { const [u, v, f] = punto(o.x, o.z); g.beginPath(); g.arc(u, v, R * (f ? .045 : .075) * (o.busca ? 1.35 : 1), 0, 7); g.fillStyle = o.busca ? o.busca : e.modo === 'paseo' ? '#aab4b6' : o.equipo ? COLOR.amigo : COLOR.rival; g.fill(); if (!f) { g.lineWidth = R * .022; g.strokeStyle = '#10191d'; g.stroke(); } }
      const a = R * .125; g.beginPath(); g.moveTo(R, cy - a * 1.15); g.lineTo(R + a * .82, cy + a * .9); g.lineTo(R, cy + a * .42); g.lineTo(R - a * .82, cy + a * .9); g.closePath(); g.fillStyle = COLOR.yo; g.fill(); g.lineWidth = R * .035; g.strokeStyle = '#10191d'; g.lineJoin = 'round'; g.stroke();
      // Aro: lo recorrido de la vuelta. La muesca marca el norte
      const ini = e.modoInfo?.sale; const v = e.modo === 'paseo' ? 0 : ini ? Math.max(0, Math.min(1, 1 + c.recorrido / (t.largo + 60 - ini))) : ((c.s - 60) / t.largo % 1 + 1) % 1; g.lineWidth = R * .07; g.beginPath(); g.arc(R, R, R * .945, 0, 7); g.strokeStyle = 'rgba(255, 244, 226, .26)'; g.stroke(); g.beginPath(); g.arc(R, R, R * .945, -Math.PI / 2, -Math.PI / 2 + v * Math.PI * 2); g.strokeStyle = COLOR.aro; g.stroke();
      const no = giro - Math.PI / 2, nx = R + Math.cos(no) * R * .80, ny = R + Math.sin(no) * R * .80; g.fillStyle = 'rgba(255, 244, 226, .9)'; g.font = `800 ${Math.round(R * .20)}px "Saira Extra Condensed", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', nx, ny);
    },
  };
}
