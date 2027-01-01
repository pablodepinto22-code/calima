// Los desafíos de la calle: radares, esprints y zonas de derrape que se hacen de paso, sin menús. Cada uno da hasta tres estrellas.
// Las marcas salen de conducirlos con la física del juego: la primera, con el coche de serie; la segunda, con un deportivo a medias; la tercera, con uno preparado.
// Solo reglas: el dibujo lo ponen los sitios (sitios-malla.js) y los avisos, quien lo usa.
import { abierto, secundariaDe } from './camino.js';
import { ganar } from './economia.js';
import { sumarRespeto } from './calle.js';
import { hipo } from './hipo.js';

// [id, clase, nombre, x, z, marcas de 1, 2 y 3 estrellas, meta del esprint]
const LISTA = [
  ['radar1', 'radar', 'Recta del norte', -420, -2124, [185, 250, 295]],
  ['radar2', 'radar', 'Ronda de Las Torres', -143, -496, [180, 245, 295]],
  ['radar3', 'radar', 'Recta de las salinas', 733, -2040, [175, 245, 270]],
  ['radar4', 'radar', 'Recta del sur', 1615, 208, [175, 240, 280]],
  ['radar5', 'radar', 'Recta de Los Hangares', 1591, -626, [170, 235, 280]],
  ['radar6', 'radar', 'Mirador de poniente', -1891, -1183, [165, 235, 260]],
  ['radar7', 'radar', 'Falda del cráter', 838, -978, [170, 235, 260]],
  ['radar8', 'radar', 'Autopista del puerto', 425, 224, [160, 220, 280]],
  ['radar9', 'radar', 'Mar de lava', 1783, -1968, [170, 210, 230]],
  ['radar10', 'radar', 'Costa baja', -1971, -241, [155, 210, 225]],
  ['esprint1', 'esprint', 'Ronda del cráter', 280, -960, [35, 28, 23], [838, -978]],
  ['esprint2', 'esprint', 'Bosque de niebla', -206, -1703, [62, 51, 42], [-640, -1330]],
  ['esprint3', 'esprint', 'Costa del oeste', -1971, -241, [40, 33, 26], [-1891, -1183]],
  ['esprint4', 'esprint', 'Carretera del norte', 733, -2040, [48, 40, 32], [-420, -2124]],
  ['esprint5', 'esprint', 'Autopista sur', -620, 20, [40, 32, 26], [425, 224]],
  ['esprint6', 'esprint', 'Ruta de la lava', 1997, -1432, [23, 18, 14], [1783, -1968]],
  ['esprint7', 'esprint', 'Salida de Los Hangares', 1980, -480, [72, 60, 50], [1008, -6]],
  ['esprint8', 'esprint', 'Subida a la cumbre', -1010, -1390, [47, 38, 31], [-1375, -911]],
  ['esprint9', 'esprint', 'Pista del aeródromo', 1560, -300, [21, 16, 12], [2069, -72]],
  ['esprint10', 'esprint', 'Bajada al mar', -1330, 150, [27, 21, 17], [-1888, 284]],
  ['derrape1', 'derrape', 'Horquillas de la cumbre', -572, -827, [30, 70, 130]],
  ['derrape2', 'derrape', 'Eses del pinar alto', -1241, -1208, [30, 70, 130]],
  ['derrape3', 'derrape', 'Caracol del cráter', 114, -1158, [30, 70, 130]],
  ['derrape4', 'derrape', 'Lazos de la cumbre', -1428, -778, [30, 70, 130]],
  ['derrape5', 'derrape', 'Revueltas del pinar', -71, -819, [30, 70, 130]],
  ['derrape6', 'derrape', 'Curvón del aeródromo', 2190, -9, [30, 70, 130]],
  ['derrape7', 'derrape', 'Recodo de las pistas', 2055, -1099, [30, 70, 130]],
  ['derrape8', 'derrape', 'Vueltas del pago', -1666, -1238, [30, 70, 130]],
  ['derrape9', 'derrape', 'Plaza del puerto', 864, 240, [30, 70, 130]],
  ['derrape10', 'derrape', 'Cruce de Las Torres', 19, -157, [30, 70, 130]],
];
export const DESAFIOS = LISTA.map(([id, clase, nombre, x, z, marcas, meta]) => ({ id, clase, nombre, x, z, marcas, meta: meta || null }));
export const DESAFIO = Object.fromEntries(DESAFIOS.map(D => [D.id, D])), TOPE_ESTRELLAS = DESAFIOS.length * 3;
export const CLASES_DESAFIO = {
  radar: { nombre: 'Radar', rotulo: 'Radar', gesto: 'radar', modo: 'radares', color: '#3fe6d2', texto: 'Pasa por debajo todo lo rápido que puedas.' },
  esprint: { nombre: 'Esprint', rotulo: 'Esprint', gesto: 'arco', modo: 'crono', color: '#ffc92e', texto: 'Cruza el arco y llega a la meta antes de que se acabe el tiempo.' },
  derrape: { nombre: 'Derrape', rotulo: 'Derrape', gesto: 'derrape', modo: 'lado', color: '#ff6a2b', texto: 'Suma metros de lado dentro de la zona. Tienes veinte segundos.' },
};
export const RADIO_DERRAPE = 95, PLAZO_DERRAPE = 20;
const PAGA = [250, 500, 1000], RESPETO = [0, 2, 5];
/** Lo que se gana al juntar estrellas. vale: una mejora gratis para alguien de tu banda. contrato: 2 % menos en taller y coches, para siempre */
export const HITOS_ESTRELLAS = [
  { pide: 10, vales: 1, txt: 'Un vale para mejorar a alguien de tu banda' },
  { pide: 25, contratos: 1, txt: 'Un contrato: 2 % menos en taller y coches' },
  { pide: 40, vales: 2, txt: 'Dos vales para tu banda' },
  { pide: 55, contratos: 2, txt: 'Dos contratos: 4 % menos en taller y coches' },
  { pide: 70, vales: 3, dinero: 10000, txt: 'Tres vales y 10.000' },
  { pide: TOPE_ESTRELLAS, contratos: 2, dinero: 40000, txt: 'Dos contratos y 40.000' },
];

export const estrellasDe = (e, id) => e.calle?.estrellas?.[id] || 0;
export const estrellas = e => DESAFIOS.reduce((n, D) => n + estrellasDe(e, D.id), 0);
/** Cuántas estrellas da un valor: km/h y metros, cuanto más mejor; segundos, cuanto menos */
export const cuantas = (D, v) => D.marcas.filter(m => D.clase === 'esprint' ? v <= m : v >= m).length;
export const enCifra = (D, v) => D.clase === 'radar' ? `${Math.round(v)} km/h` : D.clase === 'esprint' ? `${v.toFixed(1).replace('.', ',')} s` : `${Math.round(v)} m`;
export const dibuja = n => '★'.repeat(n) + '☆'.repeat(3 - n);

/** Apunta un intento. Devuelve { n, antes, dinero, respeto, mejora, hitos } */
export function registrar(e, id, v) {
  const D = DESAFIO[id], K = e.calle, n = cuantas(D, v), antes = estrellasDe(e, id), m = K.mejor[id], mejora = m === undefined || (D.clase === 'esprint' ? v < m : v > m), total = estrellas(e), hitos = [];
  if (mejora) K.mejor[id] = +v.toFixed(1);
  let dinero = 0, respeto = 0;
  if (n > antes) {
    K.estrellas[id] = n; for (let k = antes; k < n; k++) { dinero += PAGA[k]; respeto += RESPETO[k]; }
    const ya = total + n - antes; for (const H of HITOS_ESTRELLAS) if (total < H.pide && ya >= H.pide) { hitos.push(H); dinero += H.dinero || 0; e.banda.vales = Math.min(30, e.banda.vales + (H.vales || 0)); e.banda.contratos = Math.min(12, e.banda.contratos + (H.contratos || 0)); }
    ganar(e.bolsa, dinero); respeto = sumarRespeto(e, respeto);
  }
  return { n, antes, dinero, respeto, mejora, hitos };
}

/** Los desafíos puestos en su calle, listos para dibujar y para pisar. Un esprint empieza ochenta metros más allá de su punto, ya en camino */
export function colocarDesafios(P) {
  if (P.desafios) return P.desafios;
  return P.desafios = DESAFIOS.map(D => {
    const C = CLASES_DESAFIO[D.clase]; let { x, z } = D, rumbo = null, fin = null;
    if (D.meta) { const q = P.calleLejos(D.meta[0], D.meta[1], {}), L = P.camino(x, z, q.x, q.z); fin = { x: q.x, z: q.z }; let queda = 80; for (let i = 1; i < L.length; i++) { const [ax, az] = L[i - 1], [bx, bz] = L[i], l = hipo(bx - ax, bz - az); if (l >= queda) { x = ax + (bx - ax) * queda / l; z = az + (bz - az) * queda / l; rumbo = Math.atan2(bx - ax, bz - az); break; } queda -= l; } }
    const q = P.calleLejos(x, z, {}), r = Math.atan2(q.tx, q.tz); if (rumbo === null || Math.cos(r - rumbo) >= 0) rumbo = r; else rumbo = r + Math.PI;
    return { id: D.id, clase: 'desafio', D, gesto: C.gesto, modo: C.modo, nombre: D.nombre, que: C.rotulo, color: C.color, x: q.x, z: q.z, rumbo, ancho: q.calle.w, fin };
  });
}

/** Los que se enseñan: todos desde que se explican, y antes solo el de la secundaria */
export function desafiosDe(P, e) { const L = colocarDesafios(P), S = secundariaDe(e); return abierto(e, 'desafios') ? [...L] : L.filter(s => s.id === S?.desafio); }

/** J: { e, lista, avisar(txt, clase, ms), rumbo(sitio o null), destino() -> a dónde iba, alCambiar(), sonar(bien) } */
export function crearDesafios(J) {
  const { e, lista } = J; let mira = 0, cerca = null, antes = null, corre = null, zona = null;
  const cuenta = (s, v) => {
    const r = registrar(e, s.id, v), nuevas = r.n - r.antes; if (nuevas > 0 || r.mejora) J.alCambiar();
    J.avisar(`${enCifra(s.D, v)} ${dibuja(Math.max(r.n, 0))}${r.dinero ? ` +${Math.round(r.dinero).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}` : ''}`, nuevas > 0 ? 'bien' : '', nuevas > 0 ? 3000 : 1800); J.sonar?.(nuevas > 0); if (r.n > 0) J.cumplido?.(s.id); for (const H of r.hitos) J.hito?.(H, estrellas(e));
  };
  const soltar = () => { if (!corre) return; const v = corre.volver; corre = null; J.rumbo(v); };
  return {
    get ocupado() { return !!corre; }, get corre() { return corre; }, get zona() { return zona; }, soltar,
    /** libre: se puede empezar algo que pide atención (un esprint) */
    paso(dt, c, libre) {
      if ((mira -= dt) <= 0) { mira = .2; let m = 130 * 130; const era = cerca; cerca = null; for (const s of lista) { const d = (s.x - c.x) ** 2 + (s.z - c.z) ** 2; if (d < m) { m = d; cerca = s; } } if (cerca !== era) antes = null; }
      if (corre) {
        corre.t += dt; const d = hipo(c.x - corre.s.fin.x, c.z - corre.s.fin.z); corre.cerca = Math.min(corre.cerca, d);
        if (d < 17) { const { s, t } = corre; soltar(); cuenta(s, t); return; }
        if (corre.t > corre.s.D.marcas[0] + 4) { const s = corre.s; soltar(); J.avisar(`${s.nombre}: se acabó el tiempo`, '', 1800); return; }
        if (c.dano.roto > 0 || d > corre.cerca + 170) { soltar(); return; } // te has ido a otra cosa
      }
      if (!cerca) { zona = null; return; } const s = cerca, dx = c.x - s.x, dz = c.z - s.z, sn = Math.sin(s.rumbo), co = Math.cos(s.rumbo), a = dx * sn + dz * co, l = dx * co - dz * sn;
      const cruza = antes !== null && antes * a <= 0 && Math.abs(antes - a) < 8 && Math.abs(l) < s.ancho / 2 + 3, era = antes; antes = a;
      if (s.D.clase === 'radar') { if (cruza && c.vel > 15) cuenta(s, c.vel * 3.6); return; }
      if (s.D.clase === 'esprint') { if (cruza && !corre && libre && era < 0 && c.vel > 7 && !c.dano.roto) { corre = { s, t: 0, cerca: 1e9, volver: J.destino()?.clase === 'desafio' ? null : J.destino() }; J.rumbo({ id: 'meta:' + s.id, clase: 'aviso', x: s.fin.x, z: s.fin.z, nombre: 'Meta', color: s.color }); J.sonar?.(true); } return; }
      const dentro = dx * dx + dz * dz < RADIO_DERRAPE ** 2, va = dentro && c.derrapando && Math.abs(c.angulo) > .12 && c.vel > 7;
      if (!zona) { if (va && !corre) zona = { s, m: 0, t: 0 }; else return; }
      if (zona.hecha) { if (!dentro) zona = null; return; } if (va) zona.m += c.vel * dt; zona.t += dt;
      if (!dentro || zona.t > PLAZO_DERRAPE || zona.m >= s.D.marcas[2]) { const m = zona.m; zona = dentro ? { s, hecha: true } : null; if (m >= 8) cuenta(s, m); }
    },
    /** Lo que se enseña arriba, o null */
    letrero(c) {
      if (corre) { const M = corre.s.D.marcas, k = M.filter(m => corre.t <= m).length; return { titulo: corre.s.nombre, txt: k ? `Quedan ${Math.ceil(M[k - 1] - corre.t)} s para ${dibuja(k)}` : 'Fuera de tiempo', f: k ? 1 - corre.t / M[k - 1] : 0, bien: k === 3, mal: !k }; }
      if (zona && !zona.hecha) { const M = zona.s.D.marcas, k = cuantas(zona.s.D, zona.m); return { titulo: `${Math.round(zona.m)} m de lado`, txt: k < 3 ? `${M[k]} m para ${dibuja(k + 1)}` : dibuja(3), f: 1 - zona.t / PLAZO_DERRAPE, bien: k > 0 }; }
      const s = cerca; if (!s || c.vel < 9) return null; const d = hipo(s.x - c.x, s.z - c.z); if (d < 4 || (s.x - c.x) * c.vx + (s.z - c.z) * c.vz < d * c.vel * .8) return null;
      const n = estrellasDe(e, s.id); if (n === 3) return null; const C = CLASES_DESAFIO[s.D.clase]; if (s.D.clase === 'esprint' && Math.cos(Math.atan2(c.vx, c.vz) - s.rumbo) < .3) return null;
      return { titulo: `${C.nombre}: ${s.nombre}`, txt: s.D.clase === 'radar' ? `A más de ${s.D.marcas[n]} km/h: ${dibuja(n + 1)}` : s.D.clase === 'esprint' ? `En menos de ${s.D.marcas[n]} s: ${dibuja(n + 1)}` : `${s.D.marcas[n]} m derrapando: ${dibuja(n + 1)}`, f: null };
    },
  };
}
